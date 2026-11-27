using Microsoft.EntityFrameworkCore;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;
using PsyLink.Domain.Pharmacy;
using PsyLink.Infrastructure.Persistence;

namespace PsyLink.Infrastructure.Repositories.Pharmacy;

public sealed class LaboratoryRepository(ApplicationDbContext context) : ILaboratoryRepository
{
    public Task<Laboratory?> GetByIdAsync(
        Guid laboratoryId,
        CancellationToken cancellationToken = default)
    {
        return context.Laboratories
            .AsNoTracking()
            .FirstOrDefaultAsync(
                laboratory => laboratory.LaboratoryId == laboratoryId,
                cancellationToken);
    }

    public Task<PhoneNumber?> GetPhoneByIdAsync(
        Guid phoneId,
        CancellationToken cancellationToken = default)
    {
        return context.PhoneNumbers
            .AsNoTracking()
            .FirstOrDefaultAsync(
                phone => phone.PhoneId == phoneId,
                cancellationToken);
    }

    public async Task<IReadOnlyList<Laboratory>> GetAllAsync(
        CancellationToken cancellationToken = default)
    {
        return await context.Laboratories
            .AsNoTracking()
            .Include(laboratory => laboratory.Phone)
            .OrderBy(laboratory => laboratory.Name)
            .ThenBy(laboratory => laboratory.LaboratoryId)
            .ToListAsync(cancellationToken);
    }

    public async Task AddAsync(
        Laboratory laboratory,
        CancellationToken cancellationToken = default)
    {
        await context.Laboratories.AddAsync(laboratory, cancellationToken);
    }

    public Task UpdateAsync(
        Laboratory laboratory,
        CancellationToken cancellationToken = default)
    {
        context.Laboratories.Update(laboratory);
        return Task.CompletedTask;
    }

    public Task<bool> HasMedicationsAsync(
        Guid laboratoryId,
        CancellationToken cancellationToken = default)
    {
        return context.Medications
            .AnyAsync(
                medication => medication.LaboratoryId == laboratoryId,
                cancellationToken);
    }

    public async Task<bool> DeleteAsync(
        Guid laboratoryId,
        CancellationToken cancellationToken = default)
    {
        var laboratory = await context.Laboratories
            .FirstOrDefaultAsync(
                entity => entity.LaboratoryId == laboratoryId,
                cancellationToken);

        if (laboratory is null)
        {
            return false;
        }

        context.Laboratories.Remove(laboratory);
        return true;
    }
}
