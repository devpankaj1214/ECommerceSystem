using System.Threading.Tasks;

namespace ECommerce.Core.Interfaces;

public interface IPaymentService
{
    Task<bool> ProcessPaymentAsync(decimal amount, string paymentDetails);
}
