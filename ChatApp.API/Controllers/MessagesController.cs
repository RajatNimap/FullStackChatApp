using System.Security.Claims;
using ChatApp.API.DTOs;
using ChatApp.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ChatApp.API.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class MessagesController : ControllerBase
{
    private readonly IMessageService _messageService;

    private Guid CurrentUserId =>
        Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    public MessagesController(IMessageService messageService) => _messageService = messageService;

    /// <summary>Get paginated conversation messages</summary>
    [HttpGet("{otherUserId:guid}")]
    public async Task<IActionResult> GetMessages(
        Guid otherUserId,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        if (page < 1) page = 1;
        if (pageSize < 1 || pageSize > 50) pageSize = 20;

        var result = await _messageService.GetMessagesAsync(
            CurrentUserId, otherUserId, page, pageSize);

        return Ok(result);
    }

    /// <summary>Send a message via REST (alternative to SignalR)</summary>
    [HttpPost]
    public async Task<IActionResult> SendMessage([FromBody] SendMessageRequest request)
    {
        if (request.ReceiverId == Guid.Empty)
            return BadRequest(new { message = "ReceiverId is required." });

        if (string.IsNullOrWhiteSpace(request.MessageText) &&
            string.IsNullOrWhiteSpace(request.ImageUrl))
            return BadRequest(new { message = "Message text or image is required." });

        var message = await _messageService.SendMessageAsync(CurrentUserId, request);
        return Ok(message);
    }
}
