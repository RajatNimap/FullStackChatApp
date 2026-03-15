using ChatApp.API.Data;
using ChatApp.API.Data.Entities;
using ChatApp.API.DTOs;
using Microsoft.EntityFrameworkCore;

namespace ChatApp.API.Services;

public interface IMessageService
{
    Task<MessageDto> SendMessageAsync(Guid senderId, SendMessageRequest request);
    Task<MessagePageDto> GetMessagesAsync(Guid userId, Guid otherUserId, int page, int pageSize = 20);
    Task<bool> UpdateMessageStatusAsync(Guid messageId, Guid receiverId, MessageStatus status);
    Task<List<MessageDto>> GetUndeliveredMessagesAsync(Guid userId);
}

public class MessageService : IMessageService
{
    private readonly ChatAppDbContext _db;

    public MessageService(ChatAppDbContext db)
    {
        _db = db;
    }

    public async Task<MessageDto> SendMessageAsync(Guid senderId, SendMessageRequest request)
    {
        var message = new Message
        {
            SenderId = senderId,
            ReceiverId = request.ReceiverId,
            MessageText = request.MessageText,
            ImageUrl = request.ImageUrl,
            Status = MessageStatus.Sent
        };

        _db.Messages.Add(message);
        await _db.SaveChangesAsync();

        var sender = await _db.Users.FindAsync(senderId);
        return MapToDto(message, sender!);
    }

    public async Task<MessagePageDto> GetMessagesAsync(
        Guid userId, Guid otherUserId, int page, int pageSize = 20)
    {
        var query = _db.Messages
            .Include(m => m.Sender)
            .Where(m =>
                (m.SenderId == userId && m.ReceiverId == otherUserId) ||
                (m.SenderId == otherUserId && m.ReceiverId == userId))
            .OrderByDescending(m => m.CreatedAt);

        var totalCount = await query.CountAsync();
        var messages = await query
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        // Mark messages as delivered/read
        var unreadMessages = messages
            .Where(m => m.ReceiverId == userId && m.Status != MessageStatus.Read)
            .ToList();

        foreach (var msg in unreadMessages)
            msg.Status = MessageStatus.Read;

        if (unreadMessages.Any())
            await _db.SaveChangesAsync();

        var dtos = messages
            .OrderBy(m => m.CreatedAt)
            .Select(m => MapToDto(m, m.Sender))
            .ToList();

        return new MessagePageDto(dtos, (page * pageSize) < totalCount, totalCount);
    }

    public async Task<bool> UpdateMessageStatusAsync(
        Guid messageId, Guid receiverId, MessageStatus status)
    {
        var message = await _db.Messages
            .FirstOrDefaultAsync(m => m.Id == messageId && m.ReceiverId == receiverId);

        if (message == null) return false;

        message.Status = status;
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<List<MessageDto>> GetUndeliveredMessagesAsync(Guid userId)
    {
        var messages = await _db.Messages
            .Include(m => m.Sender)
            .Where(m => m.ReceiverId == userId && m.Status == MessageStatus.Sent)
            .OrderBy(m => m.CreatedAt)
            .ToListAsync();

        foreach (var msg in messages)
            msg.Status = MessageStatus.Delivered;

        if (messages.Any())
            await _db.SaveChangesAsync();

        return messages.Select(m => MapToDto(m, m.Sender)).ToList();
    }

    private static MessageDto MapToDto(Message m, User sender) => new(
        m.Id, m.SenderId, m.ReceiverId,
        m.MessageText, m.ImageUrl,
        m.Status.ToString(), m.CreatedAt,
        sender.Name, sender.ProfilePictureUrl);
}
