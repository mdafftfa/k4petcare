using System.Text.Json;

namespace K4PetCare.Web.Services;

public static class GroomingPhotoStore
{
    private const string SessionKey = "k4petcare.grooming.photos";

    public static IReadOnlyDictionary<string, string> Get(HttpContext context, string sessionId)
    {
        var all = GetAll(context);
        return all.TryGetValue(sessionId, out var photos)
            ? photos
            : new Dictionary<string, string>();
    }

    public static Dictionary<string, Dictionary<string, string>> GetAll(HttpContext context)
    {
        var raw = context.Session.GetString(SessionKey);
        if (string.IsNullOrWhiteSpace(raw))
        {
            return new Dictionary<string, Dictionary<string, string>>();
        }

        try
        {
            return JsonSerializer.Deserialize<
                       Dictionary<string, Dictionary<string, string>>>(raw)
                   ?? new Dictionary<string, Dictionary<string, string>>();
        }
        catch (JsonException)
        {
            return new Dictionary<string, Dictionary<string, string>>();
        }
    }

    public static void Save(
        HttpContext context,
        string sessionId,
        string stage,
        string publicUrl)
    {
        var all = GetAll(context);
        if (!all.TryGetValue(sessionId, out var photos))
        {
            photos = new Dictionary<string, string>();
            all[sessionId] = photos;
        }

        photos[stage] = publicUrl;
        context.Session.SetString(SessionKey, JsonSerializer.Serialize(all));
    }
}
