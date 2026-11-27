using System.Text.Json;
using System.Text.Json.Serialization;

namespace PsyLink.Application.Features.Schedules.DTOs;

public sealed class WeekDayJsonConverter : JsonConverter<WeekDay>
{
    public override WeekDay Read(
        ref Utf8JsonReader reader,
        Type typeToConvert,
        JsonSerializerOptions options)
    {
        if (reader.TokenType == JsonTokenType.Number &&
            reader.TryGetInt32(out var numericDay) &&
            Enum.IsDefined(typeof(WeekDay), numericDay))
        {
            return (WeekDay)numericDay;
        }

        if (reader.TokenType == JsonTokenType.String &&
            Enum.TryParse<WeekDay>(reader.GetString(), ignoreCase: true, out var day) &&
            Enum.IsDefined(typeof(WeekDay), day))
        {
            return day;
        }

        throw new JsonException("El día debe ser un nombre o un valor numérico válido.");
    }

    public override void Write(
        Utf8JsonWriter writer,
        WeekDay value,
        JsonSerializerOptions options)
    {
        if (!Enum.IsDefined(typeof(WeekDay), value))
        {
            throw new JsonException("El día de la semana no es válido.");
        }

        writer.WriteStringValue(value.ToString());
    }
}
