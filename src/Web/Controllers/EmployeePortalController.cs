using InertiaCore;
using Microsoft.AspNetCore.Mvc;

namespace K4petcare.Controllers;

public class EmployeePortalController : Controller
{
    private const string Root = "EmployeePortal";

    private static Task<Response> Page(string path)
    {
        return Task.FromResult(Inertia.Render($"{Root}/{path}/page"));
    }

    [HttpGet("employee-portal/login")]
    public Task<Response> Login() => Page("login");

    [HttpGet("employee-portal/forgot-password")]
    public Task<Response> ForgotPassword() => Page("forgot-password");

    [HttpGet("employee-portal/profile")]
    public Task<Response> Profile() => Page("profile");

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
    public Task<Response> GroomerPhotos() => Page("groomer/photos");

    [HttpGet("employee-portal/groomer/live-status")]
    public IActionResult GroomerLiveStatus() => Redirect("/employee-portal/groomer/status");

    [HttpGet("employee-portal/groomer/status")]
    public Task<Response> GroomerStatus() => Page("groomer/status");

    [HttpGet("employee-portal/superadmin")]
    public Task<Response> SuperAdminDashboard() => Page("superadmin");

    [HttpGet("employee-portal/superadmin/categories")]
    public Task<Response> SuperAdminCategories() => Page("superadmin/categories");

    [HttpGet("employee-portal/superadmin/employees")]
    public Task<Response> Employees() => Page("superadmin/employees");

    [HttpGet("employee-portal/superadmin/employees/new")]
    public Task<Response> NewEmployee() => Page("superadmin/employees/new");

    [HttpGet("employee-portal/superadmin/employees/{id}/edit")]
    public Task<Response> EditEmployee(string id)
    {
        return Task.FromResult(
            Inertia.Render($"{Root}/superadmin/employees/[id]/edit/page", new { id }));
    }

    [HttpGet("employee-portal/superadmin/inventory")]
    public Task<Response> Inventory() => Page("superadmin/inventory");

    [HttpGet("employee-portal/superadmin/inventory/new")]
    public Task<Response> NewInventoryProduct() => Page("superadmin/inventory/new");

    [HttpGet("employee-portal/superadmin/inventory/{id}/edit")]
    public Task<Response> EditInventoryProduct(string id)
    {
        return Task.FromResult(
            Inertia.Render($"{Root}/superadmin/inventory/[id]/edit/page", new { id }));
    }

    [HttpGet("employee-portal/superadmin/master-data/grooming")]
    public IActionResult GroomingMasterData()
    {
        return Redirect("/employee-portal/superadmin/master-data/grooming/services");
    }

    [HttpGet("employee-portal/superadmin/master-data/grooming/services")]
    public Task<Response> GroomingServices() => Page("superadmin/master-data/grooming/services");

    [HttpGet("employee-portal/superadmin/master-data/grooming/addons")]
    public Task<Response> GroomingAddons() => Page("superadmin/master-data/grooming/addons");

    [HttpGet("employee-portal/superadmin/master-data/hotel")]
    public Task<Response> HotelMasterData() => Page("superadmin/master-data/hotel");

    [HttpGet("employee-portal/superadmin/master-data/medical")]
    public Task<Response> MedicalMasterData() => Page("superadmin/master-data/medical");

    [HttpGet("employee-portal/superadmin/quota")]
    public Task<Response> ServiceQuota() => Page("superadmin/quota");

    [HttpGet("employee-portal/superadmin/shifts")]
    public Task<Response> EmployeeShifts() => Page("superadmin/shifts");
}