using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using PrintAgent;

var builder = WebApplication.CreateBuilder(args);

builder.Host.UseWindowsService();

var initialSettings = builder.Configuration.GetSection("Printer").Get<PrinterSettings>() ?? new PrinterSettings();
builder.Services.AddSingleton(new PrinterConfigStore(initialSettings));
builder.Services.AddSingleton<PrinterService>();

builder.Services.AddCors(options =>
{
    options.AddPolicy("LocalKasir", policy =>
        policy.AllowAnyOrigin()
            .AllowAnyHeader()
            .AllowAnyMethod());
});

builder.WebHost.UseUrls(initialSettings.ListenUrl);

var app = builder.Build();

app.UseCors("LocalKasir");

app.MapGet("/health", () => Results.Ok(new { status = "ok", service = "K4Petcare PrintAgent" }));

app.MapGet("/printers", async (
    bool? scanLan,
    int? port,
    PrinterService service,
    CancellationToken ct) =>
{
    var result = await service.DiscoverAsync(scanLan ?? false, port ?? 9100, ct);
    return Results.Ok(result);
});

app.MapGet("/discover", async (
    bool? scanLan,
    int? port,
    PrinterService service,
    CancellationToken ct) =>
{
    var result = await service.DiscoverAsync(scanLan ?? false, port ?? 9100, ct);
    return Results.Ok(result);
});

app.MapGet("/config", (PrinterConfigStore store) => Results.Ok(store.GetCurrent()));

app.MapPost("/config", (PrinterSettings updated, PrinterConfigStore store) =>
{
    var saved = store.Update(updated);
    return Results.Ok(saved);
});

app.MapPost("/print", async (
    PrintReceiptRequest request,
    PrinterConfigStore store,
    PrinterService service,
    ILogger<Program> logger,
    CancellationToken ct) =>
{
    try
    {
        var activeSettings = store.GetCurrent();
        await service.PrintReceiptAsync(request, activeSettings, ct);
        return Results.Ok(new { ok = true, message = "Struk berhasil dikirim ke printer." });
    }
    catch (Exception ex)
    {
        logger.LogError(ex, "Gagal mencetak struk.");
        return Results.Problem(title: "Gagal mencetak struk", detail: ex.Message, statusCode: StatusCodes.Status502BadGateway);
    }
});

app.Run();