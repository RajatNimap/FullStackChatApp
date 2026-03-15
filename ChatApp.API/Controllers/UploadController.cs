using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ChatApp.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class UploadController : ControllerBase
{
    private readonly IConfiguration _config;
    private readonly ILogger<UploadController> _logger;

    public UploadController(IConfiguration config, ILogger<UploadController> logger)
    {
        _config = config;
        _logger = logger;
    }

    /// <summary>Upload an image file</summary>
    [HttpPost("image")]
    [RequestSizeLimit(10 * 1024 * 1024)] // 10MB
    public async Task<IActionResult> UploadImage(IFormFile file)
    {
        if (file == null || file.Length == 0)
            return BadRequest(new { message = "No file provided." });

        var allowedTypes = new[] { "image/jpeg", "image/png", "image/gif", "image/webp" };
        if (!allowedTypes.Contains(file.ContentType.ToLower()))
            return BadRequest(new { message = "Only image files are allowed." });

        try
        {
            var uploadPath = _config["Storage:UploadPath"] ?? "wwwroot/uploads";
            Directory.CreateDirectory(uploadPath);

            var ext = Path.GetExtension(file.FileName).ToLower();
            var fileName = $"{Guid.NewGuid()}{ext}";
            var filePath = Path.Combine(uploadPath, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
                await file.CopyToAsync(stream);

            var baseUrl = _config["Storage:BaseUrl"] ?? $"{Request.Scheme}://{Request.Host}";
            var imageUrl = $"{baseUrl}/uploads/{fileName}";

            return Ok(new { url = imageUrl });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Image upload failed");
            return StatusCode(500, new { message = "Upload failed." });
        }
    }

    /// <summary>Upload profile picture</summary>
    [HttpPost("profile-picture")]
    [RequestSizeLimit(5 * 1024 * 1024)] // 5MB
    public async Task<IActionResult> UploadProfilePicture(IFormFile file)
    {
        if (file == null || file.Length == 0)
            return BadRequest(new { message = "No file provided." });

        var allowedTypes = new[] { "image/jpeg", "image/png", "image/webp" };
        if (!allowedTypes.Contains(file.ContentType.ToLower()))
            return BadRequest(new { message = "Only JPEG, PNG, and WebP are allowed." });

        try
        {
            var uploadPath = _config["Storage:UploadPath"] ?? "wwwroot/uploads";
            var profilesPath = Path.Combine(uploadPath, "profiles");
            Directory.CreateDirectory(profilesPath);

            var ext = Path.GetExtension(file.FileName).ToLower();
            var fileName = $"{Guid.NewGuid()}{ext}";
            var filePath = Path.Combine(profilesPath, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
                await file.CopyToAsync(stream);

            var baseUrl = _config["Storage:BaseUrl"] ?? $"{Request.Scheme}://{Request.Host}";
            var imageUrl = $"{baseUrl}/uploads/profiles/{fileName}";

            return Ok(new { url = imageUrl });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Profile picture upload failed");
            return StatusCode(500, new { message = "Upload failed." });
        }
    }
}
