using InertiaCore.Extensions;
using K4PetCare.Application;
using K4PetCare.Infrastructure;
using K4PetCare.Web.Configuration;
using K4petcare.Middleware;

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
builder.Services.AddInertia();
builder.Services.AddViteHelper();

// Configure CSRF/Antiforgery protection
builder.Services.AddAntiforgery(options => options.HeaderName = "X-XSRF-TOKEN");
// Match Next.js `compress: true`.
builder.Services.AddResponseCompression(options => options.EnableForHttps = true);

var app = builder.Build();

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
