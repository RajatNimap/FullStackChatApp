using System.Collections.Concurrent;
using System.Security.Claims;
using ChatApp.API.Data.Entities;
using ChatApp.API.DTOs;
using ChatApp.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace ChatApp.API.SignalR;

[Authorize]
public class ChatHub : Hub
{
    // Maps userId -> list of connectionIds (user can have multiple connections)
    private static readonly ConcurrentDictionary<Guid, HashSet<string>> _userConnections = new();

    private readonly IMessageService _messageService;
    private readonly IUserService _userService;

    public ChatHub(
        IMessageService messageService,
        IUserService userService)
    {
        _messageService = messageService;
        _userService = userService;
    }

    private Guid CurrentUserId =>
        Guid.Parse(Context.User!.FindFirstValue(ClaimTypes.NameIdentifier)!);

    public override async Task OnConnectedAsync()
    {
        var userId = CurrentUserId;

        _userConnections.AddOrUpdate(userId,
            _ => new HashSet<string> { Context.ConnectionId },
            (_, set) => { lock (set) { set.Add(Context.ConnectionId); } return set; });

        await _userService.UpdateUserStatusAsync(userId, true);

        // Deliver any undelivered messages
        var undelivered = await _messageService.GetUndeliveredMessagesAsync(userId);
        foreach (var msg in undelivered)
        {
            await Clients.Caller.SendAsync("ReceiveMessage", msg);

            // Notify sender that message was delivered
            await NotifySenderAsync(msg.SenderId, "MessageDelivered",
                new MessageStatusUpdateDto(msg.Id, "Delivered"));
        }

        // Broadcast online status to all
        await Clients.All.SendAsync("UserStatusChanged",
            new UserStatusDto(userId, true, DateTime.UtcNow));

        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        var userId = CurrentUserId;

        if (_userConnections.TryGetValue(userId, out var connections))
        {
            lock (connections)
            {
                connections.Remove(Context.ConnectionId);
                if (connections.Count == 0)
                    _userConnections.TryRemove(userId, out _);
            }
        }

        // Only mark offline if no other connections
        if (!_userConnections.ContainsKey(userId))
        {
            await _userService.UpdateUserStatusAsync(userId, false);
            var lastSeen = DateTime.UtcNow;

            await Clients.All.SendAsync("UserStatusChanged",
                new UserStatusDto(userId, false, lastSeen));
        }

        await base.OnDisconnectedAsync(exception);
    }

    public async Task SendMessage(SendMessageRequest request)
    {
        var senderId = CurrentUserId;
        var message = await _messageService.SendMessageAsync(senderId, request);

        // Echo to sender
        await Clients.Caller.SendAsync("ReceiveMessage", message);

        // Check if receiver is online
        if (_userConnections.TryGetValue(request.ReceiverId, out var receiverConnections))
        {
            // Deliver to all receiver connections
            foreach (var connId in receiverConnections.ToList())
                await Clients.Client(connId).SendAsync("ReceiveMessage", message);

            // Mark as delivered
            await _messageService.UpdateMessageStatusAsync(
                message.Id, request.ReceiverId, MessageStatus.Delivered);

            // Notify sender of delivery
            await Clients.Caller.SendAsync("MessageDelivered",
                new MessageStatusUpdateDto(message.Id, "Delivered"));
        }
    }

    public async Task MarkMessageRead(Guid messageId)
    {
        var userId = CurrentUserId;
        var updated = await _messageService.UpdateMessageStatusAsync(
            messageId, userId, MessageStatus.Read);

        if (updated)
        {
            // We need the senderId; fetch from DB or pass it
            // For simplicity, broadcast to all - sender will filter
            await Clients.All.SendAsync("MessageRead",
                new MessageStatusUpdateDto(messageId, "Read"));
        }
    }

    public async Task SendTyping(Guid receiverId, bool isTyping)
    {
        var senderId = CurrentUserId;

        if (_userConnections.TryGetValue(receiverId, out var connections))
        {
            foreach (var connId in connections.ToList())
            {
                await Clients.Client(connId).SendAsync("TypingIndicator",
                    new TypingEventDto(senderId, receiverId, isTyping));
            }
        }
    }

    // Helper: send event to all connections of a user
    private async Task NotifySenderAsync(Guid userId, string method, object payload)
    {
        if (_userConnections.TryGetValue(userId, out var connections))
        {
            foreach (var connId in connections.ToList())
                await Clients.Client(connId).SendAsync(method, payload);
        }
    }

    public static bool IsUserOnline(Guid userId) =>
        _userConnections.ContainsKey(userId);
}
