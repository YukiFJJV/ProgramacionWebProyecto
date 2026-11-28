using Microsoft.EntityFrameworkCore;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Pharmacy;
using PsyLink.Infrastructure.Persistence;
using PsyLink.Infrastructure.Repositories.Pharmacy;
using Xunit;

namespace PsyLink.Tests;

public sealed class PrescriptionRepositoryTests
{
    [Fact]
    public async Task AddAsyncTracksLoadedMedicationAsExistingAndPrescriptionAsNew()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        await using var context = new ApplicationDbContext(
            options,
            new TestCurrentUser());

        var medicationId = Guid.NewGuid();
        context.Medications.Add(new Medication
        {
            MedicationId = medicationId,
            Name = "Medication",
            Content = 1,
            Presentation = "tablets"
        });
        await context.SaveChangesAsync();
        context.ChangeTracker.Clear();

        var medication = await context.Medications
            .AsNoTracking()
            .SingleAsync(item => item.MedicationId == medicationId);
        var prescription = Prescription.Issue(
            Guid.NewGuid(),
            medicationId,
            "1 daily",
            1);
        prescription.Medication = medication;

        await new PrescriptionRepository(context).AddAsync(prescription);

        Assert.Equal(EntityState.Unchanged, context.Entry(medication).State);
        Assert.Equal(EntityState.Added, context.Entry(prescription).State);
    }

    private sealed class TestCurrentUser : ICurrentUserService
    {
        public bool IsAuthenticated => true;
        public Guid UserId => Guid.NewGuid();
        public Guid? TenantId => null;
        public string? RoleName => "PSYCHOLOGIST";
    }
}
