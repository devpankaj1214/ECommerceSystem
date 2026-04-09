using System.Linq;
using System.Threading.Tasks;
using ECommerce.Core.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Controllers;

[Authorize(Roles = "Admin")]
[Asp.Versioning.ApiVersion("1.0")]
[Microsoft.AspNetCore.RateLimiting.EnableRateLimiting("fixed")]
[Route("api/v{version:apiVersion}/[controller]")]
[ApiController]
public class AdminController : ControllerBase
{
    private readonly IUnitOfWork _unitOfWork;

    public AdminController(IUnitOfWork unitOfWork)
    {
        _unitOfWork = unitOfWork;
    }

    [HttpGet("users")]
    public async Task<ActionResult> GetAllUsers()
    {
        var users = await _unitOfWork.Users.GetAllAsync();
        
        var userDtos = users.Select(u => new 
        {
            u.Id,
            u.Name,
            u.Email,
            Role = u.Role.ToString()
        });

        return Ok(userDtos);
    }
}
