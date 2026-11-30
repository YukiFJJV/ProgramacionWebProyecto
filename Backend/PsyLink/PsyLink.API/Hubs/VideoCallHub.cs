using System.Security.Claims;
using FluentValidation;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;
using PsyLink.API.Authorization;
using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Features.VideoCalls.Services.Commands;
using PsyLink.Application.Features.VideoCalls.Services.Queries;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;

namespace PsyLink.API.Hubs;

[Authorize(Roles = Roles.Patient + "," + Roles.Psychologist)]
public sealed class VideoCallHub(
    ISender sender,
    IWaitingRoomTracker waitingRoomTracker) : Hub
{
    public async Task JoinWaitingRoom(Guid appointmentId)
    {
        var caller = GetCaller();
        try
        {
            _ = await sender.Send(
                new GetVideoCallContextQuery(appointmentId),
                Context.ConnectionAborted);

            await using (var joinLock = await waitingRoomTracker.AcquireJoinLockAsync(
                             appointmentId,
                             Context.ConnectionAborted))
            {
                var entry = await sender.Send(
                    new EnterWaitingRoomCommand(appointmentId),
                    Context.ConnectionAborted);
                await Groups.AddToGroupAsync(
                    Context.ConnectionId,
                    GetGroupName(appointmentId),
                    Context.ConnectionAborted);

                var snapshot = waitingRoomTracker.Register(
                    appointmentId,
                    caller.UserId,
                    entry.CurrentUserRole,
                    Context.ConnectionId);

                if (!snapshot.BothParticipantsPresent)
                {
                    await Clients.Caller.SendAsync(
                        "WaitingRoomStatus",
                        new
                        {
                            status = VideoCallStatus.WaitingForPeer.ToString(),
                            clientPresent = snapshot.Client is not null,
                            psychologistPresent = snapshot.Psychologist is not null
                        },
                        Context.ConnectionAborted);
                    return;
                }

                await sender.Send(
                    new MarkCallStartedCommand(appointmentId),
                    Context.ConnectionAborted);
                waitingRoomTracker.MarkCallStarted(appointmentId);

                await Clients.Client(snapshot.Psychologist!.ConnectionId).SendAsync(
                    "CallReadyToStart",
                    new
                    {
                        appointmentId,
                        shouldCreateOffer = true,
                        peer = entry.ClientInfo
                    },
                    Context.ConnectionAborted);
                await Clients.Client(snapshot.Client!.ConnectionId).SendAsync(
                    "CallReadyToStart",
                    new
                    {
                        appointmentId,
                        shouldCreateOffer = false,
                        peer = entry.PsychologistInfo
                    },
                    Context.ConnectionAborted);
            }
        }
        catch (Exception exception) when (IsExpectedRequestFailure(exception))
        {
            throw new HubException(exception.Message);
        }
    }

    public async Task LeaveWaitingRoom(Guid appointmentId)
    {
        var departure = waitingRoomTracker.Remove(
            appointmentId,
            Context.ConnectionId);
        await Groups.RemoveFromGroupAsync(
            Context.ConnectionId,
            GetGroupName(appointmentId),
            Context.ConnectionAborted);

        if (departure?.Peer is not null)
        {
            await Clients.Client(departure.Peer.ConnectionId).SendAsync(
                "PeerLeft",
                departure.Role.ToString(),
                departure.UserId,
                Context.ConnectionAborted);
        }

        if (departure?.ShouldCompleteSession == true)
        {
            await sender.Send(
                new EndVideoCallCommand(appointmentId),
                Context.ConnectionAborted);
        }
    }

    public Task SendOffer(Guid appointmentId, string sdp) =>
        SendToPeerAsync(appointmentId, "ReceiveOffer", sdp);

    public Task SendAnswer(Guid appointmentId, string sdp) =>
        SendToPeerAsync(appointmentId, "ReceiveAnswer", sdp);

    public Task SendIceCandidate(
        Guid appointmentId,
        string candidate,
        string? sdpMid,
        int? sdpMLineIndex,
        string? usernameFragment = null) =>
        SendToPeerAsync(
            appointmentId,
            "ReceiveIceCandidate",
            candidate,
            sdpMid,
            sdpMLineIndex,
            usernameFragment);

    public async Task RequestIceRestart(Guid appointmentId)
    {
        var caller = GetCaller();
        if (caller.Role != VideoCallParticipantRole.Client)
        {
            throw new HubException(
                "Solo el paciente puede solicitar que se reinicie la negociación ICE.");
        }

        var peer = waitingRoomTracker.GetPeer(
            appointmentId,
            caller.UserId,
            caller.Role,
            Context.ConnectionId);
        if (peer is null)
        {
            throw new HubException(
                "La señalización solo está disponible mientras ambos participantes estén conectados a la sala.");
        }

        await Clients.Client(peer.ConnectionId).SendAsync(
            "RequestIceRestart",
            Context.ConnectionAborted);
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var departures = waitingRoomTracker.RemoveFromAllRooms(
            Context.ConnectionId);

        foreach (var departure in departures)
        {
            await Groups.RemoveFromGroupAsync(
                Context.ConnectionId,
                GetGroupName(departure.AppointmentId));

            if (departure.Peer is not null)
            {
                await Clients.Client(departure.Peer.ConnectionId).SendAsync(
                    "PeerLeft",
                    departure.Role.ToString(),
                    departure.UserId);
            }

            if (departure.ShouldCompleteSession)
            {
                await sender.Send(
                    new EndVideoCallCommand(departure.AppointmentId),
                    Context.ConnectionAborted);
            }
        }

        await base.OnDisconnectedAsync(exception);
    }

    private async Task SendToPeerAsync(
        Guid appointmentId,
        string eventName,
        params object?[] arguments)
    {
        var caller = GetCaller();
        var peer = waitingRoomTracker.GetPeer(
            appointmentId,
            caller.UserId,
            caller.Role,
            Context.ConnectionId);

        if (peer is null)
        {
            throw new HubException(
                "La señalización solo está disponible mientras ambos participantes estén conectados a la sala.");
        }

        var isEndOfCandidatesMarker =
            eventName == "ReceiveIceCandidate" &&
            arguments.Length >= 3 &&
            arguments[0] is string { Length: 0 } &&
            (arguments[1] is string || arguments[2] is int);
        if (!isEndOfCandidatesMarker &&
            (arguments.Length == 0 ||
             arguments[0] is not string payload ||
             string.IsNullOrWhiteSpace(payload)))
        {
            throw new HubException("El mensaje de señalización está vacío.");
        }

        await Clients.Client(peer.ConnectionId).SendCoreAsync(
            eventName,
            arguments,
            Context.ConnectionAborted);
    }

    private Caller GetCaller()
    {
        var principal = Context.User;
        var userIdValue = principal?.FindFirstValue(ClaimTypes.NameIdentifier)
            ?? principal?.FindFirstValue("sub");
        if (!Guid.TryParse(userIdValue, out var userId) || userId == Guid.Empty)
        {
            throw new HubException("No se pudo identificar al usuario autenticado.");
        }

        var isClient = principal!.IsInRole(Roles.Patient);
        var isPsychologist = principal.IsInRole(Roles.Psychologist);
        if (isClient == isPsychologist)
        {
            throw new HubException("El rol del participante no es válido.");
        }

        return new Caller(
            userId,
            isClient
                ? VideoCallParticipantRole.Client
                : VideoCallParticipantRole.Psychologist);
    }

    private static bool IsExpectedRequestFailure(Exception exception) =>
        exception is ForbiddenException
            or NotFoundException
            or ConflictException
            or BusinessRuleException
            or DomainApplicationException
            or ValidationException
            or HubException;

    private static string GetGroupName(Guid appointmentId) =>
        $"appointment:{appointmentId}";

    private sealed record Caller(
        Guid UserId,
        VideoCallParticipantRole Role);
}
