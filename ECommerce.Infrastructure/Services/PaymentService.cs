using System;
using System.Threading.Tasks;
using ECommerce.Core.Interfaces;
using Microsoft.Extensions.Logging;

namespace ECommerce.Infrastructure.Services;

public class PaymentService : IPaymentService
{
    private readonly ILogger<PaymentService> _logger;
    private readonly Random _random = new Random();

    public PaymentService(ILogger<PaymentService> logger)
    {
        _logger = logger;
    }

    public async Task<bool> ProcessPaymentAsync(decimal amount, string paymentDetails)
    {
        _logger.LogInformation("Processing payment for amount: {Amount}", amount);
        
        // Simulate external API call
        await Task.Delay(1000);

        // 90% success rate simulation
        bool isSuccess = _random.Next(1, 101) <= 90;
        
        if (isSuccess)
        {
            _logger.LogInformation("Payment processed successfully.");
            return true;
        }

        _logger.LogWarning("Payment failed.");
        return false;
    }
}
