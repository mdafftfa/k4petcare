using InertiaCore;
using Microsoft.AspNetCore.Mvc;

namespace K4petcare.Controllers;

public class PagesController : Controller
{
    private static Task<Response> Page(string name)
    {
        return Task.FromResult(Inertia.Render(name));
    }

    [HttpGet("login")]
    public Task<Response> Login() => Page("Auth/Login");

    [HttpGet("register")]
    public Task<Response> Register() => Page("Auth/Register");

    [HttpGet("forgot-password")]
    public Task<Response> ForgotPassword() => Page("Auth/ForgotPassword");

    [HttpGet("client-portal/dashboard")]
    public Task<Response> Dashboard() => Page("ClientPortal/Dashboard");

    [HttpGet("client-portal/pets")]
    public Task<Response> Pets() => Page("ClientPortal/Pets/Index");

    [HttpGet("client-portal/pets/new")]
    public Task<Response> NewPet() => Page("ClientPortal/Pets/New");

    [HttpGet("client-portal/pets/mimi")]
    public Task<Response> MimiProfile() => Page("ClientPortal/Pets/Mimi");

    [HttpGet("client-portal/pets/{petId}/edit")]
    public Task<Response> EditPet(string petId)
    {
        return Task.FromResult(Inertia.Render("ClientPortal/Pets/Edit", new { petId }));
    }

    [HttpGet("client-portal/shop")]
    public Task<Response> Shop() => Page("ClientPortal/Shop/Index");

    [HttpGet("client-portal/shop/royal-canin-adult-cat")]
    public Task<Response> ProductDetail() => Page("ClientPortal/Shop/Product");

    [HttpGet("client-portal/checkout/address")]
    public Task<Response> CheckoutAddress() => Page("ClientPortal/Checkout/Address");

    [HttpGet("client-portal/checkout/payment")]
    public Task<Response> CheckoutPayment() => Page("ClientPortal/Checkout/Payment");

    [HttpGet("client-portal/checkout/status")]
    public Task<Response> CheckoutStatus() => Page("ClientPortal/Checkout/Status");

    [HttpGet("client-portal/orders")]
    public Task<Response> Orders() => Page("ClientPortal/Orders");

    [HttpGet("client-portal/settings")]
    public Task<Response> Settings() => Page("ClientPortal/Settings");

    [HttpGet("client-portal/reservations")]
    public Task<Response> Reservations() => Page("ClientPortal/Reservations/Index");

    [HttpGet("client-portal/reservations/new")]
    public Task<Response> NewReservation() => Page("ClientPortal/Reservations/New");

    [HttpGet("client-portal/reservations/new/pet")]
    public Task<Response> NewReservationPet() => Page("ClientPortal/Reservations/NewPet");

    [HttpGet("client-portal/reservations/new/schedule")]
    public Task<Response> NewReservationSchedule() => Page("ClientPortal/Reservations/NewSchedule");

    [HttpGet("client-portal/reservations/new/summary")]
    public Task<Response> NewReservationSummary() => Page("ClientPortal/Reservations/NewSummary");

    [HttpGet("client-portal/tracking")]
    public Task<Response> Tracking() => Page("ClientPortal/Tracking/Index");

    [HttpGet("client-portal/tracking/medical")]
    public Task<Response> TrackingMedical() => Page("ClientPortal/Tracking/Medical");

    [HttpGet("client-portal/tracking/boarding")]
    public Task<Response> TrackingBoarding() => Page("ClientPortal/Tracking/Boarding");

    [HttpGet("client-portal/tracking/completed")]
    public Task<Response> TrackingCompleted() => Page("ClientPortal/Tracking/Completed");
}
