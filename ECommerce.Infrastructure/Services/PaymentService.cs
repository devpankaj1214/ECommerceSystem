using System;
using System.Threading.Tasks;
using ECommerce.Core.Interfaces;
using Microsoft.Extensions.Logging;

namespace ECommerce.Infrastructure.Services;

public class PaymentService : IPaymentService
{
    private readonly ILogger<PaymentService> _logger;

    public PaymentService(ILogger<PaymentService> logger)
    {
        _logger = logger;
    }

    public async Task<bool> ProcessPaymentAsync(decimal amount, string paymentDetails)
    {
        _logger.LogInformation("Processing payment for amount: {Amount} via mock gateway", amount);
        
        // Simulate external API call (e.g., to Stripe or PayPal)
        await Task.Delay(1000);

        if (amount <= 0)
        {
            _logger.LogWarning("Payment failed: Invalid amount.");
            return false;
        }

        // Simulate logic based on payment details
        // For example, if the payment method contains "fail" or "decline", we mock a failed transaction
        if (!string.IsNullOrWhiteSpace(paymentDetails) && 
            (paymentDetails.Contains("fail", StringComparison.OrdinalIgnoreCase) || 
             paymentDetails.Contains("decline", StringComparison.OrdinalIgnoreCase)))
        {
            _logger.LogWarning("Payment failed: Declined by mock gateway.");
            return false;
        }

        _logger.LogInformation("Payment processed successfully through mock gateway.");
        return true;
    }
}
