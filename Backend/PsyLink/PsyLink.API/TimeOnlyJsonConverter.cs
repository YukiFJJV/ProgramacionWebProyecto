using System.Globalization;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace PsyLink.API;

public sealed class TimeOnlyJsonConverter : JsonConverter<TimeOnly>
{
    private const string MinuteFormat = "HH:mm";
    private const string SecondFormat = "HH:mm:ss";
    private static readonly string[] AcceptedFormats = [MinuteFormat, SecondFormat];

    public override TimeOnly Read(ref Utf8JsonReader reader, Type typeToConvert, JsonSerializerOptions options)
    {
        var value = reader.GetString();
        return value is not null &&
            TimeOnly.TryParseExact(
                value,
                AcceptedFormats,
                CultureInfo.InvariantCulture,
                DateTimeStyles.None,
                out var time)
            ? time
            : throw new JsonException(
                $"El valor de hora debe usar el formato {MinuteFormat} o {SecondFormat}.");
    }

    public override void Write(Utf8JsonWriter writer, TimeOnly value, JsonSerializerOptions options)
    {
        writer.WriteStringValue(value.ToString(MinuteFormat, CultureInfo.InvariantCulture));
    }
}
