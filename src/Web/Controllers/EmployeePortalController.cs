using InertiaCore;
using K4PetCare.Application.Abstractions.Persistence;
using K4PetCare.Application.Abstractions.Storage;
using K4PetCare.Infrastructure.Security;
using K4PetCare.Web.Services;
using Microsoft.AspNetCore.Mvc;
using System.Text.RegularExpressions;

namespace K4petcare.Controllers;

public class EmployeePortalController : Controller
{
    private const string Root = "EmployeePortal";
    private const long MaxAvatarSizeBytes = 5 * 1024 * 1024;
    private static readonly string[] GroomingSessionIds =
    {
        "GRM-3105",
        "GRM-3106",
        "GRM-3107",
        "GRM-3108",
    };
    private static readonly Regex EmailPattern = new(
        @"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$",
        RegexOptions.Compiled | RegexOptions.CultureInvariant);

    private readonly IFileStorage _fileStorage;
    private readonly IPegawaiRepository _pegawaiRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IConfiguration _configuration;
    private readonly ILogger<EmployeePortalController> _logger;

    public EmployeePortalController(
        IFileStorage fileStorage,
        IPegawaiRepository pegawaiRepository,
        IUnitOfWork unitOfWork,
        IConfiguration configuration,
        ILogger<EmployeePortalController> logger)
    {
        _fileStorage = fileStorage;
        _pegawaiRepository = pegawaiRepository;
        _unitOfWork = unitOfWork;
        _configuration = configuration;
        _logger = logger;
    }

    private static Task<Response> Page(string path)
    {
        return Task.FromResult(Inertia.Render($"{Root}/{path}/page"));
    }

    private Task<Response> RenderProfile()
    {
        var profile = EmployeeProfileStore.GetOrDefault(HttpContext, "admin");
        return Task.FromResult(Inertia.Render(
            $"{Root}/profile/page",
            new
            {
                profile = new Dictionary<string, object?>
                {
                    ["role"] = profile.Role,
                    ["name"] = profile.Name,
                    ["email"] = profile.Email,
                    ["phone"] = profile.Phone,
                    ["employeeId"] = profile.EmployeeId,
                    ["jobTitle"] = profile.JobTitle,
                    ["avatarUrl"] = profile.AvatarUrl,
                },
            }));
    }

    private Task<Response> RenderGroomerPhotos()
    {
        return Task.FromResult(Inertia.Render(
            $"{Root}/groomer/photos/page",
            new
            {
                publishedPhotos = GroomingPhotoStore.GetAll(HttpContext),
            }));
    }

    [HttpGet("employee-portal/login")]
    public Task<Response> Login() => Page("login");

    [HttpGet("employee-portal/forgot-password")]
    public Task<Response> ForgotPassword() => Page("forgot-password");

    [HttpGet("employee-portal/profile")]
    public Task<Response> Profile() => RenderProfile();

    [HttpPost("employee-portal/profile")]
    public async Task<IActionResult> UpdateProfile(
        [FromForm] string? name,
        [FromForm] string? email,
        [FromForm] string? phone,
        IFormFile? avatar,
        CancellationToken cancellationToken)
    {
        var normalizedName = name?.Trim() ?? string.Empty;
        var normalizedEmail = email?.Trim() ?? string.Empty;
        var normalizedPhone = phone?.Trim() ?? string.Empty;

        if (normalizedName.Length < 2)
        {
            ModelState.AddModelError("name", "Nama lengkap minimal 2 karakter.");
        }
        else if (normalizedName.Length > 100)
        {
            ModelState.AddModelError("name", "Nama lengkap maksimal 100 karakter.");
        }

        if (!EmailPattern.IsMatch(normalizedEmail))
        {
            ModelState.AddModelError("email", "Format email belum valid.");
        }

        var phoneDigits = new string(normalizedPhone.Where(char.IsDigit).ToArray());
        if (phoneDigits.Length < 9 || phoneDigits.Length > 15)
        {
            ModelState.AddModelError("phone", "Masukkan nomor WhatsApp yang valid.");
        }

        string? avatarUrl = null;
        if (avatar is not null && avatar.Length > 0)
        {
            if (avatar.Length > MaxAvatarSizeBytes)
            {
                ModelState.AddModelError("avatar", "Ukuran foto maksimal 5 MB.");
            }
            else if (!UploadPolicy.TryGetImageExtension(avatar.ContentType, out _))
            {
                ModelState.AddModelError("avatar", "Format foto harus JPG, PNG, atau WebP.");
            }
            else
            {
                try
                {
                    await using var stream = avatar.OpenReadStream();
                    var stored = await _fileStorage.UploadAsync(
                        new FileUploadRequest(
                            "employee-avatars",
                            avatar.FileName,
                            avatar.ContentType),
                        stream,
                        cancellationToken);
                    avatarUrl = stored.PublicUrl;
                }
                catch (FileStorageNotConfiguredException exception)
                {
                    ModelState.AddModelError("avatar", exception.Message);
                }
                catch (Exception exception)
                    when (!cancellationToken.IsCancellationRequested)
                {
                    _logger.LogError(
                        exception,
                        "Gagal mengunggah avatar pegawai ke penyimpanan.");
                    ModelState.AddModelError(
                        "avatar",
                        "Gagal mengunggah foto profil ke penyimpanan. Coba lagi beberapa saat.");
                }
            }
        }

        if (!ModelState.IsValid)
        {
            return await RenderProfile();
        }

        var current = EmployeeProfileStore.GetOrDefault(HttpContext, "admin");
        var updated = current with
        {
            Name = normalizedName,
            Email = normalizedEmail,
            Phone = normalizedPhone,
            AvatarUrl = avatarUrl ?? current.AvatarUrl,
        };
        EmployeeProfileStore.Save(HttpContext, updated);
        TempData["flash.success"] = "Profil pegawai berhasil disimpan.";
        return Inertia.Back("/employee-portal/profile");
    }

    [HttpPost("employee-portal/profile/password")]
    public async Task<IActionResult> UpdatePassword(
        [FromForm] string? currentPassword,
        [FromForm] string? newPassword,
        [FromForm] string? confirmPassword,
        CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(currentPassword))
        {
            ModelState.AddModelError("currentPassword", "Password saat ini wajib diisi.");
        }

        if (string.IsNullOrEmpty(newPassword) || newPassword.Length < 8)
        {
            ModelState.AddModelError("newPassword", "Password baru minimal 8 karakter.");
        }
        else if (newPassword == currentPassword)
        {
            ModelState.AddModelError(
                "newPassword",
                "Password baru harus berbeda dari password saat ini.");
        }

        if (newPassword != confirmPassword)
        {
            ModelState.AddModelError(
                "confirmPassword",
                "Konfirmasi password baru belum cocok.");
        }

        if (!ModelState.IsValid)
        {
            return await RenderProfile();
        }

        var adminUsername = string.IsNullOrWhiteSpace(_configuration["ADMIN_USERNAME"])
            ? "admin"
            : _configuration["ADMIN_USERNAME"]!.Trim();
        var pegawai = await _pegawaiRepository.GetByUsernameAsync(
            adminUsername,
            cancellationToken);
        if (pegawai is null)
        {
            ModelState.AddModelError(
                "currentPassword",
                $"Akun admin '{adminUsername}' belum tersedia. Jalankan seeder terlebih dahulu.");
            return await RenderProfile();
        }

        if (!PasswordHasher.Verify(currentPassword!, pegawai.Password))
        {
            ModelState.AddModelError("currentPassword", "Password saat ini salah.");
            return await RenderProfile();
        }

        pegawai.Password = PasswordHasher.Hash(newPassword!);
        _pegawaiRepository.Update(pegawai);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        TempData["flash.success"] = "Password berhasil diperbarui.";
        return Inertia.Back("/employee-portal/profile");
    }

    [HttpGet("employee-portal/cashier/payments")]
    public Task<Response> CashierPayments() => Page("cashier/payments");

    [HttpGet("employee-portal/cashier/pos")]
    public Task<Response> CashierPos() => Page("cashier/pos");

    [HttpGet("employee-portal/cashier/reports")]
    public Task<Response> CashierReports() => Page("cashier/reports");

    [HttpGet("employee-portal/cashier/transactions")]
    public Task<Response> CashierTransactions() => Page("cashier/transactions");

    [HttpGet("employee-portal/doctor")]
    public IActionResult DoctorIndex() => Redirect("/employee-portal/doctor/queue");

    [HttpGet("employee-portal/doctor/queue")]
    public Task<Response> DoctorQueue() => Page("doctor/queue");

    [HttpGet("employee-portal/doctor/rekam-medis")]
    public Task<Response> DoctorMedicalRecords() => Page("doctor/rekam-medis");

    [HttpGet("employee-portal/doctor/manajemen-resep")]
    public Task<Response> DoctorPrescriptionManagement() => Page("doctor/manajemen-resep");

    [HttpGet("employee-portal/doctor/prescriptions")]
    public Task<Response> DoctorPrescriptions() => Page("doctor/prescriptions");

    [HttpGet("employee-portal/groomer")]
    public IActionResult GroomerIndex() => Redirect("/employee-portal/groomer/queue");

    [HttpGet("employee-portal/groomer/queue")]
    public Task<Response> GroomerQueue() => Page("groomer/queue");

    [HttpGet("employee-portal/groomer/photos")]
    public Task<Response> GroomerPhotos() => RenderGroomerPhotos();

    [HttpPost("employee-portal/groomer/photos")]
    public async Task<IActionResult> UploadGroomerPhoto(
        [FromForm] string? sessionId,
        [FromForm] string? stage,
        IFormFile? photo,
        CancellationToken cancellationToken)
    {
        var normalizedSessionId = sessionId?.Trim().ToUpperInvariant() ?? string.Empty;
        if (!GroomingSessionIds.Contains(normalizedSessionId, StringComparer.Ordinal))
        {
            ModelState.AddModelError("sessionId", "Sesi grooming tidak ditemukan.");
        }

        var normalizedStage = stage?.Trim().ToLowerInvariant() ?? string.Empty;
        if (normalizedStage is not ("before" or "after"))
        {
            ModelState.AddModelError("stage", "Tahap foto tidak valid.");
        }

        if (photo is null || photo.Length == 0)
        {
            ModelState.AddModelError("photo", "Pilih foto terlebih dahulu.");
        }
        else if (photo.Length > UploadPolicy.MaxImageSizeBytes)
        {
            ModelState.AddModelError("photo", "Ukuran foto maksimal 10 MB.");
        }
        else if (!UploadPolicy.TryGetImageExtension(photo.ContentType, out _))
        {
            ModelState.AddModelError("photo", "Format foto harus JPG, PNG, atau WebP.");
        }

        if (!ModelState.IsValid)
        {
            return await RenderGroomerPhotos();
        }

        try
        {
            await using var stream = photo!.OpenReadStream();
            var stored = await _fileStorage.UploadAsync(
                new FileUploadRequest("grooming", photo.FileName, photo.ContentType),
                stream,
                cancellationToken);
            GroomingPhotoStore.Save(
                HttpContext,
                normalizedSessionId,
                normalizedStage,
                stored.PublicUrl);
        }
        catch (FileStorageNotConfiguredException exception)
        {
            ModelState.AddModelError("photo", exception.Message);
            return await RenderGroomerPhotos();
        }
        catch (Exception exception)
            when (!cancellationToken.IsCancellationRequested)
        {
            _logger.LogError(
                exception,
                "Gagal mengunggah foto grooming untuk sesi {SessionId}.",
                normalizedSessionId);
            ModelState.AddModelError(
                "photo",
                "Gagal mengunggah foto ke penyimpanan. Coba lagi beberapa saat.");
            return await RenderGroomerPhotos();
        }

        var stageLabel = normalizedStage == "before" ? "sebelum" : "sesudah";
        TempData["flash.success"] =
            $"Foto {stageLabel} berhasil diunggah dan diterbitkan ke timeline pelanggan.";
        return Inertia.Back("/employee-portal/groomer/photos");
    }

    [HttpGet("employee-portal/groomer/live-status")]
    public IActionResult GroomerLiveStatus() => Redirect("/employee-portal/groomer/status");

    [HttpGet("employee-portal/groomer/status")]
    public Task<Response> GroomerStatus() => Page("groomer/status");

    [HttpGet("employee-portal/admin")]
    public Task<Response> AdminDashboard() => Page("admin");

    [HttpGet("employee-portal/admin/categories")]
    public Task<Response> AdminCategories() => Page("admin/categories");

    [HttpGet("employee-portal/admin/employees")]
    public Task<Response> Employees() => Page("admin/employees");

    [HttpGet("employee-portal/admin/employees/new")]
    public Task<Response> NewEmployee() => Page("admin/employees/new");

    [HttpGet("employee-portal/admin/employees/{id}/edit")]
    public Task<Response> EditEmployee(string id)
    {
        return Task.FromResult(
            Inertia.Render($"{Root}/admin/employees/[id]/edit/page", new { id }));
    }

    [HttpGet("employee-portal/admin/inventory")]
    public Task<Response> Inventory() => Page("admin/inventory");

    [HttpGet("employee-portal/admin/inventory/new")]
    public Task<Response> NewInventoryProduct() => Page("admin/inventory/new");

    [HttpGet("employee-portal/admin/inventory/{id}/edit")]
    public Task<Response> EditInventoryProduct(string id)
    {
        return Task.FromResult(
            Inertia.Render($"{Root}/admin/inventory/[id]/edit/page", new { id }));
    }

    [HttpGet("employee-portal/admin/master-data/grooming")]
    public IActionResult GroomingMasterData()
    {
        return Redirect("/employee-portal/admin/master-data/grooming/services");
    }

    [HttpGet("employee-portal/admin/master-data/grooming/services")]
    public Task<Response> GroomingServices() => Page("admin/master-data/grooming/services");

    [HttpGet("employee-portal/admin/master-data/grooming/addons")]
    public Task<Response> GroomingAddons() => Page("admin/master-data/grooming/addons");

    [HttpGet("employee-portal/admin/master-data/hotel")]
    public Task<Response> HotelMasterData() => Page("admin/master-data/hotel");

    [HttpGet("employee-portal/admin/master-data/medical")]
    public Task<Response> MedicalMasterData() => Page("admin/master-data/medical");

    [HttpGet("employee-portal/admin/quota")]
    public Task<Response> ServiceQuota() => Page("admin/quota");

    [HttpGet("employee-portal/admin/shifts")]
    public Task<Response> EmployeeShifts() => Page("admin/shifts");
}