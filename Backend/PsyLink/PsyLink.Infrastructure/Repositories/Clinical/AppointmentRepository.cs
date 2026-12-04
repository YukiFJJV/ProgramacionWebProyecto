using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Infrastructure.Persistence;

namespace PsyLink.Infrastructure.Repositories.Clinical;

public sealed class AppointmentRepository : IAppointmentRepository
{
    private readonly ApplicationDbContext _context;
    private readonly TimeProvider _timeProvider;

    public AppointmentRepository(
        ApplicationDbContext context,
        TimeProvider? timeProvider = null)
    {
        _context = context;
        _timeProvider = timeProvider ?? TimeProvider.System;
    }

    private IQueryable<Appointment> DisplayQuery()
    {
        return _context.Appointments
            .Include(a => a.Patient)
                .ThenInclude(p => p!.User)
                    .ThenInclude(u => u.Role)
            .Include(a => a.Patient)
                .ThenInclude(p => p!.User)
                    .ThenInclude(u => u.Phone)
            .Include(a => a.Psychologist)
                .ThenInclude(p => p.User)
                    .ThenInclude(u => u.Phone)
            .Include(a => a.Psychologist)
                .ThenInclude(p => p.Specialty);
    }

    public Task<Appointment?> GetByIdForTenantAsync(
        Guid appointmentId,
        Guid? tenantId,
        CancellationToken cancellationToken = default)
    {
        // Se mantiene tracked porque algunos handlers modifican su estado.
        return DisplayQuery()
            .FirstOrDefaultAsync(
                a => a.AppointmentId == appointmentId &&
                     (tenantId == null || a.TenantId == tenantId),
                cancellationToken);
    }

    public Task<Appointment?> GetByIdAsync(
        Guid appointmentId,
        CancellationToken cancellationToken = default)
    {
        return DisplayQuery()
            .FirstOrDefaultAsync(
                appointment => appointment.AppointmentId == appointmentId,
                cancellationToken);
    }

    public Task<bool> HasOverlapAsync(
        Guid psychologistId,
        DateOnly dateAt,
        TimeOnly startsAt,
        TimeOnly endsAt,
        Guid? excludingAppointmentId = null,
        CancellationToken cancellationToken = default)
    {
        var query = _context.Appointments
            .Where(a =>
                a.PsychologistId == psychologistId &&
                a.DateAt == dateAt &&
                a.Status != AppointmentStatus.Cancelled &&
                a.StartsAt < endsAt &&
                a.EndsAt > startsAt);

        if (excludingAppointmentId.HasValue)
        {
            query = query.Where(
                a => a.AppointmentId != excludingAppointmentId.Value);
        }

        return query.AnyAsync(cancellationToken);
    }

    public async Task<IReadOnlyList<Appointment>>
        GetByPsychologistAndDateRangeAsync(
            Guid psychologistId,
            DateOnly dateFrom,
            DateOnly dateTo,
            CancellationToken cancellationToken = default)
    {
        return await DisplayQuery()
            .Where(a =>
                a.PsychologistId == psychologistId &&
                a.DateAt >= dateFrom &&
                a.DateAt <= dateTo &&
                a.Status != AppointmentStatus.Cancelled)
            .OrderBy(a => a.DateAt)
            .ThenBy(a => a.StartsAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<(
        IReadOnlyList<Appointment> Items,
        int TotalCount)> GetByTenantWithPatientSearchAsync(
            Guid? tenantId,
            string? patientSearch,
            Guid? patientId,
            Guid? psychologistId,
            DateOnly? dateFrom,
            DateOnly? dateTo,
            TimeOnly? timeFrom,
            TimeOnly? timeTo,
            bool includeCancelled,
            int page,
            int pageSize,
            bool descending,
            CancellationToken cancellationToken = default)
    {
        var query = DisplayQuery();
        if (!includeCancelled)
        {
            query = query.Where(a => a.Status != AppointmentStatus.Cancelled);
        }

        if (tenantId.HasValue)
        {
            query = query.Where(a => a.TenantId == tenantId.Value);
        }

        if (patientId.HasValue)
        {
            query = query.Where(
                a => a.PatientId == patientId.Value);
        }

        if (psychologistId.HasValue)
        {
            query = query.Where(
                a => a.PsychologistId == psychologistId.Value);
        }

        if (dateFrom.HasValue)
        {
            query = query.Where(
                a => a.DateAt >= dateFrom.Value);
        }

        if (dateTo.HasValue)
        {
            query = query.Where(
                a => a.DateAt <= dateTo.Value);
        }

        if (timeFrom.HasValue)
        {
            query = query.Where(
                a => a.StartsAt >= timeFrom.Value);
        }

        if (timeTo.HasValue)
        {
            query = query.Where(
                a => a.StartsAt <= timeTo.Value);
        }

        if (!string.IsNullOrWhiteSpace(patientSearch))
        {
            var terms = patientSearch.Trim()
                .ToLower()
                .Split(' ', StringSplitOptions.RemoveEmptyEntries);

            foreach (var term in terms)
            {
                query = query.Where(a =>
                    a.Patient != null &&
                    a.Patient.User != null &&
                    (a.Patient.User.FirstName.ToLower().Contains(term) ||
                     a.Patient.User.LastName.ToLower().Contains(term) ||
                     a.Patient.User.Email.ToLower().Contains(term)));
            }
        }

        var totalCount = await query.CountAsync(cancellationToken);

        query = descending
            ? query.OrderByDescending(a => a.DateAt)
                .ThenByDescending(a => a.StartsAt)
                .ThenByDescending(a => a.AppointmentId)
            : query.OrderBy(a => a.DateAt)
                .ThenBy(a => a.StartsAt)
                .ThenBy(a => a.AppointmentId);

        var items = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        return (items, totalCount);
    }

    public async Task<(
        IReadOnlyList<Appointment> Items,
        int TotalCount)> SearchCompletedVideoCallAppointmentsAsync(
            Guid tenantId,
            Guid psychologistUserId,
            string? patientName,
            string? patientEmail,
            DateOnly? dateAt,
            int page,
            int pageSize,
            CancellationToken cancellationToken = default)
    {
        var (localDate, localTime) =
            ActiveCareRelationshipRule.GetLocalNow(_timeProvider);
        var activePatientIds = _context.Patients
            .WithActiveCareRelationship(
                tenantId,
                psychologistUserId,
                localDate,
                localTime)
            .Select(patient => patient.PatientId);

        var query = _context.Appointments
            .Where(appointment =>
                appointment.TenantId == tenantId &&
                appointment.Psychologist.TenantId == tenantId &&
                appointment.Psychologist.UserId == psychologistUserId &&
                appointment.PatientId.HasValue &&
                (appointment.Status == AppointmentStatus.Confirmed ||
                 appointment.Status == AppointmentStatus.Completed) &&
                _context.VideoCallSessions.Any(session =>
                    session.AppointmentId == appointment.AppointmentId &&
                    session.ClientUserId == appointment.Patient!.UserId &&
                    session.PsychologistUserId == appointment.Psychologist.UserId &&
                    session.Status == VideoCallStatus.Completed &&
                    session.CallStartedAtUtc.HasValue &&
                    session.CallEndedAtUtc.HasValue) &&
                activePatientIds.Contains(appointment.PatientId.Value));

        if (!string.IsNullOrWhiteSpace(patientName))
        {
            var nameTerms = patientName.Trim()
                .ToLower()
                .Split(' ', StringSplitOptions.RemoveEmptyEntries);

            foreach (var term in nameTerms)
            {
                query = query.Where(appointment =>
                    appointment.Patient != null &&
                    appointment.Patient.User != null &&
                    (appointment.Patient.User.FirstName.ToLower().Contains(term) ||
                     appointment.Patient.User.LastName.ToLower().Contains(term)));
            }
        }

        if (!string.IsNullOrWhiteSpace(patientEmail))
        {
            var emailTerm = patientEmail.Trim().ToLower();
            query = query.Where(appointment =>
                appointment.Patient != null &&
                appointment.Patient.User != null &&
                appointment.Patient.User.Email.ToLower().Contains(emailTerm));
        }

        if (dateAt.HasValue)
        {
            query = query.Where(
                appointment => appointment.DateAt == dateAt.Value);
        }

        var totalCount = await query.CountAsync(cancellationToken);
        var items = await query
            .OrderByDescending(appointment => appointment.DateAt)
            .ThenByDescending(appointment => appointment.StartsAt)
            .ThenByDescending(appointment => appointment.AppointmentId)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Include(appointment => appointment.Patient)
                .ThenInclude(patient => patient!.User)
            .ToListAsync(cancellationToken);

        return (items, totalCount);
    }

    public Task<bool> HasCompletedVideoCallSessionAsync(
        Guid appointmentId,
        Guid patientUserId,
        Guid psychologistUserId,
        CancellationToken cancellationToken = default) =>
        _context.VideoCallSessions.AnyAsync(
            session =>
                session.AppointmentId == appointmentId &&
                session.ClientUserId == patientUserId &&
                session.PsychologistUserId == psychologistUserId &&
                session.Status == VideoCallStatus.Completed &&
                session.CallStartedAtUtc.HasValue &&
                session.CallEndedAtUtc.HasValue,
            cancellationToken);

    public async Task<IReadOnlyList<Appointment>>
        GetByPatientAndTenantAsync(
            Guid patientId,
            Guid tenantId,
            CancellationToken cancellationToken = default)
    {
        return await DisplayQuery()
            .Where(a =>
                a.PatientId == patientId &&
                a.TenantId == tenantId)
            .OrderByDescending(a => a.DateAt)
            .ThenByDescending(a => a.StartsAt)
            .ToListAsync(cancellationToken);
    }

    public async Task<bool> HasActiveCareRelationshipAsync(
        Guid patientId,
        Guid psychologistUserId,
        Guid tenantId,
        CancellationToken cancellationToken = default)
    {
        var (localDate, localTime) =
            ActiveCareRelationshipRule.GetLocalNow(_timeProvider);

        return await _context.Patients
            .Where(patient => patient.PatientId == patientId)
            .WithActiveCareRelationship(
                tenantId,
                psychologistUserId,
                localDate,
                localTime)
            .AnyAsync(cancellationToken);
    }

    public async Task<bool> AddIfNoOverlapAsync(
        Appointment appointment,
        CancellationToken cancellationToken = default)
    {
        await using var transaction =
            await _context.Database.BeginTransactionAsync(
                cancellationToken);

        await AcquireScheduleLockAsync(
            appointment.PsychologistId,
            appointment.DateAt,
            cancellationToken);

        var hasOverlap = await HasOverlapAsync(
            appointment.PsychologistId,
            appointment.DateAt,
            appointment.StartsAt,
            appointment.EndsAt,
            cancellationToken: cancellationToken);

        if (hasOverlap)
        {
            await transaction.RollbackAsync(cancellationToken);
            return false;
        }

        await _context.Appointments.AddAsync(
            appointment,
            cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);

        await transaction.CommitAsync(cancellationToken);

        return true;
    }

    public async Task<bool> UpdateIfNoOverlapAsync(
        Appointment appointment,
        CancellationToken cancellationToken = default)
    {
        await using var transaction =
            await _context.Database.BeginTransactionAsync(
                cancellationToken);

        await AcquireScheduleLockAsync(
            appointment.PsychologistId,
            appointment.DateAt,
            cancellationToken);

        var hasOverlap = await HasOverlapAsync(
            appointment.PsychologistId,
            appointment.DateAt,
            appointment.StartsAt,
            appointment.EndsAt,
            appointment.AppointmentId,
            cancellationToken);

        if (hasOverlap)
        {
            await transaction.RollbackAsync(cancellationToken);
            return false;
        }

        if (_context.Entry(appointment).State == EntityState.Detached)
        {
            _context.Appointments.Update(appointment);
        }

        await _context.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        return true;
    }

    private async Task AcquireScheduleLockAsync(
        Guid psychologistId,
        DateOnly dateAt,
        CancellationToken cancellationToken)
    {
        var lockKey = $"{psychologistId}:{dateAt:yyyy-MM-dd}";

        await _context.Database.ExecuteSqlInterpolatedAsync(
            $"SELECT pg_advisory_xact_lock(hashtextextended({lockKey}, 0))",
            cancellationToken);
    }
}