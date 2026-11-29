
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

using PsyLink.Application.Interfaces;
using PsyLink.Infrastructure.Persistence;

using PsyLink.Infrastructure.Repositories.Identity;
using PsyLink.Infrastructure.Repositories.Clinical;
using PsyLink.Infrastructure.Repositories.Pharmacy;
using PsyLink.Infrastructure.Repositories.Tickets;
using PsyLink.Infrastructure.Services;
using PsyLink.Infrastructure.Security;
using PsyLink.Application.Common.Interfaces;

namespace PsyLink.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        // CONNECTION STRING
        var connectionString = NeonPostgresConnectionString.Normalize(
            configuration["DATABASE_URL"]
            ?? configuration.GetConnectionString("DefaultConnection"));

        // DATABASE
        services.AddDbContext<ApplicationDbContext>(options =>
            options.UseNpgsql(connectionString));
        services.AddScoped<IUnitOfWork>(provider =>
            provider.GetRequiredService<ApplicationDbContext>());

        // IDENTITY REPOSITORIES
        services.AddScoped<ITenantRepository, TenantRepository>();
        services.AddScoped<ITicketRepository, TicketRepository>();
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IAppointmentRepository, AppointmentRepository>();
        services.AddScoped<IVideoCallSessionRepository, VideoCallSessionRepository>();

        // CLINICAL REPOSITORIES
        services.AddScoped<IPatientRepository, PatientRepository>();
        services.AddScoped<IPatientDiagnosisRepository, PatientDiagnosisRepository>();
        services.AddScoped<IPsychologistRepository, PsychologistRepository>();
        services.AddScoped<ISpecialtyRepository, SpecialtyRepository>();
        services.AddScoped<IDiagnosisCatalogRepository, DiagnosisCatalogRepository>();
        services.AddScoped<IMedicationRepository, MedicationRepository>();
        services.AddScoped<ILaboratoryRepository, LaboratoryRepository>();
        services.AddScoped<IActiveIngredientRepository, ActiveIngredientRepository>();
        services.AddScoped<IPatientRecordRepository, PatientRecordRepository>();
        services.AddScoped<IRecordDiagnosisRepository, RecordDiagnosisRepository>();
        services.AddScoped<IWorkScheduleRepository, WorkScheduleRepository>();
        services.AddScoped<IAppointmentNotesRepository, AppointmentNotesRepository>();

        // PHARMACY REPOSITORIES
        services.AddScoped<IPrescriptionRepository, PrescriptionRepository>();
        // SECURITY SERVICES
        services.AddScoped<IPasswordHasher, PasswordHasher>();
        services.AddScoped<IPasswordVerifier, PasswordVerifier>();
       
        services.Configure<JwtSettings>(
        configuration.GetSection("Jwt"));

        services.AddScoped<IJwtTokenGenerator, JwtTokenGenerator>();
        // HTTP CONTEXT
        services.AddHttpContextAccessor();
        // CURRENT USER SERVICE
        services.AddScoped<ICurrentUserService, CurrentUserService>();

        services.AddOptions<WebRtcOptions>()
            .Bind(configuration.GetSection(WebRtcOptions.SectionName))
            .ValidateOnStart();
        services.AddSingleton<
            Microsoft.Extensions.Options.IValidateOptions<WebRtcOptions>,
            WebRtcOptionsValidator>();
        services.AddSingleton<IIceServerProvider, CoturnIceServerProvider>();
        services.AddSingleton<IVideoCallSchedulePolicy, AppointmentVideoCallSchedulePolicy>();
        services.AddSingleton<IWaitingRoomTracker, InMemoryWaitingRoomTracker>();
        return services;
    }
}
