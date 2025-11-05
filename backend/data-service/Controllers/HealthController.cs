using Microsoft.AspNetCore.Mvc;

namespace DataService.Controllers;

[ApiController]
[Route("[controller]")]
public class HealthController : ControllerBase
{
    [HttpGet]
    public IActionResult Get()
    {
        return Ok(new { status = "healthy", service = "data-service" });
    }
}
