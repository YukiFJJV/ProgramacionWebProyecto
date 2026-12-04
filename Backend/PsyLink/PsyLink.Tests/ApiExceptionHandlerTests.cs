using System.Text.Json;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging.Abstractions;
using PsyLink.API.Middlewares;
using PsyLink.Application.Common.Exceptions;
using Xunit;

namespace PsyLink.Tests;

public sealed class ApiExceptionHandlerTests
{
    [Fact]
    public async Task NotFoundExceptionIsWrittenAs404ProblemDetails()
    {
        var context = new DefaultHttpContext();
        context.Request.Path = "/records";
        context.Response.Body = new MemoryStream();
        var handler = new ApiExceptionHandler(
            NullLogger<ApiExceptionHandler>.Instance);

        var handled = await handler.TryHandleAsync(
            context,
            new NotFoundException("No se encontró el paciente."),
            CancellationToken.None);

        Assert.True(handled);
        Assert.Equal(StatusCodes.Status404NotFound, context.Response.StatusCode);

        context.Response.Body.Position = 0;
        using var body = await JsonDocument.ParseAsync(context.Response.Body);
        Assert.Equal(
            StatusCodes.Status404NotFound,
            body.RootElement.GetProperty("status").GetInt32());
        Assert.Equal("Not Found", body.RootElement.GetProperty("title").GetString());
        Assert.Equal("/records", body.RootElement.GetProperty("instance").GetString());
    }

    [Fact]
    public async Task JsonExceptionIsWrittenAs400ProblemDetails()
    {
        var context = new DefaultHttpContext();
        context.Request.Method = "PUT";
        context.Request.Path = "/schedules/e8a17a2e-eafa-48ca-9dfa-877a25de39ad";
        context.Response.Body = new MemoryStream();
        var handler = new ApiExceptionHandler(
            NullLogger<ApiExceptionHandler>.Instance);

        var handled = await handler.TryHandleAsync(
            context,
            new JsonException("El cuerpo contiene una hora inválida."),
            CancellationToken.None);

        Assert.True(handled);
        Assert.Equal(StatusCodes.Status400BadRequest, context.Response.StatusCode);

        context.Response.Body.Position = 0;
        using var body = await JsonDocument.ParseAsync(context.Response.Body);
        Assert.Equal("El cuerpo de la solicitud contiene datos inválidos.",
            body.RootElement.GetProperty("detail").GetString());
    }

    [Fact]
    public async Task UnexpectedExceptionIsWrittenAs500ProblemDetails()
    {
        var context = new DefaultHttpContext();
        context.Request.Method = "PUT";
        context.Request.Path = "/schedules/e8a17a2e-eafa-48ca-9dfa-877a25de39ad";
        context.Response.Body = new MemoryStream();
        var handler = new ApiExceptionHandler(
            NullLogger<ApiExceptionHandler>.Instance);

        var handled = await handler.TryHandleAsync(
            context,
            new InvalidOperationException("Unexpected failure."),
            CancellationToken.None);

        Assert.True(handled);
        Assert.Equal(StatusCodes.Status500InternalServerError, context.Response.StatusCode);
    }
}
