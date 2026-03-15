namespace ChatApp.API.DTOs;

// Auth DTOs
public record RegisterRequest(string Email, string Name, string Password);
public record SendOtpRequest(string Email);
public record VerifyOtpRequest(string Email, string OtpCode);
public record LoginRequest(string Email, string Password);
public record AuthResponse(string Token, UserDto User);

// User DTOs
public record UserDto(
    Guid Id,
    string Email,
    string Name,
    string? ProfilePictureUrl,
    bool IsOnline,
    DateTime LastSeen
);

public record UserListItemDto(
    Guid Id,
    string Name,
    string? ProfilePictureUrl,
    bool IsOnline,
    DateTime LastSeen,
    string? LastMessagePreview,
    DateTime? LastMessageTime
);

public record UpdateProfileRequest(string Name, string? ProfilePictureUrl);

// Message DTOs
public record SendMessageRequest(
    Guid ReceiverId,
    string? MessageText,
    string? ImageUrl
);

public record MessageDto(
    Guid Id,
    Guid SenderId,
    Guid ReceiverId,
    string? MessageText,
    string? ImageUrl,
    string Status,
    DateTime CreatedAt,
    string SenderName,
    string? SenderProfilePicture
);

public record MessagePageDto(
    List<MessageDto> Messages,
    bool HasMore,
    int TotalCount
);

// SignalR Event DTOs
public record TypingEventDto(Guid SenderId, Guid ReceiverId, bool IsTyping);
public record MessageStatusUpdateDto(Guid MessageId, string Status);
public record UserStatusDto(Guid UserId, bool IsOnline, DateTime LastSeen);
