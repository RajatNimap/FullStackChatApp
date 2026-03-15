using ChatApp.API.Data;
using ChatApp.API.DTOs;
using Microsoft.EntityFrameworkCore;

namespace ChatApp.API.Services;

public interface IUserService
{
    Task<List<UserListItemDto>> GetUsersWithLastMessageAsync(Guid currentUserId);
    Task<UserDto?> GetUserByIdAsync(Guid userId);
    Task<bool> UpdateUserStatusAsync(Guid userId, bool isOnline);
    Task<bool> UpdateProfileAsync(Guid userId, UpdateProfileRequest request);
}

public class UserService : IUserService
{
    private readonly ChatAppDbContext _db;

    public UserService(ChatAppDbContext db) => _db = db;

    public async Task<List<UserListItemDto>> GetUsersWithLastMessageAsync(Guid currentUserId)
    {
        var users = await _db.Users
            .Where(u => u.Id != currentUserId)
            .ToListAsync();

        var result = new List<UserListItemDto>();

        foreach (var user in users)
        {
            var lastMessage = await _db.Messages
                .Where(m =>
                    (m.SenderId == currentUserId && m.ReceiverId == user.Id) ||
                    (m.SenderId == user.Id && m.ReceiverId == currentUserId))
                .OrderByDescending(m => m.CreatedAt)
                .FirstOrDefaultAsync();

            result.Add(new UserListItemDto(
                user.Id,
                user.Name,
                user.ProfilePictureUrl,
                user.IsOnline,
                user.LastSeen,
                lastMessage?.MessageText ?? (lastMessage?.ImageUrl != null ? "Image" : null),
                lastMessage?.CreatedAt));
        }

        return result.OrderByDescending(u => u.LastMessageTime ?? DateTime.MinValue).ToList();
    }

    public async Task<UserDto?> GetUserByIdAsync(Guid userId)
    {
        var user = await _db.Users.FindAsync(userId);
        if (user == null) return null;
        return new UserDto(user.Id, user.Email, user.Name,
            user.ProfilePictureUrl, user.IsOnline, user.LastSeen);
    }

    public async Task<bool> UpdateUserStatusAsync(Guid userId, bool isOnline)
    {
        var user = await _db.Users.FindAsync(userId);
        if (user == null) return false;
        user.IsOnline = isOnline;
        if (!isOnline) user.LastSeen = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<bool> UpdateProfileAsync(Guid userId, UpdateProfileRequest request)
    {
        var user = await _db.Users.FindAsync(userId);
        if (user == null) return false;
        user.Name = request.Name.Trim();
        user.ProfilePictureUrl = request.ProfilePictureUrl;
        await _db.SaveChangesAsync();
        return true;
    }
}
