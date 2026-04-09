using System.Threading.Tasks;
using ECommerce.Core.Interfaces;
using ECommerce.Infrastructure.Data;

namespace ECommerce.Infrastructure.Repositories;

public class UnitOfWork : IUnitOfWork
{
    private readonly ECommerceDbContext _context;

    public IProductRepository Products { get; private set; }
    public IRepository<ECommerce.Core.Entities.User> Users { get; private set; }
    public IRepository<ECommerce.Core.Entities.Order> Orders { get; private set; }
    public IRepository<ECommerce.Core.Entities.Category> Categories { get; private set; }
    public ICartItemRepository CartItems { get; private set; }

    public UnitOfWork(ECommerceDbContext context)
    {
        _context = context;
        Products = new ProductRepository(_context);
        Users = new Repository<ECommerce.Core.Entities.User>(_context);
        Orders = new Repository<ECommerce.Core.Entities.Order>(_context);
        Categories = new Repository<ECommerce.Core.Entities.Category>(_context);
        CartItems = new CartItemRepository(_context);
    }

    public async Task<int> CompleteAsync()
    {
        return await _context.SaveChangesAsync();
    }

    public void Dispose()
    {
        _context.Dispose();
    }
}
