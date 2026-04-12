using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using ECommerce.API.Controllers;
using ECommerce.API.DTOs;
using ECommerce.Core.Entities;
using ECommerce.Core.Interfaces;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;
using Moq;
using Xunit;
using System.Security.Claims;
using Microsoft.AspNetCore.Http;
using System.Linq.Expressions;
using System;
using Hangfire;

namespace ECommerce.Tests;

public class OrderControllerTests
{
    private readonly Mock<IUnitOfWork> _mockUow;
    private readonly Mock<IPaymentService> _mockPaymentService;
    private readonly Mock<ILogger<OrderController>> _mockLogger;
    private readonly Mock<IBackgroundJobClient> _mockBackgroundJobClient;
    private readonly OrderController _controller;

    public OrderControllerTests()
    {
        _mockUow = new Mock<IUnitOfWork>();
        _mockPaymentService = new Mock<IPaymentService>();
        _mockLogger = new Mock<ILogger<OrderController>>();
        _mockBackgroundJobClient = new Mock<IBackgroundJobClient>();

        _controller = new OrderController(_mockUow.Object, _mockPaymentService.Object, _mockLogger.Object, _mockBackgroundJobClient.Object);
        
        // Mock HttpContext for User Claims
        var user = new ClaimsPrincipal(new ClaimsIdentity(new Claim[]
        {
            new Claim(ClaimTypes.NameIdentifier, "1"),
            new Claim(ClaimTypes.Email, "test@test.com")
        }, "mock"));

        _controller.ControllerContext = new ControllerContext()
        {
            HttpContext = new DefaultHttpContext() { User = user }
        };

        _mockUow.Setup(u => u.Orders).Returns(new Mock<IRepository<Order>>().Object);
        _mockUow.Setup(u => u.Products).Returns(new Mock<IProductRepository>().Object);
        _mockUow.Setup(u => u.CartItems).Returns((ICartItemRepository)new Mock<IRepository<CartItem>>().Object);
    }

    [Fact]
    public async Task Checkout_WithEmptyCart_ReturnsBadRequest()
    {
        // Arrange
        _mockUow.Setup(u => u.CartItems.FindAsync(It.IsAny<Expression<Func<CartItem, bool>>>()))
                .ReturnsAsync(new List<CartItem>());

        var dto = new OrderCreateDto { ShippingAddress = "123 Test", PaymentMethod = "Card" };

        // Act
        var result = await _controller.Checkout(dto);

        // Assert
        var badRequestResult = Assert.IsType<BadRequestObjectResult>(result);
        Assert.Equal("Cart is empty", badRequestResult.Value);
    }

    [Fact]
    public async Task Checkout_WithValidCartAndSuccessfulPayment_ReturnsOk()
    {
        // Arrange
        var cartItems = new List<CartItem> 
        { 
            new CartItem { ProductId = 1, Quantity = 2 }
        };

        var product = new Product { Id = 1, Name = "Test Product", Price = 10, Stock = 5 };

        _mockUow.Setup(u => u.CartItems.FindAsync(It.IsAny<Expression<Func<CartItem, bool>>>()))
                .ReturnsAsync(cartItems);
                
        _mockUow.Setup(u => u.Products.GetByIdAsync(1)).ReturnsAsync(product);
        
        _mockPaymentService.Setup(p => p.ProcessPaymentAsync(20, "Card")).ReturnsAsync(true);

        var dto = new OrderCreateDto { ShippingAddress = "123 Test St", PaymentMethod = "Card" };

        // Act
        var result = await _controller.Checkout(dto);

        // Assert
        var okResult = Assert.IsType<OkObjectResult>(result);
        _mockUow.Verify(u => u.Orders.AddAsync(It.IsAny<Order>()), Times.Once);
        _mockUow.Verify(u => u.CompleteAsync(), Times.Once);
    }
}
