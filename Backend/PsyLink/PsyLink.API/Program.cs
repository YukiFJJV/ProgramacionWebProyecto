using PsyLink.API;
using PsyLink.API.Middlewares;
using PsyLink.Application;
using PsyLink.Infrastructure;
using Scalar.AspNetCore;
using DotNetEnv;

var builder = WebApplication.CreateBuilder(args);

Env.Load();
builder.Services.AddApplication();
builder.Services.AddInfrastructure(builder.Configuration);
builder.Services.AddApiServices(builder.Configuration);

var app = builder.Build();

app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseHttpsRedirection();
app.UseCors();
app.UseAuthentication();
if (app.Environment.IsDevelopment())
{
    app.UseMiddleware<DevelopmentRoleMiddleware>();
}

app.UseAuthorization();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference(); 
}



app.MapControllers();

app.Run();
