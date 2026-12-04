using PsyLink.API;
using PsyLink.API.Middlewares;
using PsyLink.Application;
using PsyLink.Infrastructure;
using PsyLink.API.Hubs;
using Scalar.AspNetCore;
using DotNetEnv;

var currentDirectory = new DirectoryInfo(Directory.GetCurrentDirectory());
while (currentDirectory is not null)
{
    var neonEnvPath = Path.Combine(currentDirectory.FullName, ".env.local");
    if (File.Exists(neonEnvPath))
    {
        Env.Load(neonEnvPath);
        break;
    }

    currentDirectory = currentDirectory.Parent;
}

Env.Load();
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddApplication(builder.Configuration["MediatR:LicenseKey"]);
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
app.MapHub<VideoCallHub>("/hubs/video-call");

app.Run();
