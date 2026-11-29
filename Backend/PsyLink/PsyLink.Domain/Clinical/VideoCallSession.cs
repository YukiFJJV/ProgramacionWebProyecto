using PsyLink.Domain.Common;

namespace PsyLink.Domain.Clinical;

public sealed class VideoCallSession
{
    private VideoCallSession()
    {
    }

    private VideoCallSession(
        Guid appointmentId,
        Guid clientUserId,
        Guid psychologistUserId)
    {
        if (appointmentId == Guid.Empty)
        {
            throw new DomainException("La cita es obligatoria para crear una videollamada.");
        }

        ValidateParticipants(clientUserId, psychologistUserId);

        Id = Guid.NewGuid();
        AppointmentId = appointmentId;
        ClientUserId = clientUserId;
        PsychologistUserId = psychologistUserId;
        Status = VideoCallStatus.WaitingForPeer;
    }

    public Guid Id { get; private set; }
    public Guid AppointmentId { get; private set; }
    public Guid ClientUserId { get; private set; }
    public Guid PsychologistUserId { get; private set; }
    public VideoCallStatus Status { get; private set; }
    public DateTime? ClientJoinedWaitingAtUtc { get; private set; }
    public DateTime? PsychologistJoinedWaitingAtUtc { get; private set; }
    public DateTime? CallStartedAtUtc { get; private set; }
    public DateTime? CallEndedAtUtc { get; private set; }

    public static VideoCallSession Create(
        Guid appointmentId,
        Guid clientUserId,
        Guid psychologistUserId) =>
        new(appointmentId, clientUserId, psychologistUserId);

    public bool IsAuthorizedParticipant(Guid userId) =>
        userId != Guid.Empty &&
        (userId == ClientUserId || userId == PsychologistUserId);

    public VideoCallParticipantRole GetParticipantRole(Guid userId)
    {
        if (userId == ClientUserId)
        {
            return VideoCallParticipantRole.Client;
        }

        if (userId == PsychologistUserId)
        {
            return VideoCallParticipantRole.Psychologist;
        }

        throw new DomainException("El usuario no participa en esta videollamada.");
    }

    public void RegisterWaitingArrival(Guid userId, DateTime utcNow)
    {
        EnsureUtc(utcNow);
        EnsureCanJoin();

        switch (GetParticipantRole(userId))
        {
            case VideoCallParticipantRole.Client:
                ClientJoinedWaitingAtUtc ??= utcNow;
                break;
            case VideoCallParticipantRole.Psychologist:
                PsychologistJoinedWaitingAtUtc ??= utcNow;
                break;
            default:
                throw new DomainException("El rol del participante no es válido.");
        }

        if (Status != VideoCallStatus.InProgress)
        {
            Status = VideoCallStatus.WaitingForPeer;
        }
    }

    public void StartCall(DateTime utcNow)
    {
        EnsureUtc(utcNow);
        EnsureCanJoin();

        if (Status == VideoCallStatus.InProgress)
        {
            return;
        }

        if (ClientJoinedWaitingAtUtc is null ||
            PsychologistJoinedWaitingAtUtc is null)
        {
            throw new DomainException(
                "Ambos participantes deben entrar a la lista de espera antes de iniciar la llamada.");
        }

        Status = VideoCallStatus.InProgress;
        CallStartedAtUtc = utcNow;
    }

    public void EndCall(DateTime utcNow)
    {
        EnsureUtc(utcNow);
        if (Status is VideoCallStatus.Cancelled or VideoCallStatus.Missed)
        {
            throw new DomainException("La videollamada ya no puede completarse.");
        }

        if (Status == VideoCallStatus.Completed)
        {
            return;
        }

        Status = VideoCallStatus.Completed;
        CallEndedAtUtc = utcNow;
    }

    public void ReassignParticipants(Guid clientUserId, Guid psychologistUserId)
    {
        ValidateParticipants(clientUserId, psychologistUserId);
        if (ClientUserId == clientUserId &&
            PsychologistUserId == psychologistUserId)
        {
            return;
        }

        if (CallStartedAtUtc.HasValue ||
            Status is VideoCallStatus.InProgress or
                VideoCallStatus.Completed or
                VideoCallStatus.Cancelled or
                VideoCallStatus.Missed)
        {
            throw new DomainException(
                "No se pueden cambiar los participantes después de iniciar la videollamada.");
        }

        ClientUserId = clientUserId;
        PsychologistUserId = psychologistUserId;
        ClientJoinedWaitingAtUtc = null;
        PsychologistJoinedWaitingAtUtc = null;
        Status = VideoCallStatus.WaitingForPeer;
    }

    private void EnsureCanJoin()
    {
        if (Status is VideoCallStatus.Completed or
            VideoCallStatus.Cancelled or
            VideoCallStatus.Missed)
        {
            throw new DomainException("La videollamada ya finalizó.");
        }
    }

    private static void ValidateParticipants(
        Guid clientUserId,
        Guid psychologistUserId)
    {
        if (clientUserId == Guid.Empty ||
            psychologistUserId == Guid.Empty ||
            clientUserId == psychologistUserId)
        {
            throw new DomainException(
                "La videollamada debe tener un cliente y un psicólogo distintos.");
        }
    }

    private static void EnsureUtc(DateTime value)
    {
        if (value.Kind != DateTimeKind.Utc)
        {
            throw new DomainException("Las fechas de videollamada deben expresarse en UTC.");
        }
    }
}
