using System.Security.Cryptography;
using System.Text.RegularExpressions;
using InertiaCore;
using K4PetCare.Application.Abstractions.Email;
using K4PetCare.Application.Abstractions.Persistence;
using K4PetCare.Infrastructure.Security;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Caching.Memory;

namespace K4petcare.Controllers;

public sealed class PasswordResetController : Controller
{
    private const int CodeLifetimeMinutes = 10;
    private static readonly Regex EmailPattern = new(
        @"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$",
        RegexOptions.Compiled | RegexOptions.CultureInvariant);

    private readonly IPelangganRepository _pelangganRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IEmailSender _emailSender;
    private readonly IMemoryCache _cache;
    private readonly ILogger<PasswordResetController> _logger;

    public PasswordResetController(
        IPelangganRepository pelangganRepository,
        IUnitOfWork unitOfWork,
        IEmailSender emailSender,
        IMemoryCache cache,
        ILogger<PasswordResetController> logger)
    {
        _pelangganRepository = pelangganRepository;
        _unitOfWork = unitOfWork;
        _emailSender = emailSender;
        _cache = cache;
        _logger = logger;
    }

    [HttpPost("forgot-password/request-code")]
    public async Task<IActionResult> RequestCode(
        [FromForm] string? email,
        CancellationToken cancellationToken)
    {
        var normalizedEmail = email?.Trim().ToLowerInvariant() ?? string.Empty;
        if (!EmailPattern.IsMatch(normalizedEmail))
        {
            ModelState.AddModelError("email", "Format email belum valid.");
            return RenderPage();
        }

        var pelanggan = await _pelangganRepository.GetByEmailAsync(
            normalizedEmail,
            cancellationToken);

        if (pelanggan is null)
        {
            TempData["flash.success"] =
                "Jika email terdaftar, kode verifikasi telah dikirim. Periksa inbox atau folder spam.";
            return Inertia.Back("/forgot-password");
        }

        var code = RandomNumberGenerator.GetInt32(0, 1_000_000).ToString("D6");
        var cacheKey = BuildCacheKey(normalizedEmail);
        _cache.Set(
            cacheKey,
            code,
            TimeSpan.FromMinutes(CodeLifetimeMinutes));

        try
        {
            await _emailSender.SendAsync(
                new EmailMessage(
                    pelanggan.Email,
                    pelanggan.NamaPelanggan,
                    "Kode Verifikasi Reset Password K4PetCare",
                    $"""
                     <p>Halo {System.Net.WebUtility.HtmlEncode(pelanggan.NamaPelanggan)},</p>
                     <p>Kode verifikasi untuk mengatur ulang password akun K4PetCare Anda adalah:</p>
                     <p style="font-size:24px;font-weight:700;letter-spacing:4px">{code}</p>
                     <p>Kode ini berlaku selama {CodeLifetimeMinutes} menit. Jika Anda tidak meminta reset password, abaikan email ini.</p>
                     <p>K4PetCare</p>
                     """,
                    $"Kode verifikasi reset password K4PetCare Anda: {code}. " +
                    $"Kode berlaku {CodeLifetimeMinutes} menit."),
                cancellationToken);
        }
        catch (EmailNotConfiguredException exception)
        {
            _cache.Remove(cacheKey);
            _logger.LogWarning(exception, "Reset password ditolak karena SMTP belum dikonfigurasi.");
            ModelState.AddModelError(
                "email",
                "Pengiriman email belum dikonfigurasi. Lengkapi SMTP_* di .env lalu restart backend.");
            return RenderPage();
        }
        catch (Exception exception)
        {
            _cache.Remove(cacheKey);
            _logger.LogError(exception, "Gagal mengirim email reset password ke {Email}.", pelanggan.Email);
            ModelState.AddModelError(
                "email",
                "Gagal mengirim email verifikasi. Coba lagi beberapa saat.");
            return RenderPage();
        }

        TempData["flash.success"] =
            "Kode verifikasi telah dikirim ke email terdaftar. Kode berlaku 10 menit.";
        return Inertia.Back("/forgot-password");
    }

    [HttpPost("forgot-password/reset")]
    public async Task<IActionResult> Reset(
        [FromForm] string? email,
        [FromForm] string? code,
        [FromForm] string? password,
        [FromForm] string? confirmPassword,
        CancellationToken cancellationToken)
    {
        var normalizedEmail = email?.Trim().ToLowerInvariant() ?? string.Empty;
        var normalizedCode = code?.Trim() ?? string.Empty;

        if (!EmailPattern.IsMatch(normalizedEmail))
        {
            ModelState.AddModelError("email", "Format email belum valid.");
        }

        if (normalizedCode.Length != 6 || !normalizedCode.All(char.IsDigit))
        {
            ModelState.AddModelError("code", "Kode verifikasi harus 6 digit angka.");
        }

        if (string.IsNullOrEmpty(password) || password.Length < 8)
        {
            ModelState.AddModelError("password", "Password baru minimal 8 karakter.");
        }

        if (password != confirmPassword)
        {
            ModelState.AddModelError(
                "confirmPassword",
                "Konfirmasi password belum cocok.");
        }

        if (!ModelState.IsValid)
        {
            return RenderPage();
        }

        var cacheKey = BuildCacheKey(normalizedEmail);
        if (!_cache.TryGetValue<string>(cacheKey, out var expectedCode) ||
            expectedCode != normalizedCode)
        {
            ModelState.AddModelError(
                "code",
                "Kode verifikasi tidak valid atau sudah kedaluwarsa.");
            return RenderPage();
        }

        var pelanggan = await _pelangganRepository.GetByEmailAsync(
            normalizedEmail,
            cancellationToken);
        if (pelanggan is null)
        {
            ModelState.AddModelError("email", "Email tidak terdaftar.");
            return RenderPage();
        }

        pelanggan.Password = PasswordHasher.Hash(password!);
        _pelangganRepository.Update(pelanggan);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        _cache.Remove(cacheKey);

        TempData["flash.success"] =
            "Password berhasil diubah. Silakan masuk dengan password baru.";
        return Inertia.Location("/login");
    }

    private IActionResult RenderPage()
    {
        return Inertia.Render("Auth/ForgotPassword");
    }

    private static string BuildCacheKey(string email)
    {
        return $"k4petcare:password-reset:{email}";
    }
}
