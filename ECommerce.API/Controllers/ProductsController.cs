using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Threading.Tasks;
using ECommerce.API.DTOs;
using ECommerce.Core.Entities;
using ECommerce.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.Extensions.Caching.Distributed;
using Asp.Versioning;

namespace ECommerce.API.Controllers;

[ApiVersion("1.0")]
[EnableRateLimiting("fixed")]
[Route("api/v{version:apiVersion}/[controller]")]
[ApiController]
public class ProductsController : ControllerBase
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IDistributedCache _cache;

    public ProductsController(IUnitOfWork unitOfWork, IDistributedCache cache)
    {
        _unitOfWork = unitOfWork;
        _cache = cache;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<ProductDto>>> GetProducts()
    {
        string cacheKey = "products_list";
        var cachedProducts = await _cache.GetStringAsync(cacheKey);

        if (!string.IsNullOrEmpty(cachedProducts))
        {
            var products = JsonSerializer.Deserialize<IEnumerable<ProductDto>>(cachedProducts);
            if (products != null) return Ok(products);
        }

        var entities = await _unitOfWork.Products.GetAllAsync();
        var dtos = entities.Select(p => new ProductDto
        {
            Id = p.Id,
            Name = p.Name,
            Description = p.Description,
            Price = p.Price,
            Stock = p.Stock,
            CategoryName = p.Category?.Name ?? "Uncategorized"
        }).ToList();

        var cacheOptions = new DistributedCacheEntryOptions
        {
            AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(10)
        };
        await _cache.SetStringAsync(cacheKey, JsonSerializer.Serialize(dtos), cacheOptions);

        return Ok(dtos);
    }

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult> CreateProduct(ProductCreateDto dto)
    {
        var category = await _unitOfWork.Categories.GetByIdAsync(dto.CategoryId);
        if (category == null)
            return BadRequest($"Category with Id {dto.CategoryId} does not exist.");

        var product = new Product
        {
            Name = dto.Name,
            Description = dto.Description,
            Price = dto.Price,
            Stock = dto.Stock,
            CategoryId = dto.CategoryId
        };

        await _unitOfWork.Products.AddAsync(product);
        await _unitOfWork.CompleteAsync();
        await _cache.RemoveAsync("products_list"); // Invalidate cache

        return CreatedAtAction(nameof(GetProducts), new { id = product.Id }, product);
    }

    [HttpGet("search")]
    public async Task<ActionResult<IEnumerable<ProductDto>>> Search([FromQuery] string? name, [FromQuery] int? categoryId, [FromQuery] decimal? minPrice)
    {
        var entities = await _unitOfWork.Products.GetAllAsync();
        
        var query = entities;

        if (!string.IsNullOrEmpty(name))
            query = query.Where(p => p.Name.Contains(name, StringComparison.OrdinalIgnoreCase));
        
        if (categoryId.HasValue)
            query = query.Where(p => p.CategoryId == categoryId.Value);

        if (minPrice.HasValue)
            query = query.Where(p => p.Price >= minPrice.Value);

        var dtos = query.Select(p => new ProductDto
        {
            Id = p.Id,
            Name = p.Name,
            Description = p.Description,
            Price = p.Price,
            Stock = p.Stock,
            CategoryName = p.Category != null ? p.Category.Name : "Uncategorized"
        }).ToList();

        return Ok(dtos);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id}")]
    public async Task<ActionResult> UpdateProduct(int id, ProductCreateDto dto)
    {
        var product = await _unitOfWork.Products.GetByIdAsync(id);
        if (product == null) return NotFound("Product not found");

        var category = await _unitOfWork.Categories.GetByIdAsync(dto.CategoryId);
        if (category == null) return BadRequest($"Category with Id {dto.CategoryId} does not exist.");

        product.Name = dto.Name;
        product.Description = dto.Description;
        product.Price = dto.Price;
        product.Stock = dto.Stock;
        product.CategoryId = dto.CategoryId;

        _unitOfWork.Products.Update(product);
        await _unitOfWork.CompleteAsync();
        await _cache.RemoveAsync("products_list"); // Invalidate cache

        return NoContent();
    }

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id}")]
    public async Task<ActionResult> DeleteProduct(int id)
    {
        var product = await _unitOfWork.Products.GetByIdAsync(id);
        if (product == null) return NotFound("Product not found");

        _unitOfWork.Products.Remove(product);
        await _unitOfWork.CompleteAsync();
        await _cache.RemoveAsync("products_list"); // Invalidate cache

        return NoContent();
    }
}
