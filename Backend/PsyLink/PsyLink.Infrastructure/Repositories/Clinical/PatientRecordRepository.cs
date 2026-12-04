using Microsoft.EntityFrameworkCore;
using Npgsql;
using PsyLink.Application.Features.PatientRecords.DTOs;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Infrastructure.Persistence;

namespace PsyLink.Infrastructure.Repositories.Clinical;

public sealed class PatientRecordRepository : IPatientRecordRepository
{
    private readonly ApplicationDbContext _context;
    private readonly TimeProvider _timeProvider;

    public PatientRecordRepository(
        ApplicationDbContext context,
        TimeProvider? timeProvider = null)
    {
        _context = context;
        _timeProvider = timeProvider ?? TimeProvider.System;
    }

    public Task<PatientRecord?> GetByPatientIdAsync(
        Guid patientId,
        Guid tenantId,
        CancellationToken cancellationToken = default)
    {
        return _context.PatientRecords
            .AsNoTracking()
            .FirstOrDefaultAsync(
                r => r.PatientId == patientId &&
                     r.TenantId == tenantId,
                cancellationToken);
    }

    public Task<PatientRecord?> GetByPatientIdWithDetailsAsync(
        Guid patientId,
        Guid tenantId,
        CancellationToken cancellationToken = default)
    {
        return _context.PatientRecords
            .AsNoTracking()
            .Include(r => r.Patient)
                .ThenInclude(p => p.User)
                    .ThenInclude(u => u.Role)
            .Include(r => r.Patient)
                .ThenInclude(p => p.User)
                    .ThenInclude(u => u.Phone)
            .Include(r => r.Appointment)
            .Include(r => r.Diagnoses)
                .ThenInclude(d => d.Diagnosis)
            .Include(r => r.Prescriptions)
                .ThenInclude(p => p.Medication)
                    .ThenInclude(m => m.Laboratory)
                        .ThenInclude(l => l!.Phone)
            .Include(r => r.Prescriptions)
                .ThenInclude(p => p.Medication)
                    .ThenInclude(m => m.Ingredients)
                        .ThenInclude(i => i.Ingredient)
            .FirstOrDefaultAsync(
                r => r.PatientId == patientId &&
                     r.TenantId == tenantId,
                cancellationToken);
    }

    public Task<PatientRecord?> GetByRecordIdForTenantAsync(
        Guid recordId,
        Guid tenantId,
        CancellationToken cancellationToken = default)
    {
        return _context.PatientRecords
            .FirstOrDefaultAsync(
                r => r.RecordId == recordId &&
                     r.TenantId == tenantId,
                cancellationToken);
    }

    public async Task<(
        IReadOnlyList<RecordSearchResultDto> Items,
        int TotalCount)> SearchByPatientAsync(
            Guid tenantId,
            Guid psychologistUserId,
            string search,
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
        var query = _context.PatientRecords
            .AsNoTracking()
            .Where(record =>
                record.TenantId == tenantId &&
                record.Patient.TenantId == tenantId &&
                record.Patient.User.TenantId == tenantId &&
                activePatientIds.Contains(record.PatientId));

        var searchTerms = search.Trim()
            .ToLower()
            .Split(' ', StringSplitOptions.RemoveEmptyEntries);
        foreach (var term in searchTerms)
        {
            query = query.Where(record =>
                record.Patient.User.FirstName.ToLower().Contains(term) ||
                record.Patient.User.LastName.ToLower().Contains(term) ||
                record.Patient.User.Email.ToLower().Contains(term));
        }

        var totalCount = await query.CountAsync(cancellationToken);
        var items = await query
            .OrderBy(record => record.Patient.User.LastName)
            .ThenBy(record => record.Patient.User.FirstName)
            .ThenBy(record => record.RecordId)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(record => new RecordSearchResultDto(
                record.RecordId,
                record.Patient.User.FirstName,
                record.Patient.User.LastName,
                record.Patient.User.Email))
            .ToListAsync(cancellationToken);

        return (items, totalCount);
    }

    public Task<bool> ExistsByPatientIdAsync(
        Guid patientId,
        Guid tenantId,
        CancellationToken cancellationToken = default)
    {
        return _context.PatientRecords
            .AnyAsync(
                r => r.PatientId == patientId &&
                     r.TenantId == tenantId,
                cancellationToken);
    }

    public async Task<bool> AddIfPatientHasNoRecordAsync(
        PatientRecord record,
        CancellationToken cancellationToken = default)
    {
        await using var transaction = await _context.Database
            .BeginTransactionAsync(
                System.Data.IsolationLevel.Serializable,
                cancellationToken);

        try
        {
            var exists = await _context.PatientRecords
                .AnyAsync(
                    r => r.PatientId == record.PatientId,
                    cancellationToken);

            if (exists)
            {
                await transaction.RollbackAsync(cancellationToken);
                return false;
            }

            await _context.PatientRecords.AddAsync(
                record,
                cancellationToken);

            await transaction.CommitAsync(cancellationToken);

            return true;
        }
        catch (PostgresException ex)
            when (ex.SqlState == "23505" ||
                  ex.SqlState == "40001" ||
                  ex.SqlState == "40P01")
        {
            await transaction.RollbackAsync(cancellationToken);
            return false;
        }
    }

    public async Task UpdateAsync(
        PatientRecord record,
        CancellationToken cancellationToken = default)
    {
        _context.PatientRecords.Update(record);

    }
}