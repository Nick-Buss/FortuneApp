using System.Text.Json.Serialization;

namespace FortuneCookieTracker.Models;

public sealed class PredictionItem
{
    public Guid Id { get; set; } = Guid.NewGuid();

    public string Text { get; set; } = string.Empty;

    public DateTime TargetCheckInDate { get; set; }

    public bool? IsTrue { get; set; }

    public bool HasBeenNotified { get; set; }
}

[JsonSerializable(typeof(PredictionItem[]))]
internal partial class PredictionItemJsonContext : JsonSerializerContext
{
}
