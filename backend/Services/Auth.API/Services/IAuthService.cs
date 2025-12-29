using Auth.API.DTOs;
using Auth.API.Models;

namespace Auth.API.Services
{
    public interface IAuthService
    {
        Task<AuthResponseDto?> Register(RegisterDto registerDto);
        Task<AuthResponseDto?> Login(LoginDto loginDto);
        Task<User?> GetUserById(int userId);
        Task<User?> GetUserByEmail(string email);
    }
}