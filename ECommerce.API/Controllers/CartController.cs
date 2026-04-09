using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;
using ECommerce.API.DTOs;
using ECommerce.Core.Entities;
using ECommerce.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Controllers;

[Authorize]
[Asp.Versioning.ApiVersion("1.0")]
[Microsoft.AspNetCore.RateLimiting.EnableRateLimiting("fixed")]
[Route("api/v{version:apiVersion}/[controller]")]
[ApiController]
public class CartController : ControllerBase
{
    private readonly IUnitOfWork _unitOfWork;

    public CartController(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    private int GetUserId() => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]
    public async Task<ActionResult> GetCart()
    {
        var userId = GetUserId();
        var items = await _unitOfWork.CartItems.GetCartItemsWithProductAsync(userId);
        return Ok(items);
    }

    [HttpPost]
    public async Task<ActionResult> AddToCart(CartDto dto)
    {
        var userId = GetUserId();
        var existing = await _unitOfWork.CartItems.FindAsync(c => c.UserId == userId && c.ProductId == dto.ProductId);
        var cartItem = existing.FirstOrDefault();

        if (cartItem != null)
        {
            cartItem.Quantity += dto.Quantity;
            _unitOfWork.CartItems.Update(cartItem);
        }
        else
        {
            cartItem = new CartItem { UserId = userId, ProductId = dto.ProductId, Quantity = dto.Quantity };
            await _unitOfWork.CartItems.AddAsync(cartItem);
        }

        await _unitOfWork.CompleteAsync();
        return Ok(new { Message = "Added to cart" });
    }

    [HttpDelete("{productId}")]
    public async Task<ActionResult> RemoveFromCart(int productId)
    {
        var userId = GetUserId();
        var items = await _unitOfWork.CartItems.FindAsync(c => c.UserId == userId && c.ProductId == productId);
        var item = items.FirstOrDefault();
        
        if (item != null)
        {
            _unitOfWork.CartItems.Remove(item);
            await _unitOfWork.CompleteAsync();
        }
        return Ok(new { Message = "Item removed" });
    }
}
