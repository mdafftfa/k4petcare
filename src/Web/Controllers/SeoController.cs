using Microsoft.AspNetCore.Mvc;

namespace K4petcare.Controllers;

public class SeoController : Controller
{
    [HttpGet("robots.txt")]
    public ContentResult Robots()
    {
        const string content =
            "User-agent: *\n" +
            "Allow: /\n" +
            "Disallow: /api/\n" +
            "Disallow: /admin/\n" +
            "Disallow: /private/\n" +
            "\n" +
            "User-agent: Googlebot\n" +
            "Allow: /\n" +
            "Disallow: /api/\n" +
            "Disallow: /admin/\n" +
            "\n" +
            "Sitemap: https://k4petcare.vercel.app/sitemap.xml\n";

        return Content(content, "text/plain");
    }

    [HttpGet("sitemap.xml")]
    public ContentResult Sitemap()
    {
        var lastModified = DateTime.UtcNow.ToString("yyyy-MM-dd");

        var content =
            "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n" +
            "<urlset xmlns=\"http://www.sitemaps.org/schemas/sitemap/0.9\">\n" +
            $"  <url>\n    <loc>https://k4petcare.vercel.app</loc>\n    <lastmod>{lastModified}</lastmod>\n    <changefreq>daily</changefreq>\n    <priority>1</priority>\n  </url>\n" +
            $"  <url>\n    <loc>https://k4petcare.vercel.app/login</loc>\n    <lastmod>{lastModified}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.5</priority>\n  </url>\n" +
            $"  <url>\n    <loc>https://k4petcare.vercel.app/register</loc>\n    <lastmod>{lastModified}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.5</priority>\n  </url>\n" +
            "</urlset>\n";

        return Content(content, "application/xml");
    }
}
