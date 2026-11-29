using System.Text;
using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using PsyLink.Application.Interfaces;
using PsyLink.Application.Features.Schedules.DTOs;
using PsyLink.API.Authorization;
using PsyLink.API.Hubs;
using PsyLink.API.Middlewares;

namespace PsyLink.API;

public static class DependencyInjection
{
    public static IServiceCollection AddApiServices(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        services.AddSingleton<IPublicRegistrationSettings>(
            new PublicRegistrationSettings(configuration.GetValue<Guid?>("Registration:DefaultTenantId")));
        var patientRoleId = configuration.GetValue<Guid?>("RoleSettings:PatientRoleId")
            ?? throw new InvalidOperationException(
                "La configuraci\u00f3n RoleSettings:PatientRoleId es obligatoria.");
        services.AddSingleton<IRoleSettings>(new RoleSettings(patientRoleId));
        services.AddOpenApi();
        services.AddProblemDetails();
        services.AddExceptionHandler<ApiExceptionHandler>();
        services.Configure<ApiBehaviorOptions>(options =>
            options.SuppressModelStateInvalidFilter = true);

        services.AddControllers()
            .AddJsonOptions(options =>
            {
                options.JsonSerializerOptions.Converters.Add(new WeekDayJsonConverter());
                options.JsonSerializerOptions.Converters.Add(
                    new JsonStringEnumConverter(allowIntegerValues: false));
                options.JsonSerializerOptions.Converters.Add(new TimeOnlyJsonConverter());
            });

        services.AddSignalR();
        var allowedOrigins = configuration
            .GetSection("Cors:AllowedOrigins")
            .Get<string[]>() ?? [];
        if (allowedOrigins.Length == 0)
        {
            throw new InvalidOperationException(
                "Cors:AllowedOrigins debe incluir al menos un origen explícito.");
        }

        services.AddCors(options =>
        {
            options.AddDefaultPolicy(policy =>
                policy.WithOrigins(allowedOrigins)
                    .AllowAnyHeader()
                    .AllowAnyMethod()
                    .AllowCredentials());
        });

        var jwt = configuration.GetSection("Jwt");
        var secretKey = jwt["SecretKey"];
        var issuer = jwt["Issuer"];
        var audience = jwt["Audience"];
        var expirationMinutes = jwt.GetValue<int?>("ExpirationMinutes") ?? 60;

        Console.WriteLine("----- JWT DEBUG -----");

        Console.WriteLine($"SecretKey existe: {!string.IsNullOrWhiteSpace(secretKey)}");

        Console.WriteLine($"SecretKey bytes: {
            Encoding.UTF8.GetByteCount(secretKey ?? "")
        }");

        Console.WriteLine($"Issuer: {issuer ?? "NULL"}");

        Console.WriteLine($"Audience: {audience ?? "NULL"}");

        Console.WriteLine($"ExpirationMinutes: {expirationMinutes}");

        Console.WriteLine("---------------------");  

        if (string.IsNullOrWhiteSpace(secretKey) ||
            Encoding.UTF8.GetByteCount(secretKey) < 32 ||
            string.IsNullOrWhiteSpace(issuer) ||
            string.IsNullOrWhiteSpace(audience) ||
            expirationMinutes <= 0)
        {
            throw new InvalidOperationException(
                "La configuración Jwt debe incluir una clave de al menos 32 bytes, Issuer, Audience y una duración positiva.");
        }

        services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer(options =>
            {
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = new SymmetricSecurityKey(
                        Encoding.UTF8.GetBytes(secretKey)),
                    ValidateIssuer = true,
                    ValidIssuer = issuer,
                    ValidateAudience = true,
                    ValidAudience = audience,
                    ValidateLifetime = true,
                    ClockSkew = TimeSpan.Zero
                };
                options.Events = new JwtBearerEvents
                {
                    OnMessageReceived = context =>
                    {
                        var accessToken = context.Request.Query["access_token"];
                        if (!string.IsNullOrEmpty(accessToken) &&
                            context.HttpContext.Request.Path.StartsWithSegments(
                                "/hubs/video-call"))
                        {
                            context.Token = accessToken;
                        }

                        return Task.CompletedTask;
                    }
                };
            });

        services.AddAuthorization(options =>
        {
            options.AddPolicy(Policies.SuperAdminOnly,
                policy => policy.RequireRole(Roles.SuperAdmin));
            options.AddPolicy(Policies.AdminOnly,
                policy => policy.RequireRole(Roles.Admin));
            options.AddPolicy(Policies.PsychologistOnly,
                policy => policy.RequireRole(Roles.Psychologist));
            options.AddPolicy(Policies.PatientOnly,
                policy => policy.RequireRole(Roles.Patient));
            options.AddPolicy(Policies.AdminOrPsychologist,
                policy => policy.RequireRole(Roles.Admin, Roles.Psychologist));
            options.AddPolicy(Policies.AdminOrPatient,
                policy => policy.RequireRole(Roles.Admin, Roles.Patient));
            options.AddPolicy(Policies.AdminPsychologistOrPatient,
                policy => policy.RequireRole(Roles.Admin, Roles.Psychologist, Roles.Patient));
        });

        return services;
    }
}
