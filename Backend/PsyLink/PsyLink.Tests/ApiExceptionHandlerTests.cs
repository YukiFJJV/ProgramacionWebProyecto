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
}
