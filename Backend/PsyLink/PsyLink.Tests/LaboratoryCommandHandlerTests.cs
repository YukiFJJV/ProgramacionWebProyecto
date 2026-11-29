using Microsoft.EntityFrameworkCore;
using PsyLink.Application.Common.Exceptions;
using PsyLink.Application.Features.Laboratories.DTOs;
using PsyLink.Application.Features.Laboratories.Services.Commands;
using PsyLink.Application.Features.Laboratories.Services.Handlers.CreateLaboratory;
using PsyLink.Application.Features.Laboratories.Services.Handlers.DeleteLaboratory;
using PsyLink.Application.Features.Laboratories.Services.Handlers.UpdateLaboratory;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Identity;
using PsyLink.Domain.Pharmacy;
using PsyLink.Infrastructure.Persistence;
using PsyLink.Infrastructure.Repositories.Pharmacy;
using Xunit;

namespace PsyLink.Tests;

public sealed class LaboratoryCommandHandlerTests
{
    [Fact]
    public async Task CreateAndUpdateLaboratory_PersistFieldsAndReturnPhone()
    {
        var databaseName = Guid.NewGuid().ToString();
        var phoneId = Guid.NewGuid();

        await using (var createContext = CreateContext(databaseName))
        {
            createContext.PhoneNumbers.Add(new PhoneNumber
            {
                PhoneId = phoneId,
                Number = "22334455"
            });
            await createContext.SaveChangesAsync();

            var createHandler = new CreateLaboratoryHandler(
                new LaboratoryRepository(createContext),
                new TestCurrentUser());
            var created = await createHandler.Handle(
                new CreateLaboratoryCommand(new CreateLaboratoryRequestDto
                {
                    Name = "  Laboratorio Uno  ",
                    PhoneId = phoneId
                }),
                CancellationToken.None);

            Assert.Equal("Laboratorio Uno", created.Name);
            Assert.Equal(phoneId, created.Phone?.PhoneId);
            await createContext.SaveChangesAsync();

            var updateContext = CreateContext(databaseName);
            await using (updateContext)
            {
                var updateHandler = new UpdateLaboratoryHandler(
                    new LaboratoryRepository(updateContext),
                    new TestCurrentUser());
                var updated = await updateHandler.Handle(
                    new UpdateLaboratoryCommand(
                        created.LaboratoryId,
                        new UpdateLaboratoryRequestDto
                        {
                            Name = "Laboratorio Dos",
                            PhoneId = null
                        }),
                    CancellationToken.None);

                Assert.Equal("Laboratorio Dos", updated.Name);
                Assert.Null(updated.Phone);
                await updateContext.SaveChangesAsync();
            }
        }

        await using var verifyContext = CreateContext(databaseName);
        var savedLaboratory = await verifyContext.Laboratories
            .SingleAsync(laboratory => laboratory.Name == "Laboratorio Dos");
        Assert.Null(savedLaboratory.PhoneId);
    }

    [Fact]
    public async Task DeleteLaboratory_RejectsLaboratoriesUsedByMedications()
    {
        var databaseName = Guid.NewGuid().ToString();
        var laboratoryId = Guid.NewGuid();

        await using var context = CreateContext(databaseName);
        context.Laboratories.Add(new Laboratory
        {
            LaboratoryId = laboratoryId,
            Name = "Laboratorio asociado"
        });
        context.Medications.Add(new Medication
        {
            MedicationId = Guid.NewGuid(),
            LaboratoryId = laboratoryId,
            Name = "Medicamento",
            Content = 1,
            Presentation = "tabletas"
        });
        await context.SaveChangesAsync();

        var handler = new DeleteLaboratoryHandler(
            new LaboratoryRepository(context),
            new TestCurrentUser());

        await Assert.ThrowsAsync<ConflictException>(() => handler.Handle(
            new DeleteLaboratoryCommand(laboratoryId),
            CancellationToken.None));

        Assert.True(await context.Laboratories.AnyAsync(
            laboratory => laboratory.LaboratoryId == laboratoryId));
    }

    [Fact]
    public async Task DeleteLaboratory_RemovesUnusedLaboratory()
    {
        var databaseName = Guid.NewGuid().ToString();
        var laboratoryId = Guid.NewGuid();

        await using var context = CreateContext(databaseName);
        context.Laboratories.Add(new Laboratory
        {
            LaboratoryId = laboratoryId,
            Name = "Laboratorio sin referencias"
        });
        await context.SaveChangesAsync();

        var handler = new DeleteLaboratoryHandler(
            new LaboratoryRepository(context),
            new TestCurrentUser());

        await handler.Handle(
            new DeleteLaboratoryCommand(laboratoryId),
            CancellationToken.None);
        await context.SaveChangesAsync();

        Assert.False(await context.Laboratories.AnyAsync(
            laboratory => laboratory.LaboratoryId == laboratoryId));
    }

    private static ApplicationDbContext CreateContext(string databaseName)
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName)
            .Options;
        return new ApplicationDbContext(options, new TestCurrentUser());
    }

    private sealed class TestCurrentUser : ICurrentUserService
    {
        public bool IsAuthenticated => true;
        public Guid UserId { get; } = Guid.NewGuid();
        public Guid? TenantId { get; } = Guid.NewGuid();
        public string? RoleName => RoleNames.Admin;
    }
}
