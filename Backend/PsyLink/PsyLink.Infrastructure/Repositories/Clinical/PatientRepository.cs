using Microsoft.EntityFrameworkCore;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;
using PsyLink.Infrastructure.Persistence;

namespace PsyLink.Infrastructure.Repositories.Clinical;

public sealed class PatientRepository : IPatientRepository
{
    private readonly ApplicationDbContext _context;
    private readonly TimeProvider _timeProvider;

    public PatientRepository(
        ApplicationDbContext context,
        TimeProvider? timeProvider = null)
    {
        _context = context;
        _timeProvider = timeProvider ?? TimeProvider.System;
    }

    public Task<Patient?> GetByIdForTenantAsync(
        Guid patientId,
        Guid? tenantId,
        CancellationToken cancellationToken = default)
    {
        return _context.Patients
            .AsNoTracking()
            .Include(p => p.User)
                .ThenInclude(u => u.Role)
            .Include(p => p.User)
                .ThenInclude(u => u.Phone)
            .FirstOrDefaultAsync(
                    p => p.PatientId == patientId &&
                         (tenantId == null || p.TenantId == tenantId),
                cancellationToken);
    }

    public Task<Patient?> GetByIdAsync(
        Guid patientId,
        CancellationToken cancellationToken = default)
    {
        return _context.Patients
            .AsNoTracking()
            .Include(patient => patient.User)
                .ThenInclude(user => user.Role)
            .Include(patient => patient.User)
                .ThenInclude(user => user.Phone)
            .FirstOrDefaultAsync(
                patient => patient.PatientId == patientId,
                cancellationToken);
    }

    public Task<Patient?> GetByIdForTenantAssignmentAsync(
        Guid patientId,
        CancellationToken cancellationToken = default)
    {
        return _context.Patients
            .Include(patient => patient.User)
                .ThenInclude(user => user.Role)
            .Include(patient => patient.User)
                .ThenInclude(user => user.Phone)
            .FirstOrDefaultAsync(
                patient => patient.PatientId == patientId,
                cancellationToken);
    }

    public Task<Patient?> GetByUserIdForTenantAssignmentAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return _context.Patients
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(
                patient => patient.UserId == userId,
                cancellationToken);
    }

    public Task<Patient?> GetByIdForPsychologistAsync(
        Guid patientId,
        Guid tenantId,
        Guid psychologistUserId,
        CancellationToken cancellationToken = default)
    {
        return BuildPsychologistPatientQuery(patientId, tenantId, psychologistUserId)
            .AsNoTracking()
            .FirstOrDefaultAsync(cancellationToken);
    }

    public Task<Patient?> GetByIdForPsychologistForUpdateAsync(
        Guid patientId,
        Guid tenantId,
        Guid psychologistUserId,
        CancellationToken cancellationToken = default)
    {
        return BuildPsychologistPatientQuery(patientId, tenantId, psychologistUserId)
            .FirstOrDefaultAsync(cancellationToken);
    }

    public Task<Patient?> GetByUserIdAsync(
        Guid userId,
        Guid tenantId,
        CancellationToken cancellationToken = default)
    {
        return _context.Patients
            .AsNoTracking()
            .Include(p => p.User)
                .ThenInclude(u => u.Role)
            .Include(p => p.User)
                .ThenInclude(u => u.Phone)
            .FirstOrDefaultAsync(
                p => p.UserId == userId
                     && p.TenantId == tenantId,
                cancellationToken);
    }

    public Task<Patient?> GetByUserIdForSelfServiceForUpdateAsync(
        Guid userId,
        Guid tenantId,
        CancellationToken cancellationToken = default)
    {
        return _context.Patients
            .IgnoreQueryFilters()
            .FirstOrDefaultAsync(
                patient => patient.UserId == userId &&
                           patient.TenantId == tenantId,
                cancellationToken);
    }

    public Task<bool> ExistsByUserIdAsync(
        Guid userId,
        CancellationToken cancellationToken = default)
    {
        return _context.Patients
            .AnyAsync(
                p => p.UserId == userId,
                cancellationToken);
    }

    public async Task AddAsync(
        Patient patient,
        CancellationToken cancellationToken = default)
    {
        await _context.Patients.AddAsync(patient, cancellationToken);

    }

    public async Task AddWithUserAsync(
        Patient patient,
        User user,
        CancellationToken cancellationToken = default)
    {
        await using var transaction = await _context.Database.BeginTransactionAsync(cancellationToken);
        patient.User = user;
        await _context.Patients.AddAsync(patient, cancellationToken);

        await transaction.CommitAsync(cancellationToken);
    }

    public async Task UpdateAsync(
        Patient patient,
        CancellationToken cancellationToken = default)
    {

    }

    public async Task<(IReadOnlyList<Patient> Patients, int TotalCount)> SearchByTenantAsync(
        Guid? tenantId,
        string? search,
        Guid? psychologistId,
        int page,
        int pageSize,
        string sortBy,
        string sortDirection,
        Guid? psychologistUserId = null,
        CancellationToken cancellationToken = default)
    {
        var (localDate, localTime) =
            ActiveCareRelationshipRule.GetLocalNow(_timeProvider);
        var query = _context.Patients
            .AsQueryable();

        if (tenantId.HasValue)
        {
            query = query.Where(patient => patient.TenantId == tenantId.Value);
        }

        if (psychologistId.HasValue)
        {
            query = query.Where(patient => patient.Appointments.Any(appointment =>
                appointment.PsychologistId == psychologistId.Value &&
                (!tenantId.HasValue || appointment.TenantId == tenantId.Value)));
        }

        if (psychologistUserId.HasValue)
        {
            query = query.Where(patient =>
                patient.Appointments
                    .Where(appointment =>
                        (!tenantId.HasValue || appointment.TenantId == tenantId.Value) &&
                        appointment.Status != AppointmentStatus.Cancelled &&
                        (appointment.DateAt < localDate ||
                         (appointment.DateAt == localDate && appointment.StartsAt <= localTime)))
                    .OrderByDescending(appointment => appointment.DateAt)
                    .ThenByDescending(appointment => appointment.StartsAt)
                    .ThenByDescending(appointment => appointment.AppointmentId)
                    .Select(appointment => appointment.Psychologist.UserId)
                    .FirstOrDefault() == psychologistUserId.Value);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var searchTerm = search.Trim().ToLower();
            query = query.Where(patient =>
                patient.User.FirstName.ToLower().Contains(searchTerm) ||
                patient.User.LastName.ToLower().Contains(searchTerm) ||
                patient.User.Email.ToLower().Contains(searchTerm));
        }

        var totalCount = await query.CountAsync(cancellationToken);
        var descending = sortDirection.Equals("desc", StringComparison.OrdinalIgnoreCase);
        var orderedQuery = sortBy.ToLowerInvariant() switch
        {
            "lastname" => descending
                ? query.OrderByDescending(patient => patient.User.LastName)
                : query.OrderBy(patient => patient.User.LastName),
            "email" => descending
                ? query.OrderByDescending(patient => patient.User.Email)
                : query.OrderBy(patient => patient.User.Email),
            "birthdate" => descending
                ? query.OrderByDescending(patient => patient.BirthDate)
                : query.OrderBy(patient => patient.BirthDate),
            "patientid" => descending
                ? query.OrderByDescending(patient => patient.PatientId)
                : query.OrderBy(patient => patient.PatientId),
            _ => descending
                ? query.OrderByDescending(patient => patient.User.FirstName)
                : query.OrderBy(patient => patient.User.FirstName)
        };
        var patients = await orderedQuery
            .ThenBy(patient => patient.PatientId)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Include(patient => patient.User)
                .ThenInclude(user => user.Role)
            .Include(patient => patient.User)
                .ThenInclude(user => user.Phone)
            .ToListAsync(cancellationToken);

        return (patients, totalCount);
    }

    private IQueryable<Patient> BuildPsychologistPatientQuery(
        Guid patientId,
        Guid tenantId,
        Guid psychologistUserId) =>
        BuildPsychologistPatientQuery(
            patientId,
            tenantId,
            psychologistUserId,
            ActiveCareRelationshipRule.GetLocalNow(_timeProvider));

    private IQueryable<Patient> BuildPsychologistPatientQuery(
        Guid patientId,
        Guid tenantId,
        Guid psychologistUserId,
        (DateOnly Date, TimeOnly Time) localNow) =>
        _context.Patients
            .Include(patient => patient.User)
                .ThenInclude(user => user.Role)
            .Include(patient => patient.User)
                .ThenInclude(user => user.Phone)
            .Where(patient =>
                patient.PatientId == patientId &&
                patient.TenantId == tenantId &&
                patient.Appointments
                    .Where(appointment =>
                        appointment.TenantId == tenantId &&
                        appointment.Status != AppointmentStatus.Cancelled &&
                        (appointment.DateAt < localNow.Date ||
                         (appointment.DateAt == localNow.Date &&
                          appointment.StartsAt <= localNow.Time)))
                    .OrderByDescending(appointment => appointment.DateAt)
                    .ThenByDescending(appointment => appointment.StartsAt)
                    .ThenByDescending(appointment => appointment.AppointmentId)
                    .Select(appointment => appointment.Psychologist.UserId)
                    .FirstOrDefault() == psychologistUserId);
}