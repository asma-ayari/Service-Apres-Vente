using Client.API.Data;
using Client.API.DTOs;
using Client.API.Models;
using Microsoft.EntityFrameworkCore;

namespace Client.API.Services
{
    public class ClientInfoService : IClientInfoService
    {
        private readonly ClientDbContext _context;
        private readonly ILogger<ClientInfoService> _logger;

        public ClientInfoService(ClientDbContext context, ILogger<ClientInfoService> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<ClientInfo?> CreateClientInfo(int userId, CreateClientInfoDto dto)
        {
            try
            {
                // Vérifier si le client existe déjà
                var existing = await _context.ClientInfos
                    .FirstOrDefaultAsync(c => c.UserId == userId);

                if (existing != null)
                    return null;

                var clientInfo = new ClientInfo
                {
                    UserId = userId,
                    Address = dto.Address,
                    City = dto.City,
                    PostalCode = dto.PostalCode,
                    RegisteredAt = DateTime.UtcNow,
                    IsActive = true
                };

                _context.ClientInfos.Add(clientInfo);
                await _context.SaveChangesAsync();

                _logger.LogInformation($"ClientInfo créé pour UserId: {userId}");
                return clientInfo;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la création du ClientInfo pour UserId: {userId}");
                return null;
            }
        }

        public async Task<ClientInfo?> GetClientInfoByUserId(int userId)
        {
            return await _context.ClientInfos
                .FirstOrDefaultAsync(c => c.UserId == userId);
        }

        public async Task<ClientInfo?> GetClientInfoById(int id)
        {
            return await _context.ClientInfos.FindAsync(id);
        }

        public async Task<bool> UpdateClientInfo(int userId, CreateClientInfoDto dto)
        {
            try
            {
                var clientInfo = await _context.ClientInfos
                    .FirstOrDefaultAsync(c => c.UserId == userId);

                if (clientInfo == null)
                    return false;

                clientInfo.Address = dto.Address;
                clientInfo.City = dto.City;
                clientInfo.PostalCode = dto.PostalCode;

                await _context.SaveChangesAsync();
                _logger.LogInformation($"ClientInfo mis à jour pour UserId: {userId}");
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la mise à jour du ClientInfo pour UserId: {userId}");
                return false;
            }
        }
    }
}