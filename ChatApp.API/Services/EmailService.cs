using MailKit.Net.Smtp;
using MimeKit;

namespace ChatApp.API.Services;

public interface IEmailService
{
    Task SendOtpEmailAsync(string toEmail, string otpCode);
}

public class EmailService : IEmailService
{
    private readonly IConfiguration _config;

    public EmailService(IConfiguration config)
    {
        _config = config;
    }

    public async Task SendOtpEmailAsync(string toEmail, string otpCode)
    {
        var message = new MimeMessage();
        message.From.Add(new MailboxAddress(
            _config["Email:FromName"],
            _config["Email:Username"]));
        message.To.Add(MailboxAddress.Parse(toEmail));
        message.Subject = "Your ChatApp OTP Code";

        var bodyBuilder = new BodyBuilder
        {
            HtmlBody = $@"
                <div style='font-family: Arial, sans-serif; max-width: 400px; margin: 0 auto; padding: 20px;'>
                    <h2 style='color: #1e90ff;'>ChatApp Verification</h2>
                    <p>Your OTP code is:</p>
                    <div style='background: #f0f4ff; border-radius: 8px; padding: 20px; text-align: center;'>
                        <span style='font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #1e90ff;'>{otpCode}</span>
                    </div>
                    <p style='color: #888; margin-top: 15px;'>This code expires in 10 minutes. Do not share it with anyone.</p>
                </div>",
            TextBody = $"Your ChatApp OTP code is: {otpCode}. It expires in 10 minutes."
        };

        message.Body = bodyBuilder.ToMessageBody();

        using var client = new SmtpClient();
        await client.ConnectAsync(
            _config["Email:Host"],
            int.Parse(_config["Email:Port"]!),
            MailKit.Security.SecureSocketOptions.StartTls);
        await client.AuthenticateAsync(
            _config["Email:Username"],
            _config["Email:Password"]);
        await client.SendAsync(message);
        await client.DisconnectAsync(true);
    }
}
