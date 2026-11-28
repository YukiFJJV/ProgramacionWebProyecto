using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;
using PsyLink.Infrastructure;
using PsyLink.Infrastructure.Persistence;
using Xunit;

namespace PsyLink.Tests;

public sealed class NeonDatabaseConfigurationTests
{
    [Fact]
    public void AddInfrastructure_UsesNeonUrlAndRequiresTls()
    {
        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?>
            {
                ["DATABASE_URL"] =
                    "postgresql://test_user:p%40ss%3Aword@ep-example-pooler.region.aws.neon.tech/appdb?sslmode=require&channel_binding=require",
                ["ConnectionStrings:DefaultConnection"] =
                    "Host=localhost;Database=fallback"
            })
            .Build();
        var services = new ServiceCollection();
        services.AddInfrastructure(configuration);

        using var provider = services.BuildServiceProvider();
        using var scope = provider.CreateScope();
        var context = scope.ServiceProvider
            .GetRequiredService<ApplicationDbContext>();
        var connection = new NpgsqlConnectionStringBuilder(
            context.Database.GetDbConnection().ConnectionString);

        Assert.Equal("ep-example-pooler.region.aws.neon.tech", connection.Host);
        Assert.Equal("appdb", connection.Database);
        Assert.Equal("test_user", connection.Username);
        Assert.Equal("p@ss:word", connection.Password);
        Assert.Equal(SslMode.Require, connection.SslMode);
        Assert.Equal(ChannelBinding.Require, connection.ChannelBinding);
    }
}
