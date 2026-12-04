using PsyLink.Domain.Common;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Pharmacy;
using Xunit;

namespace PsyLink.Tests;

public sealed class DomainRuleTests
{
    [Fact]
    public void Appointment_Schedule_RejectsInvalidTimeRange()
    {
        Assert.Throws<DomainException>(() =>
            Appointment.Schedule(
                Guid.NewGuid(),
                Guid.NewGuid(),
                Guid.NewGuid(),
                new DateOnly(2026, 11, 20),
                new TimeOnly(11, 0),
                new TimeOnly(10, 0)));
    }

    [Fact]
    public void Appointment_Reschedule_EnforcesOnePatientReschedule()
    {
        var appointment = Appointment.Schedule(
            Guid.NewGuid(),
            Guid.NewGuid(),
            Guid.NewGuid(),
            new DateOnly(2026, 11, 20),
            new TimeOnly(10, 0),
            new TimeOnly(11, 0));

        Assert.True(appointment.CanBeRescheduledByPatient);

        appointment.Reschedule(
            new DateOnly(2026, 11, 21),
            new TimeOnly(10, 0),
            new TimeOnly(11, 0));

        Assert.False(appointment.CanBeRescheduledByPatient);
    }

    [Fact]
    public void Appointment_StaffRescheduleDoesNotConsumePatientLimit()
    {
        var appointment = Appointment.Schedule(
            Guid.NewGuid(),
            Guid.NewGuid(),
            Guid.NewGuid(),
            new DateOnly(2026, 11, 20),
            new TimeOnly(10, 0),
            new TimeOnly(11, 0));

        appointment.Reschedule(
            new DateOnly(2026, 11, 21),
            new TimeOnly(10, 0),
            new TimeOnly(11, 0),
            countAsPatientReschedule: false);

        Assert.True(appointment.CanBeRescheduledByPatient);
    }

    [Fact]
    public void Appointment_CancelledOrCompletedCannotBeRescheduled()
    {
        var cancelled = Appointment.Schedule(
            Guid.NewGuid(),
            Guid.NewGuid(),
            Guid.NewGuid(),
            new DateOnly(2026, 11, 20),
            new TimeOnly(10, 0),
            new TimeOnly(11, 0));
        cancelled.Cancel();

        Assert.Throws<DomainException>(() => cancelled.Reschedule(
            new DateOnly(2026, 11, 21),
            new TimeOnly(10, 0),
            new TimeOnly(11, 0)));

        var completed = Appointment.Schedule(
            Guid.NewGuid(),
            Guid.NewGuid(),
            Guid.NewGuid(),
            new DateOnly(2026, 11, 20),
            new TimeOnly(10, 0),
            new TimeOnly(11, 0));
        completed.Complete();

        Assert.Throws<DomainException>(() => completed.Reschedule(
            new DateOnly(2026, 11, 21),
            new TimeOnly(10, 0),
            new TimeOnly(11, 0)));
    }

    [Fact]
    public void WorkSchedule_CreateAndUpdateValidateTimeRange()
    {
        var schedule = WorkSchedule.Create(
            Guid.NewGuid(),
            Guid.NewGuid(),
            WeekDay.Monday,
            new TimeOnly(9, 0),
            new TimeOnly(12, 0));

        Assert.Throws<DomainException>(() =>
            schedule.Update(
                WeekDay.Monday,
                new TimeOnly(12, 0),
                new TimeOnly(11, 0)));
    }

    [Fact]
    public void Prescription_IssueAndUpdateValidateQuantity()
    {
        var prescription = Prescription.Issue(
            Guid.NewGuid(),
            Guid.NewGuid(),
            "1 tableta",
            1);

        Assert.Throws<DomainException>(() =>
            prescription.Update("1 tableta", 0));
    }

    [Fact]
    public void VideoCallSession_StartRequiresBothParticipantsInWaitingRoom()
    {
        var clientUserId = Guid.NewGuid();
        var session = VideoCallSession.Create(
            Guid.NewGuid(),
            clientUserId,
            Guid.NewGuid());
        var joinedAt = DateTime.UtcNow;

        session.RegisterWaitingArrival(clientUserId, joinedAt);

        Assert.Equal(VideoCallStatus.WaitingForPeer, session.Status);
        Assert.Throws<DomainException>(() =>
            session.StartCall(joinedAt.AddMinutes(1)));
    }

    [Fact]
    public void VideoCallSession_StartsOnceBothParticipantsArrive()
    {
        var clientUserId = Guid.NewGuid();
        var psychologistUserId = Guid.NewGuid();
        var session = VideoCallSession.Create(
            Guid.NewGuid(),
            clientUserId,
            psychologistUserId);
        var startAt = DateTime.UtcNow;

        session.RegisterWaitingArrival(clientUserId, startAt);
        session.RegisterWaitingArrival(psychologistUserId, startAt.AddSeconds(1));
        session.StartCall(startAt.AddSeconds(2));

        Assert.Equal(VideoCallStatus.InProgress, session.Status);
        Assert.Equal(startAt.AddSeconds(2), session.CallStartedAtUtc);
        Assert.True(session.IsAuthorizedParticipant(clientUserId));
        Assert.Equal(
            VideoCallParticipantRole.Psychologist,
            session.GetParticipantRole(psychologistUserId));
    }

    [Fact]
    public void VideoCallSession_RejectsUnauthorizedParticipantsAndNonUtcTimestamps()
    {
        var session = VideoCallSession.Create(
            Guid.NewGuid(),
            Guid.NewGuid(),
            Guid.NewGuid());

        Assert.False(session.IsAuthorizedParticipant(Guid.NewGuid()));
        Assert.Throws<DomainException>(() =>
            session.RegisterWaitingArrival(
                session.ClientUserId,
                DateTime.SpecifyKind(DateTime.Now, DateTimeKind.Local)));
        Assert.Throws<DomainException>(() =>
            session.GetParticipantRole(Guid.NewGuid()));
    }

    [Fact]
    public void VideoCallSession_EndIsIdempotentAndPreventsFurtherArrivals()
    {
        var clientUserId = Guid.NewGuid();
        var psychologistUserId = Guid.NewGuid();
        var session = VideoCallSession.Create(
            Guid.NewGuid(),
            clientUserId,
            psychologistUserId);
        var endedAt = DateTime.UtcNow;

        session.EndCall(endedAt);
        session.EndCall(endedAt.AddMinutes(1));

        Assert.Equal(VideoCallStatus.Completed, session.Status);
        Assert.Equal(endedAt, session.CallEndedAtUtc);
        Assert.Throws<DomainException>(() =>
            session.RegisterWaitingArrival(clientUserId, endedAt.AddMinutes(2)));
    }
}
