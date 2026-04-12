using System;
using System.Net;
using System.Net.Mail;
using System.Threading.Tasks;
using ECommerce.Core.Interfaces;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;

namespace ECommerce.Infrastructure.Services;

public class EmailService : IEmailService
{
    private readonly IConfiguration _config;
    private readonly ILogger<EmailService> _logger;

    public EmailService(IConfiguration config, ILogger<EmailService> logger)
    {
        _config = config;
        _logger = logger;
    }

    public async Task SendEmailAsync(string to, string subject, string htmlBody)
    {
        var emailSettings = _config.GetSection("EmailSettings");
        var host = emailSettings["SmtpHost"];
        var portStr = emailSettings["SmtpPort"];
        var username = emailSettings["SmtpUser"];
        var password = emailSettings["SmtpPass"];
        var fromEmail = emailSettings["FromEmail"] ?? "noreply@ecommerce.com";

        if (string.IsNullOrEmpty(host) || string.IsNullOrEmpty(username))
        {
            _logger.LogWarning("Email settings are not fully configured. Email was not sent.");
            return; // Fail gracefully if not configured
        }

        try
        {
            int port = string.IsNullOrEmpty(portStr) ? 587 : int.Parse(portStr);

            using var client = new SmtpClient(host, port)
            {
                Credentials = new NetworkCredential(username, password),
                EnableSsl = true
            };

            var mailMessage = new MailMessage
            {
                From = new MailAddress(fromEmail, "ECommerce System"),
                Subject = subject,
                Body = htmlBody,
                IsBodyHtml = true
            };
            mailMessage.To.Add(to);

            await client.SendMailAsync(mailMessage);
            _logger.LogInformation($"Successfully sent email to {to}");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Failed to send email to {to}");
            throw; // Rethrow to let Hangfire retry if necessary
        }
    }

    public async Task SendOrderConfirmationAsync(string to, int orderId)
    {
        string subject = $"Order Confirmation - Order #{orderId}";
        string htmlBody = $"<h1>Thank you for your order!</h1><p>Your order #{orderId} has been successfully placed and paid for. We will notify you once it ships.</p>";
        await SendEmailAsync(to, subject, htmlBody);
    }

    public async Task SendWelcomeEmailAsync(string to, string name)
    {
        string subject = "Welcome to ECommerce System!";
        string htmlBody = $"<h1>Welcome, {name}!</h1><p>Thank you for registering. Enjoy shopping our exclusive products.</p>";
        await SendEmailAsync(to, subject, htmlBody);
    }
}
