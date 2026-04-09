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
        var userEmail = User.FindFirstValue(ClaimTypes.Email);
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

        // Process Mock Payment
        var paymentSuccess = await _paymentService.ProcessPaymentAsync(totalAmount, dto.PaymentMethod);
        if (!paymentSuccess) return BadRequest("Payment failed. Please try again.");

        order.Status = OrderStatus.Shipped; // Proceed with shipping after successful payment

        await _unitOfWork.Orders.AddAsync(order);
        
        // Clear Cart
        foreach (var item in cartItems)
        {
            _unitOfWork.CartItems.Remove(item);
        }

        await _unitOfWork.CompleteAsync();

        // Enqueue Background Task (Send Confirmation Email)
        _backgroundJobClient.Enqueue(() => SendOrderConfirmationEmail(userEmail ?? "user@example.com", order.Id));

        return Ok(new { Message = "Order placed successfully", OrderId = order.Id });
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

    [NonAction]
    public void SendOrderConfirmationEmail(string email, int orderId)
    {
        _logger.LogInformation($"[Hangfire Job] Email sent to {email} for Order #{orderId}");
    }
}
