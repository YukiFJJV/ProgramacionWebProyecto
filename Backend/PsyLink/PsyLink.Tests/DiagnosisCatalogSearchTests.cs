using Microsoft.EntityFrameworkCore;
using PsyLink.Application.Features.Diagnoses.DTOs;
using PsyLink.Application.Features.Diagnoses.Services.Handlers.GetDiagnoses;
using PsyLink.Application.Features.Diagnoses.Services.Queries;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;
using PsyLink.Infrastructure.Persistence;
using PsyLink.Infrastructure.Repositories.Clinical;
using Xunit;

namespace PsyLink.Tests;

public sealed class DiagnosisCatalogSearchTests
{
    [Fact]
    public async Task SearchReturnsActivePartialCaseInsensitiveMatchesWithDescriptions()
    {
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;
        var currentUser = new TestCurrentUser();
        await using var context = new ApplicationDbContext(options, currentUser);
        context.DiagnosisCatalog.AddRange(
            new DiagnosisCatalog
            {
                DiagnosisId = Guid.NewGuid(),
                Name = "Trastorno de ansiedad",
                Description = "Descripción de ansiedad",
                IsActive = true
            },
            new DiagnosisCatalog
            {
                DiagnosisId = Guid.NewGuid(),
                Name = "Depresión",
                Description = "Descripción de depresión",
                IsActive = true
            },
            new DiagnosisCatalog
            {
                DiagnosisId = Guid.NewGuid(),
                Name = "Ansiedad inactiva",
                Description = "No debe aparecer",
                IsActive = false
            });
        await context.SaveChangesAsync();

        var handler = new GetDiagnosesHandler(
            new DiagnosisCatalogRepository(context),
            currentUser);

        var result = await handler.Handle(
            new GetDiagnosesQuery(new DiagnosisQueryDto
            {
                Search = "TRASTORNO",
                Page = 1,
                PageSize = 10,
                SortDirection = "asc"
            }),
            CancellationToken.None);

        var diagnosis = Assert.Single(result.Items);
        Assert.Equal("Trastorno de ansiedad", diagnosis.Name);
        Assert.Equal("Descripción de ansiedad", diagnosis.Description);
        Assert.Equal(1, result.TotalItems);

        var accentSensitiveResult = await handler.Handle(
            new GetDiagnosesQuery(new DiagnosisQueryDto
            {
                Search = "depresion",
                Page = 1,
                PageSize = 10,
                SortDirection = "asc"
            }),
            CancellationToken.None);
        Assert.Empty(accentSensitiveResult.Items);
    }

    private sealed class TestCurrentUser : ICurrentUserService
    {
        public bool IsAuthenticated => true;
        public Guid UserId => Guid.NewGuid();
        public Guid? TenantId => null;
        public string? RoleName => RoleNames.Psychologist;
    }
}
