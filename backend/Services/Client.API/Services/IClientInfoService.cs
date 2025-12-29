using Client.API.DTOs;
using Client.API.Models;

namespace Client.API.Services
{
    public interface IClientInfoService
    {
        Task<ClientInfo?> CreateClientInfo(int userId, CreateClientInfoDto dto);
        Task<ClientInfo?> GetClientInfoByUserId(int userId);
        Task<ClientInfo?> GetClientInfoById(int id);
        Task<bool> UpdateClientInfo(int userId, CreateClientInfoDto dto);
    }
}