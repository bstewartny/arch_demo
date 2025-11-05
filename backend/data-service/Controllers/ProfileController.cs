using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using DataService.Data;
using DataService.Models;
using System.Security.Claims;

namespace DataService.Controllers;

[ApiController]
[Route("[controller]")]
[Authorize]
public class ProfileController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly ILogger<ProfileController> _logger;

    public ProfileController(ApplicationDbContext context, ILogger<ProfileController> logger)
    {
        _context = context;
        _logger = logger;
    }

    private Guid GetClientIdFromToken()
    {
        // Extract client_id from JWT token
        var subClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                      ?? User.FindFirst("sub")?.Value;

        if (string.IsNullOrEmpty(subClaim) || !Guid.TryParse(subClaim, out var clientId))
        {
            throw new UnauthorizedAccessException("Invalid or missing client ID in token");
        }

        return clientId;
    }

    [HttpGet]
    public async Task<ActionResult<UserProfile>> GetProfile()
    {
        try
        {
            _logger.LogInformation("=== GET /profile endpoint called in data-service ===");
            _logger.LogInformation("Claims in token: {Claims}", string.Join(", ", User.Claims.Select(c => $"{c.Type}={c.Value}")));

            var clientId = GetClientIdFromToken();
            _logger.LogInformation("Getting profile for client: {ClientId}", clientId);

            var profile = await _context.UserProfiles
                .FirstOrDefaultAsync(p => p.ClientId == clientId);

            if (profile == null)
            {
                return NotFound(new { message = "Profile not found" });
            }

            return Ok(profile);
        }
        catch (UnauthorizedAccessException ex)
        {
            _logger.LogWarning("Unauthorized access: {Message}", ex.Message);
            return Unauthorized(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error getting profile");
            return StatusCode(500, new { message = "Internal server error" });
        }
    }

    [HttpPost]
    public async Task<ActionResult<UserProfile>> UpdateProfile([FromBody] UserProfile updatedProfile)
    {
        try
        {
            // First, validate the model
            if (!ModelState.IsValid)
            {
                // Return structured validation errors
                var errors = ModelState
                    .Where(x => x.Value?.Errors.Count > 0)
                    .ToDictionary(
                        kvp => kvp.Key.Replace("updatedProfile.", "").ToLower(),
                        kvp => kvp.Value?.Errors.Select(e => e.ErrorMessage).ToArray() ?? Array.Empty<string>()
                    );

                _logger.LogWarning("Validation failed for profile update: {Errors}",
                    string.Join(", ", errors.SelectMany(e => e.Value.Select(v => $"{e.Key}: {v}"))));

                return UnprocessableEntity(new
                {
                    message = "Validation failed",
                    errors = errors,
                    detail = errors.SelectMany(e => e.Value.Select(v => new
                    {
                        type = "value_error",
                        loc = new[] { "body", e.Key },
                        msg = v,
                        input = ModelState[e.Key]?.AttemptedValue
                    })).ToArray()
                });
            }

            var clientId = GetClientIdFromToken();
            _logger.LogInformation("Updating profile for client: {ClientId}", clientId);

            var profile = await _context.UserProfiles
                .FirstOrDefaultAsync(p => p.ClientId == clientId);

            if (profile == null)
            {
                return NotFound(new { message = "Profile not found" });
            }

            // Update fields
            profile.FullName = updatedProfile.FullName;
            profile.Email = updatedProfile.Email;
            profile.Phone = updatedProfile.Phone;
            profile.Notes = updatedProfile.Notes;
            profile.LastUpdated = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            _logger.LogInformation("Profile updated successfully for client: {ClientId}", clientId);
            return Ok(profile);
        }
        catch (UnauthorizedAccessException ex)
        {
            _logger.LogWarning("Unauthorized access: {Message}", ex.Message);
            return Unauthorized(new { message = ex.Message });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error updating profile");
            return StatusCode(500, new { message = "Internal server error" });
        }
    }
}
