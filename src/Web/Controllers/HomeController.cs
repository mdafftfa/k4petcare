using InertiaCore;
using Microsoft.AspNetCore.Mvc;

namespace K4petcare.Controllers;


[Route("/")]
public class HomeController : Controller
{
    public Task<Response> Index()
    {
        return Task.FromResult(Inertia.Render("Home"));
    }
}
