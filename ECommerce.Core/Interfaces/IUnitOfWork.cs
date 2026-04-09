using System;
using System.Threading.Tasks;

namespace ECommerce.Core.Interfaces;

public interface IUnitOfWork : IDisposable
{
    IProductRepository Products { get; }
    IRepository<Entities.User> Users { get; }
    IRepository<Entities.Order> Orders { get; }
    IRepository<Entities.Category> Categories { get; }
    ICartItemRepository CartItems { get; }

    Task<int> CompleteAsync();
}
