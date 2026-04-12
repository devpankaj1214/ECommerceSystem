using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using ECommerce.API.DTOs;
using ECommerce.Core.Entities;
using ECommerce.Core.Interfaces;
using Hangfire;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;

namespace ECommerce.API.Controllers;

[Authorize]
[Asp.Versioning.ApiVersion("1.0")]
[Microsoft.AspNetCore.RateLimiting.EnableRateLimiting("fixed")]
[Route("api/v{version:apiVersion}/[controller]")]
[ApiController]
public class OrderController : ControllerBase
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IPaymentService _paymentService;
    private readonly ILogger<OrderController> _logger;
    private readonly IBackgroundJobClient _backgroundJobClient;

    public OrderController(IUnitOfWork unitOfWork, IPaymentService paymentService, ILogger<OrderController> logger, IBackgroundJobClient backgroundJobClient)
    {
        _unitOfWork = unitOfWork;
        _paymentService = paymentService;
        _logger = logger;
        _backgroundJobClient = backgroundJobClient;
    }

    private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpPost("checkout")]
    public async Task<ActionResult> Checkout(OrderCreateDto dto)
    {
        var userId = GetUserId();
        var cartItems = (await _unitOfWork.CartItems.FindAsync(c => c.UserId == userId)).ToList();
        
        if (!cartItems.Any()) return BadRequest("Cart is empty");

        decimal totalAmount = 0;
        var order = new Order
        {
            UserId = userId,
            ShippingAddress = dto.ShippingAddress,
            PaymentMethod = dto.PaymentMethod,
            OrderDate = DateTime.UtcNow,
            Status = OrderStatus.Pending
        };

        foreach (var cartItem in cartItems)
        {
            var product = await _unitOfWork.Products.GetByIdAsync(cartItem.ProductId);
            if (product == null || product.Stock < cartItem.Quantity)
                return BadRequest($"Product {product?.Name ?? "Unknown"} is out of stock or does not exist.");

            totalAmount += product.Price * cartItem.Quantity;
            product.Stock -= cartItem.Quantity; // stock reduction
            _unitOfWork.Products.Update(product);

            order.Items.Add(new OrderItem
            {
                ProductId = cartItem.ProductId,
                Quantity = cartItem.Quantity,
                UnitPrice = product.Price
            });
        }

        order.TotalAmount = totalAmount;
        await _unitOfWork.Orders.AddAsync(order);
        
        // Clear Cart
        foreach (var item in cartItems)
        {
            _unitOfWork.CartItems.Remove(item);
        }

        await _unitOfWork.CompleteAsync();

        return Ok(new { Message = "Order created, pending payment. Please proceed to payment gateway.", OrderId = order.Id, TotalAmount = order.TotalAmount });
    }

    [HttpPost("process-payment")]
    public async Task<ActionResult> ProcessPayment(PaymentProcessDto paymentDto)
    {
        var order = await _unitOfWork.Orders.GetByIdAsync(paymentDto.OrderId);
        if (order == null) return NotFound("Order not found.");
        
        var userId = GetUserId();
        if (order.UserId != userId) return Forbid();
        
        if (order.Status != OrderStatus.Pending) return BadRequest("Order is not in a payable state.");

        var paymentSuccess = await _paymentService.ProcessPaymentAsync(order.TotalAmount, paymentDto.PaymentDetails);
        if (!paymentSuccess) 
        {
            return BadRequest("Payment failed. Please try again with a valid payment method.");
        }

        order.Status = OrderStatus.Shipped; // Proceed with shipping after successful payment
        _unitOfWork.Orders.Update(order);
        await _unitOfWork.CompleteAsync();

        var userEmail = User.FindFirstValue(ClaimTypes.Email);
        _backgroundJobClient.Enqueue<IEmailService>(emailService => emailService.SendOrderConfirmationAsync(userEmail ?? "user@example.com", order.Id));

        return Ok(new { Message = "Payment successful and order placed.", OrderId = order.Id });
    }

    [HttpGet("history")]
    public async Task<ActionResult> GetOrderHistory()
    {
        var userId = GetUserId();
        var orders = await _unitOfWork.Orders.FindAsync(o => o.UserId == userId);
        return Ok(orders);
    }

    [Authorize(Roles = "Admin")]
    [HttpGet("admin/all")]
    public async Task<ActionResult> GetAllOrders()
    {
        var orders = await _unitOfWork.Orders.GetAllAsync();
        return Ok(orders);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("admin/status/{id}")]
    public async Task<ActionResult> UpdateOrderStatus(int id, [FromBody] OrderStatus status)
    {
        var order = await _unitOfWork.Orders.GetByIdAsync(id);
        if (order == null) return NotFound();

        order.Status = status;
        _unitOfWork.Orders.Update(order);
        await _unitOfWork.CompleteAsync();

        _logger.LogInformation($"Order #{id} status updated to {status} by Admin.");
        return Ok(new { Message = "Order status updated successfully" });
    }
}
