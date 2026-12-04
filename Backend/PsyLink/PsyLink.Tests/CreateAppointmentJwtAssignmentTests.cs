using Microsoft.EntityFrameworkCore;
using PsyLink.Application.Features.Appointments.DTOs;
using PsyLink.Application.Features.Appointments.Services.Commands;
using PsyLink.Application.Features.Appointments.Services.Handlers.CreateAppointment;
using PsyLink.Application.Features.Appointments.Validators;
using PsyLink.Application.Features.PatientRecords.DTOs;
using PsyLink.Application.Features.Psychologists.DTOs;
using PsyLink.Application.Features.Psychologists.Services.Handlers.GetPsychologistAvailability;
using PsyLink.Application.Features.Psychologists.Services.Queries;
using PsyLink.Application.Interfaces;
using PsyLink.Domain.Clinical;
using PsyLink.Domain.Identity;
using PsyLink.Infrastructure.Persistence;
using PsyLink.Infrastructure.Repositories.Clinical;
using Xunit;

namespace PsyLink.Tests;

public sealed class CreateAppointmentJwtAssignmentTests
{
    [Fact]
    public async Task PatientRole_UsesJwtPatientWhenRequestPatientIdIsNull()
    {
        var fixture = await SeedAsync(RoleNames.Patient);
        await using var context = fixture.CreateContext();
        var appointmentRepository = new TestAppointmentRepository();
        var handler = fixture.CreateHandler(context, appointmentRepository);
        var command = CreateCommand(
            fixture.DateAt,
            psychologistId: fixture.PsychologistId,
            patientId: null);

        var validation = await new CreateAppointmentValidator(fixture.CurrentUser)
            .ValidateAsync(command);
        Assert.True(validation.IsValid, string.Join("; ", validation.Errors.Select(error => error.ErrorMessage)));

        var response = await handler.Handle(command, CancellationToken.None);

        Assert.Equal(fixture.PatientId, appointmentRepository.AddedAppointment?.PatientId);
        Assert.Equal(fixture.PsychologistId, appointmentRepository.AddedAppointment?.PsychologistId);
        Assert.Equal(fixture.PatientUserName, response.PatientName);
        Assert.Equal(fixture.PsychologistUserName, response.PsychologistName);
    }

    [Fact]
    public async Task PsychologistRole_UsesJwtPsychologistAndAllowsNullPatientId()
    {
        var fixture = await SeedAsync(RoleNames.Psychologist);
        await using var context = fixture.CreateContext();
        var appointmentRepository = new TestAppointmentRepository();
        var handler = fixture.CreateHandler(context, appointmentRepository);
        var command = CreateCommand(
            fixture.DateAt,
            psychologistId: null,
            patientId: null);

        var validation = await new CreateAppointmentValidator(fixture.CurrentUser)
            .ValidateAsync(command);
        Assert.True(validation.IsValid, string.Join("; ", validation.Errors.Select(error => error.ErrorMessage)));

        var response = await handler.Handle(command, CancellationToken.None);

        Assert.Null(appointmentRepository.AddedAppointment?.PatientId);
        Assert.Equal(fixture.PsychologistId, appointmentRepository.AddedAppointment?.PsychologistId);
        Assert.Null(response.PatientName);
        Assert.Equal(fixture.PsychologistUserName, response.PsychologistName);
    }

    [Fact]
    public async Task AvailabilityCanExcludeTheAppointmentBeingRescheduled()
    {
        var fixture = await SeedAsync(RoleNames.Patient);
        await using var context = fixture.CreateContext();
        var appointment = Appointment.Schedule(
            fixture.PsychologistId,
            fixture.PatientId,
            fixture.TenantId,
            fixture.DateAt,
            new TimeOnly(10, 0),
            new TimeOnly(11, 0));
        context.Appointments.Add(appointment);
        await context.SaveChangesAsync();

        var handler = new GetPsychologistAvailabilityHandler(
            new PsychologistRepository(context),
            new WorkScheduleRepository(context),
            new AppointmentRepository(context),
            fixture.CurrentUser);
        var timezone = TimeZoneInfo.FindSystemTimeZoneById("America/Tegucigalpa");

        async Task<AvailabilityResponseDto> GetAvailability(Guid? excludeAppointmentId)
        {
            var result = await handler.Handle(
                new GetPsychologistAvailabilityQuery(
                    fixture.PsychologistId,
                    new AvailabilityQueryDto
                    {
                        DateFrom = fixture.DateAt,
                        DateTo = fixture.DateAt,
                        DurationMinutes = 60,
                        Timezone = timezone.Id,
                        ExcludeAppointmentId = excludeAppointmentId
                    }),
                CancellationToken.None);
            return Assert.Single(result);
        }

        var withoutExclusion = await GetAvailability(null);
        var withExclusion = await GetAvailability(appointment.AppointmentId);

        Assert.DoesNotContain(
            withoutExclusion.Slots,
            slot => TimeZoneInfo.ConvertTime(slot.StartsAt, timezone).TimeOfDay ==
                    new TimeSpan(10, 0, 0));
        Assert.Contains(
            withExclusion.Slots,
            slot => TimeZoneInfo.ConvertTime(slot.StartsAt, timezone).TimeOfDay ==
                    new TimeSpan(10, 0, 0));
    }

    private static CreateAppointmentCommand CreateCommand(
        DateOnly dateAt,
        Guid? psychologistId,
        Guid? patientId) =>
        new(new AppointmentCreateRequestDto
        {
            PsychologistId = psychologistId,
            PatientId = patientId,
            DateAt = dateAt,
            StartsAt = new TimeOnly(10, 0),
            EndsAt = new TimeOnly(11, 0)
        });

    private static async Task<Fixture> SeedAsync(string roleName)
    {
        var databaseName = Guid.NewGuid().ToString();
        var tenantId = Guid.NewGuid();
        var patientUserId = Guid.NewGuid();
        var psychologistUserId = Guid.NewGuid();
        var patientId = Guid.NewGuid();
        var psychologistId = Guid.NewGuid();
        var currentUser = new TestCurrentUser(
            roleName == RoleNames.Patient ? patientUserId : psychologistUserId,
            tenantId,
            roleName);
        var dateAt = DateOnly.FromDateTime(DateTime.UtcNow).AddDays(1);
        var options = new DbContextOptionsBuilder<ApplicationDbContext>()
            .UseInMemoryDatabase(databaseName)
            .Options;

        await using (var context = new ApplicationDbContext(options, currentUser))
        {
            var tenant = new Tenant
            {
                TenantId = tenantId,
                Name = "Appointment tenant",
                Active = true
            };
            var patientRole = new Role
            {
                RoleId = Guid.NewGuid(),
                Name = RoleNames.Patient
            };
            var psychologistRole = new Role
            {
                RoleId = Guid.NewGuid(),
                Name = RoleNames.Psychologist
            };
            var patientUser = new User
            {
                UserId = patientUserId,
                TenantId = tenantId,
                RoleId = patientRole.RoleId,
                Role = patientRole,
                Email = "patient@example.com",
                FirstName = "Pat",
                LastName = "Patient",
                PasswordHash = "hash",
                Active = true
            };
            var psychologistUser = new User
            {
                UserId = psychologistUserId,
                TenantId = tenantId,
                RoleId = psychologistRole.RoleId,
                Role = psychologistRole,
                Email = "psychologist@example.com",
                FirstName = "Psy",
                LastName = "Psychologist",
                PasswordHash = "hash",
                Active = true
            };
            var specialty = new Specialty
            {
                SpecialtyId = Guid.NewGuid(),
                SpecialtyName = "General"
            };

            context.Tenants.Add(tenant);
            context.Roles.AddRange(patientRole, psychologistRole);
            context.Users.AddRange(patientUser, psychologistUser);
            context.Specialties.Add(specialty);
            context.Patients.Add(new Patient
            {
                PatientId = patientId,
                UserId = patientUserId,
                TenantId = tenantId,
                BirthDate = new DateOnly(1990, 1, 1),
                User = patientUser
            });
            context.Psychologists.Add(new Psychologist
            {
                PsychologistId = psychologistId,
                UserId = psychologistUserId,
                TenantId = tenantId,
                SpecialtyId = specialty.SpecialtyId,
                LicenseNumber = "ABC123",
                User = psychologistUser,
                Specialty = specialty
            });
            context.WorkSchedules.Add(WorkSchedule.Create(
                psychologistId,
                tenantId,
                dateAt.ToWeekDay(),
                new TimeOnly(8, 0),
                new TimeOnly(17, 0)));
            await context.SaveChangesAsync();
        }

        return new Fixture(
            databaseName,
            options,
            currentUser,
            dateAt,
            tenantId,
            patientId,
            psychologistId,
            "Pat Patient",
            "Psy Psychologist");
    }

    private sealed record Fixture(
        string DatabaseName,
        DbContextOptions<ApplicationDbContext> Options,
        TestCurrentUser CurrentUser,
        DateOnly DateAt,
        Guid TenantId,
        Guid PatientId,
        Guid PsychologistId,
        string PatientUserName,
        string PsychologistUserName)
    {
        public ApplicationDbContext CreateContext() =>
            new(Options, CurrentUser);

        public CreateAppointmentHandler CreateHandler(
            ApplicationDbContext context,
            IAppointmentRepository appointmentRepository) =>
            new(
                new PsychologistRepository(context),
                new PatientRepository(context),
                new EmptyPatientRecordRepository(),
                new WorkScheduleRepository(context),
                appointmentRepository,
                CurrentUser);
    }

    private sealed class TestCurrentUser(
        Guid userId,
        Guid tenantId,
        string roleName) : ICurrentUserService
    {
        public bool IsAuthenticated => true;
        public Guid UserId { get; } = userId;
        public Guid? TenantId { get; } = tenantId;
        public string? RoleName { get; } = roleName;
    }

    private sealed class EmptyPatientRecordRepository : IPatientRecordRepository
    {
        public Task<PatientRecord?> GetByPatientIdAsync(
            Guid patientId,
            Guid tenantId,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<PatientRecord?>(null);

        public Task<PatientRecord?> GetByPatientIdWithDetailsAsync(
            Guid patientId,
            Guid tenantId,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<PatientRecord?>(null);

        public Task<PatientRecord?> GetByRecordIdForTenantAsync(
            Guid recordId,
            Guid tenantId,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<PatientRecord?>(null);

        public Task<(IReadOnlyList<RecordSearchResultDto> Items, int TotalCount)>
            SearchByPatientAsync(
                Guid tenantId,
                Guid psychologistUserId,
                string search,
                int page,
                int pageSize,
                CancellationToken cancellationToken = default) =>
            Task.FromResult<(IReadOnlyList<RecordSearchResultDto>, int)>(
                (Array.Empty<RecordSearchResultDto>(), 0));

        public Task<bool> ExistsByPatientIdAsync(
            Guid patientId,
            Guid tenantId,
            CancellationToken cancellationToken = default) =>
            Task.FromResult(false);

        public Task<bool> AddIfPatientHasNoRecordAsync(
            PatientRecord record,
            CancellationToken cancellationToken = default) =>
            Task.FromResult(false);

        public Task UpdateAsync(
            PatientRecord record,
            CancellationToken cancellationToken = default) =>
            Task.CompletedTask;
    }

    private sealed class TestAppointmentRepository : IAppointmentRepository
    {
        public Appointment? AddedAppointment { get; private set; }

        public Task<Appointment?> GetByIdAsync(
            Guid appointmentId,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<Appointment?>(null);

        public Task<Appointment?> GetByIdForTenantAsync(
            Guid appointmentId,
            Guid? tenantId,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<Appointment?>(null);

        public Task<bool> HasOverlapAsync(
            Guid psychologistId,
            DateOnly dateAt,
            TimeOnly startsAt,
            TimeOnly endsAt,
            Guid? excludingAppointmentId = null,
            CancellationToken cancellationToken = default) =>
            Task.FromResult(false);

        public Task<IReadOnlyList<Appointment>> GetByPsychologistAndDateRangeAsync(
            Guid psychologistId,
            DateOnly dateFrom,
            DateOnly dateTo,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyList<Appointment>>(Array.Empty<Appointment>());

        public Task<(IReadOnlyList<Appointment> Items, int TotalCount)>
            GetByTenantWithPatientSearchAsync(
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
                CancellationToken cancellationToken = default) =>
            Task.FromResult<(IReadOnlyList<Appointment>, int)>((Array.Empty<Appointment>(), 0));

        public Task<(IReadOnlyList<Appointment> Items, int TotalCount)>
            SearchCompletedVideoCallAppointmentsAsync(
                Guid tenantId,
                Guid psychologistUserId,
                string? patientName,
                string? patientEmail,
                DateOnly? dateAt,
                int page,
                int pageSize,
                CancellationToken cancellationToken = default) =>
            Task.FromResult<(IReadOnlyList<Appointment>, int)>((Array.Empty<Appointment>(), 0));

        public Task<bool> HasCompletedVideoCallSessionAsync(
            Guid appointmentId,
            Guid patientUserId,
            Guid psychologistUserId,
            CancellationToken cancellationToken = default) =>
            Task.FromResult(false);

        public Task<IReadOnlyList<Appointment>> GetByPatientAndTenantAsync(
            Guid patientId,
            Guid tenantId,
            CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyList<Appointment>>(Array.Empty<Appointment>());

        public Task<bool> HasActiveCareRelationshipAsync(
            Guid patientId,
            Guid psychologistUserId,
            Guid tenantId,
            CancellationToken cancellationToken = default) =>
            Task.FromResult(false);

        public Task<bool> AddIfNoOverlapAsync(
            Appointment appointment,
            CancellationToken cancellationToken = default)
        {
            AddedAppointment = appointment;
            return Task.FromResult(true);
        }

        public Task<bool> UpdateIfNoOverlapAsync(
            Appointment appointment,
            CancellationToken cancellationToken = default) =>
            Task.FromResult(true);
    }
}
