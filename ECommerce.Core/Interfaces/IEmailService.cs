using System.Threading.Tasks;

namespace ECommerce.Core.Interfaces;

public interface IEmailService
{
    Task SendEmailAsync(string to, string subject, string htmlBody);
    Task SendOrderConfirmationAsync(string to, int orderId);
    Task SendWelcomeEmailAsync(string to, string name);
}
