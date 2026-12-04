using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PsyLink.Application.Features.Behaviors;
using PsyLink.Application.Features.VideoCalls.Services;

namespace PsyLink.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(
        this IServiceCollection services,
        string? mediatRLicenseKey)
    {
        var assembly = typeof(DependencyInjection).Assembly;

        services.AddMediatR(mediatRConfiguration =>
        {
            mediatRConfiguration.LicenseKey = mediatRLicenseKey;
            mediatRConfiguration.RegisterServicesFromAssembly(assembly);
            mediatRConfiguration.AddOpenBehavior(typeof(LoggingBehavior<,>));
            mediatRConfiguration.AddOpenBehavior(typeof(AuthorizationBehavior<,>));
            mediatRConfiguration.AddOpenBehavior(typeof(ValidationBehavior<,>));
            mediatRConfiguration.AddOpenBehavior(typeof(TransactionBehavior<,>));
        });
        services.AddValidatorsFromAssembly(assembly);
        services.AddScoped<VideoCallAppointmentAccess>();
        services.AddSingleton(TimeProvider.System);

        return services;
    }
}
