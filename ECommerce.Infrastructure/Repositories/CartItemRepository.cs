using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using ECommerce.Core.Entities;
using ECommerce.Core.Interfaces;
using ECommerce.Infrastructure.Data;

namespace ECommerce.Infrastructure.Repositories;

public class CartItemRepository : Repository<CartItem>, ICartItemRepository
{
    private readonly ECommerceDbContext _dbContext;

    public CartItemRepository(ECommerceDbContext context) : base(context)
    {
        _dbContext = context;
    }

    public async Task<IEnumerable<CartItem>> GetCartItemsWithProductAsync(int userId)
    {
        return await _dbContext.CartItems
            .Include(c => c.Product)
            .Where(c => c.UserId == userId)
            .ToListAsync();
    }
}
