using Npgsql;

namespace PsyLink.Infrastructure.Persistence;

internal static class NeonPostgresConnectionString
{
    public static string Normalize(string? connectionString)
    {
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException(
                "No se encontro la cadena de conexion DefaultConnection ni DATABASE_URL.");
        }

        if (!Uri.TryCreate(connectionString, UriKind.Absolute, out var uri) ||
            (uri.Scheme != "postgres" && uri.Scheme != "postgresql"))
        {
            return connectionString;
        }

        var credentials = uri.UserInfo.Split(':', 2);
        if (credentials.Length != 2 || string.IsNullOrWhiteSpace(uri.Host))
        {
            throw new InvalidOperationException(
                "DATABASE_URL debe incluir host, usuario y contrasena.");
        }

        var builder = new NpgsqlConnectionStringBuilder
        {
            Host = uri.Host,
            Port = uri.Port > 0 ? uri.Port : 5432,
            Database = Uri.UnescapeDataString(uri.AbsolutePath.TrimStart('/')),
            Username = Uri.UnescapeDataString(credentials[0]),
            Password = Uri.UnescapeDataString(credentials[1]),
            SslMode = SslMode.Require
        };

        var channelBinding = GetQueryParameter(uri, "channel_binding");
        if (channelBinding is not null)
        {
            if (!Enum.TryParse<ChannelBinding>(
                    channelBinding,
                    ignoreCase: true,
                    out var channelBindingMode))
            {
                throw new InvalidOperationException(
                    "DATABASE_URL contiene un valor channel_binding no valido.");
            }

            builder.ChannelBinding = channelBindingMode;
        }

        return builder.ConnectionString;
    }

    private static string? GetQueryParameter(Uri uri, string parameterName)
    {
        foreach (var parameter in uri.Query
                     .TrimStart('?')
                     .Split('&', StringSplitOptions.RemoveEmptyEntries))
        {
            var separator = parameter.IndexOf('=');
            var name = separator < 0
                ? parameter
                : parameter[..separator];
            if (!Uri.UnescapeDataString(name).Equals(
                    parameterName,
                    StringComparison.OrdinalIgnoreCase))
            {
                continue;
            }

            return separator < 0
                ? string.Empty
                : Uri.UnescapeDataString(parameter[(separator + 1)..]);
        }

        return null;
    }
}
