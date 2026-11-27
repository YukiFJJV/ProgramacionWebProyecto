using PsyLink.Domain.Identity;
using PsyLink.Domain.Pharmacy;

namespace PsyLink.Application.Interfaces;

public interface ILaboratoryRepository
{
    Task<Laboratory?> GetByIdAsync(
        Guid laboratoryId,
        CancellationToken cancellationToken = default);

    Task<PhoneNumber?> GetPhoneByIdAsync(
        Guid phoneId,
        CancellationToken cancellationToken = default);

    Task<IReadOnlyList<Laboratory>> GetAllAsync(
        CancellationToken cancellationToken = default);

    Task AddAsync(
        Laboratory laboratory,
        CancellationToken cancellationToken = default);

    Task UpdateAsync(
        Laboratory laboratory,
        CancellationToken cancellationToken = default);

    Task<bool> HasMedicationsAsync(
        Guid laboratoryId,
        CancellationToken cancellationToken = default);

    Task<bool> DeleteAsync(
        Guid laboratoryId,
        CancellationToken cancellationToken = default);
}
