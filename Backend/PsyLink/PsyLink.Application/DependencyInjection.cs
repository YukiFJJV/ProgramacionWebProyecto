using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using PsyLink.Application.Features.Behaviors;
using PsyLink.Application.Features.VideoCalls.Services;

namespace PsyLink.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        var assembly = typeof(DependencyInjection).Assembly;

        services.AddMediatR(configuration =>
        {
            configuration.RegisterServicesFromAssembly(assembly);
            configuration.AddOpenBehavior(typeof(LoggingBehavior<,>));
            configuration.AddOpenBehavior(typeof(AuthorizationBehavior<,>));
            configuration.AddOpenBehavior(typeof(ValidationBehavior<,>));
            configuration.AddOpenBehavior(typeof(TransactionBehavior<,>));
        });
        services.AddValidatorsFromAssembly(assembly);
        services.AddScoped<VideoCallAppointmentAccess>();
        services.AddSingleton(TimeProvider.System);

        return services;
    }
}
