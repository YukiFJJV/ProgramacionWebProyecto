using FluentValidation;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using PsyLink.Application.Common.Exceptions;
using System.Text.Json;

namespace PsyLink.API.Middlewares;

public sealed class ApiExceptionHandler(ILogger<ApiExceptionHandler> logger) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        logger.LogWarning(exception, "Unhandled API exception during {Method} {Path}.", httpContext.Request.Method, httpContext.Request.Path);

        if (exception is ValidationException validationException)
        {
            var isInvalidLogin = httpContext.Request.Path.Value?.EndsWith(
                    "/auth/login",
                    StringComparison.OrdinalIgnoreCase) == true &&
                validationException.Errors.Any() &&
                validationException.Errors.All(error =>
                    error.ErrorMessage == "Correo electrónico o contraseña inválidos.");
            if (isInvalidLogin)
            {
                logger.LogWarning(exception, "Login credentials were rejected.");
                httpContext.Response.StatusCode = StatusCodes.Status401Unauthorized;
                await httpContext.Response.WriteAsJsonAsync(
                    new ProblemDetails
                    {
                        Status = StatusCodes.Status401Unauthorized,
                        Title = "Unauthorized",
                        Detail = "Correo electrónico o contraseña inválidos.",
                        Instance = httpContext.Request.Path
                    },
                    cancellationToken);
                return true;
            }

            var validationErrors = validationException.Errors
                .GroupBy(error => error.PropertyName)
                .ToDictionary(
                    group => group.Key,
                    group => group.Select(error => error.ErrorMessage).Distinct().ToArray());
            logger.LogWarning(exception, "Request validation failed.");
            httpContext.Response.StatusCode = StatusCodes.Status400BadRequest;
            await httpContext.Response.WriteAsJsonAsync(
                new ValidationProblemDetails(validationErrors)
                {
                    Status = StatusCodes.Status400BadRequest,
                    Title = "One or more validation errors occurred.",
                    Instance = httpContext.Request.Path
                },
                cancellationToken);
            return true;
        }

        var (statusCode, title) = exception switch
        {
            NotFoundException => (StatusCodes.Status404NotFound, "Not Found"),
            ForbiddenException => (StatusCodes.Status403Forbidden, "Forbidden"),
            UnauthenticatedException => (StatusCodes.Status401Unauthorized, "Unauthorized"),
            ConflictException => (StatusCodes.Status409Conflict, "Conflict"),
            BusinessRuleException => (StatusCodes.Status400BadRequest, "Bad Request"),
            DomainApplicationException => (StatusCodes.Status422UnprocessableEntity, "Domain Rule Violation"),
            _ => (0, string.Empty)
        };

        if (statusCode == 0)
        {
            var (unhandledStatus, unhandledTitle, unhandledDetail) = exception switch
            {
                JsonException => (StatusCodes.Status400BadRequest, "Bad Request", "El cuerpo de la solicitud contiene datos inválidos."),
                Microsoft.AspNetCore.Http.BadHttpRequestException badRequest =>
                    (badRequest.StatusCode == StatusCodes.Status413PayloadTooLarge
                        ? StatusCodes.Status413PayloadTooLarge
                        : StatusCodes.Status400BadRequest,
                    "Bad Request",
                    "El cuerpo de la solicitud HTTP no es válido."),
                Microsoft.EntityFrameworkCore.DbUpdateException =>
                    (StatusCodes.Status409Conflict, "Conflict", "No se pudo guardar el horario por un conflicto de datos."),
                _ => (StatusCodes.Status500InternalServerError, "Internal Server Error", "Ocurrió un error interno al procesar la solicitud.")
            };

            if (exception is not Microsoft.EntityFrameworkCore.DbUpdateException &&
                exception is not JsonException &&
                exception is not Microsoft.AspNetCore.Http.BadHttpRequestException)
            {
                logger.LogError(
                    exception,
                    "Unhandled exception {ExceptionType} during {Method} {Path}. InnerException: {InnerExceptionType}",
                    exception.GetType().FullName,
                    httpContext.Request.Method,
                    httpContext.Request.Path,
                    exception.InnerException?.GetType().FullName ?? "none");
            }
            else
            {
                logger.LogWarning(
                    exception,
                    "Known request/persistence exception {ExceptionType} during {Method} {Path}.",
                    exception.GetType().FullName,
                    httpContext.Request.Method,
                    httpContext.Request.Path);
            }

            httpContext.Response.StatusCode = unhandledStatus;
            await httpContext.Response.WriteAsJsonAsync(
                new ProblemDetails
                {
                    Status = unhandledStatus,
                    Title = unhandledTitle,
                    Detail = unhandledDetail,
                    Instance = httpContext.Request.Path
                },
                cancellationToken);
            return true;
        }

        logger.LogWarning(exception, "Request failed with status {StatusCode}.", statusCode);
        httpContext.Response.StatusCode = statusCode;
        await httpContext.Response.WriteAsJsonAsync(
            new ProblemDetails
            {
                Status = statusCode,
                Title = title,
                Detail = exception.Message,
                Instance = httpContext.Request.Path
            },
            cancellationToken);
        return true;
    }
}
