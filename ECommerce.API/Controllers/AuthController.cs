using Hangfire;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;
using ECommerce.API.DTOs;
using ECommerce.Core.Entities;
using ECommerce.Core.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace ECommerce.API.Controllers;

[Asp.Versioning.ApiVersion("1.0")]
[Microsoft.AspNetCore.RateLimiting.EnableRateLimiting("fixed")]
[Route("api/v{version:apiVersion}/[controller]")]
[ApiController]
public class AuthController : ControllerBase
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly ITokenService _tokenService;
    private readonly IBackgroundJobClient _backgroundJobClient;

    public AuthController(IUnitOfWork unitOfWork, ITokenService tokenService, IBackgroundJobClient backgroundJobClient)
    {
        _unitOfWork = unitOfWork;
        _tokenService = tokenService;
        _backgroundJobClient = backgroundJobClient;
    }

    [HttpPost("register")]
    public async Task<ActionResult<AuthResponseDto>> Register(RegisterDto dto)
    {
        var users = await _unitOfWork.Users.FindAsync(u => u.Email == dto.Email.ToLower());
        if (users.Any()) return BadRequest("Email is already taken");

        var user = new User
        {
            Name = dto.Name,
            Email = dto.Email.ToLower(),
            PasswordHash = HashPassword(dto.Password),
            Role = Role.User // Everyone registers as a user by default
        };

        await _unitOfWork.Users.AddAsync(user);
        await _unitOfWork.CompleteAsync();

        // Enqueue background email job
        _backgroundJobClient.Enqueue<IEmailService>(emailService => emailService.SendWelcomeEmailAsync(user.Email, user.Name));


        return new AuthResponseDto
        {
            Name = user.Name,
            Token = _tokenService.CreateToken(user),
            Role = user.Role.ToString()
        };
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponseDto>> Login(LoginDto dto)
    {
        var users = await _unitOfWork.Users.FindAsync(u => u.Email == dto.Email.ToLower());
        var user = users.FirstOrDefault();

        if (user == null) return Unauthorized("Invalid Credentials");

        if (HashPassword(dto.Password) != user.PasswordHash) return Unauthorized("Invalid Credentials");

        return new AuthResponseDto
        {
            Name = user.Name,
            Token = _tokenService.CreateToken(user),
            Role = user.Role.ToString()
        };
    }

    // A simple SHA256 hashed password for demonstration instead of ASP.NET Identity
    private string HashPassword(string password)
    {
        using var sha256 = SHA256.Create();
        var hashedBytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
        return System.Convert.ToBase64String(hashedBytes);
    }
}
