using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using ChatApp.API.Data;
using ChatApp.API.Data.Entities;
using ChatApp.API.DTOs;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

namespace ChatApp.API.Services;

public interface IAuthService
{
    Task<bool> RegisterAsync(RegisterRequest request);
    Task<AuthResponse?> LoginAsync(LoginRequest request);
    Task<bool> SendOtpAsync(string email);
    Task<bool> VerifyOtpAsync(string email, string otpCode);
    string GenerateJwtToken(User user);
}

public class AuthService : IAuthService
{
    private readonly ChatAppDbContext _db;
    private readonly IConfiguration _config;
    private readonly IEmailService _emailService;

    public AuthService(ChatAppDbContext db, IConfiguration config, IEmailService emailService)
    {
        _db = db;
        _config = config;
        _emailService = emailService;
    }

    public async Task<bool> RegisterAsync(RegisterRequest request)
    {
        if (await _db.Users.AnyAsync(u => u.Email == request.Email.ToLower()))
            return false;

        var user = new User
        {
            Email = request.Email.ToLower().Trim(),
            Name = request.Name.Trim(),
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password)
        };

        _db.Users.Add(user);
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<AuthResponse?> LoginAsync(LoginRequest request)
    {
        var user = await _db.Users
            .FirstOrDefaultAsync(u => u.Email == request.Email.ToLower().Trim());

        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            return null;

        var token = GenerateJwtToken(user);
        var userDto = new UserDto(
            user.Id, user.Email, user.Name,
            user.ProfilePictureUrl, user.IsOnline, user.LastSeen);

        return new AuthResponse(token, userDto);
    }

    public async Task<bool> SendOtpAsync(string email)
    {
        // Invalidate old OTPs
        var oldOtps = await _db.OtpVerifications
            .Where(o => o.Email == email.ToLower() && !o.IsUsed)
            .ToListAsync();
        oldOtps.ForEach(o => o.IsUsed = true);

        var otp = new Random().Next(100000, 999999).ToString();
        _db.OtpVerifications.Add(new OtpVerification
        {
            Email = email.ToLower().Trim(),
            OtpCode = otp,
            ExpiresAt = DateTime.UtcNow.AddMinutes(10)
        });

        await _db.SaveChangesAsync();
        await _emailService.SendOtpEmailAsync(email, otp);
        return true;
    }

    public async Task<bool> VerifyOtpAsync(string email, string otpCode)
    {
        var otp = await _db.OtpVerifications
            .Where(o => o.Email == email.ToLower()
                     && o.OtpCode == otpCode
                     && !o.IsUsed
                     && o.ExpiresAt > DateTime.UtcNow)
            .FirstOrDefaultAsync();

        if (otp == null) return false;

        otp.IsUsed = true;
        await _db.SaveChangesAsync();
        return true;
    }

    public string GenerateJwtToken(User user)
    {
        var key = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(_config["Jwt:Key"]!));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var expiryDays = int.Parse(_config["Jwt:ExpiryDays"] ?? "30");

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Email, user.Email),
            new Claim(ClaimTypes.Name, user.Name),
            new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
        };

        var token = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"],
            audience: _config["Jwt:Audience"],
            claims: claims,
            expires: DateTime.UtcNow.AddDays(expiryDays),
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}
