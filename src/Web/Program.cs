using InertiaCore.Extensions;
using K4PetCare.Application;
using K4PetCare.Infrastructure;
using K4PetCare.Infrastructure.Persistence;
using K4PetCare.Infrastructure.Persistence.Seeders;
using K4PetCare.Web.Configuration;
using K4petcare.Middleware;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);
builder.Configuration.AddEnvFile(builder.Environment.ContentRootPath);

// Add services to the container.
builder.Services.AddControllersWithViews()
    .AddSessionStateTempDataProvider();
builder.Services.AddApplication();
builder.Services.AddInfrastructure(builder.Configuration);

builder.Services.AddSession(options =>
{
    options.Cookie.Name = "K4petcare.Session";
    options.Cookie.HttpOnly = true;
    options.Cookie.IsEssential = true;
    options.IdleTimeout = TimeSpan.FromMinutes(30);
});
builder.Services.AddMemoryCache();
builder.Services.AddInertia();
builder.Services.AddViteHelper();

// Configure CSRF/Antiforgery protection
builder.Services.AddAntiforgery(options => options.HeaderName = "X-XSRF-TOKEN");
// Match Next.js `compress: true`.
builder.Services.AddResponseCompression(options => options.EnableForHttps = true);

var app = builder.Build();

if (args.Any(a => a is "seed" or "--seed" or "--seed-admin"))
{
    using var scope = app.Services.CreateScope();
    var dbContext = scope.ServiceProvider.GetRequiredService<K4PetCareDbContext>();
    var configuration = scope.ServiceProvider.GetRequiredService<IConfiguration>();

    await dbContext.Database.MigrateAsync();
    await DatabaseSeeder.RunAllAsync(dbContext, configuration);
    return;
}

if (args.Any(a => a is "test-email" or "--test-email"))
{
    var markerIndex = Array.FindIndex(
        args,
        a => a is "test-email" or "--test-email");
    var recipient = markerIndex >= 0 && markerIndex + 1 < args.Length
        ? args[markerIndex + 1]
        : null;
    if (string.IsNullOrWhiteSpace(recipient))
    {
        Console.Error.WriteLine(
            "Gunakan: dotnet run --project src/Web -- test-email alamat@email.com");
        Environment.ExitCode = 1;
        return;
    }

    using var scope = app.Services.CreateScope();
    var sender = scope.ServiceProvider
        .GetRequiredService<K4PetCare.Application.Abstractions.Email.IEmailSender>();
    try
    {
        await sender.SendAsync(
            new K4PetCare.Application.Abstractions.Email.EmailMessage(
                recipient.Trim(),
                recipient.Trim(),
                "Tes Koneksi SMTP K4PetCare",
                "<p>Koneksi SMTP Brevo untuk K4PetCare berhasil.</p>",
                "Koneksi SMTP Brevo untuk K4PetCare berhasil."));
        Console.WriteLine($"Email tes berhasil dikirim ke {recipient.Trim()}.");
    }
    catch (Exception exception)
    {
        Console.Error.WriteLine($"Gagal mengirim email tes: {exception.Message}");
        Environment.ExitCode = 1;
    }

    return;
}

// Match the security headers configured in the Next.js `headers()` option.
app.Use(async (context, next) =>
{
    context.Response.Headers["X-Content-Type-Options"] = "nosniff";
    context.Response.Headers["X-Frame-Options"] = "DENY";
    context.Response.Headers["X-XSS-Protection"] = "1; mode=block";
    await next();
});

app.UseResponseCompression();

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
    app.UseHttpsRedirection();
}

app.UseStaticFiles();

app.UseSession();
app.UseRouting();

// Render a custom Inertia error page when an unhandled exception occurs.
var isDevelopment = app.Environment.IsDevelopment();
app.UseInertiaExceptionHandler(response =>
{
    response
        .StatusCode(500)
        .Render("Error/ServerError", new
        {
            message = isDevelopment
                ? response.Exception.Message
                : "An unexpected error occurred. Please try again later.",
            stackTrace = isDevelopment ? response.Exception.StackTrace : null,
        })
        .WithSharedData();
});

app.UseInertia();
app.UseMiddleware<ExceptionMiddleware>();
app.UseMiddleware<CsrfMiddleware>();
app.UseMiddleware<HandleInertiaRequests>();

app.MapControllerRoute(
    name: "default",
    pattern: "{controller=Home}/{action=Index}/{id?}");


app.Run();
