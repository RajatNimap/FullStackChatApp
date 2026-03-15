using System.Security.Claims;
using ChatApp.API.DTOs;
using ChatApp.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ChatApp.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class UsersController : ControllerBase
{
    private readonly IUserService _userService;

    private Guid CurrentUserId =>
        Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    public UsersController(IUserService userService) => _userService = userService;

    /// <summary>Get all users with last message preview</summary>
    [HttpGet]
    public async Task<IActionResult> GetUsers()
    {
        var users = await _userService.GetUsersWithLastMessageAsync(CurrentUserId);
        return Ok(users);
    }

    /// <summary>Get current user profile</summary>
    [HttpGet("me")]
    public async Task<IActionResult> GetProfile()
    {
        var user = await _userService.GetUserByIdAsync(CurrentUserId);
        if (user == null) return NotFound();
        return Ok(user);
    }

    /// <summary>Get a user by ID</summary>
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetUser(Guid id)
    {
        var user = await _userService.GetUserByIdAsync(id);
        if (user == null) return NotFound();
        return Ok(user);
    }

    /// <summary>Update profile</summary>
    [HttpPut("me")]
    public async Task<IActionResult> UpdateProfile([FromBody] UpdateProfileRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Name))
            return BadRequest(new { message = "Name is required." });

        await _userService.UpdateProfileAsync(CurrentUserId, request);
        return Ok(new { message = "Profile updated." });
    }
}
