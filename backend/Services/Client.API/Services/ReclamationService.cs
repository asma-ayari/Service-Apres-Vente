using Client.API.Data;
using Client.API.DTOs;
using Client.API.Models;
using Microsoft.EntityFrameworkCore;

namespace Client.API.Services
{
    public class ReclamationService : IReclamationService
    {
        private readonly ClientDbContext _context;
        private readonly ILogger<ReclamationService> _logger;

        public ReclamationService(ClientDbContext context, ILogger<ReclamationService> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<ReclamationDto?> CreateReclamation(int clientId, CreateReclamationDto dto)
        {
            try
            {
                var reclamation = new Reclamation
                {
                    ClientId = clientId,
                    ClientArticleId = dto.ClientArticleId,
                    Title = dto.Title,
                    Description = dto.Description,
                    CreatedAt = DateTime.UtcNow,
                    Status = ReclamationStatus.EnAttente
                };

                _context.Reclamations.Add(reclamation);
                await _context.SaveChangesAsync();

                _logger.LogInformation($"Réclamation créée: {reclamation.Id} par client {clientId}");

                return await GetReclamationById(reclamation.Id);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erreur lors de la création de la réclamation");
                return null;
            }
        }

        public async Task<ReclamationDto?> GetReclamationById(int id)
        {
            var reclamation = await _context.Reclamations
                .FirstOrDefaultAsync(r => r.Id == id);

            if (reclamation == null)
                return null;

            return new ReclamationDto
            {
                Id = reclamation.Id,
                ClientId = reclamation.ClientId,
                ClientArticleId = reclamation.ClientArticleId,
                Title = reclamation.Title,
                Description = reclamation.Description,
                CreatedAt = reclamation.CreatedAt,
                Status = reclamation.Status.ToString(),
                ResponseSAV = reclamation.ResponseSAV,
                ResponseDate = reclamation.ResponseDate,
                InterventionId = reclamation.InterventionId
            };
        }

        public async Task<IEnumerable<ReclamationDto>> GetClientReclamations(int clientId)
        {
            var reclamations = await _context.Reclamations
                .Where(r => r.ClientId == clientId)
                .OrderByDescending(r => r.CreatedAt)
                .ToListAsync();

            return reclamations.Select(r => new ReclamationDto
            {
                Id = r.Id,
                ClientId = r.ClientId,
                ClientArticleId = r.ClientArticleId,
                Title = r.Title,
                Description = r.Description,
                CreatedAt = r.CreatedAt,
                Status = r.Status.ToString(),
                ResponseSAV = r.ResponseSAV,
                ResponseDate = r.ResponseDate,
                InterventionId = r.InterventionId
            });
        }

        public async Task<IEnumerable<ReclamationDto>> GetAllReclamations()
        {
            var reclamations = await _context.Reclamations
                .OrderByDescending(r => r.CreatedAt)
                .ToListAsync();

            return reclamations.Select(r => new ReclamationDto
            {
                Id = r.Id,
                ClientId = r.ClientId,
                ClientArticleId = r.ClientArticleId,
                Title = r.Title,
                Description = r.Description,
                CreatedAt = r.CreatedAt,
                Status = r.Status.ToString(),
                ResponseSAV = r.ResponseSAV,
                ResponseDate = r.ResponseDate,
                InterventionId = r.InterventionId
            });
        }

        public async Task<IEnumerable<ReclamationDto>> GetReclamationsByStatus(ReclamationStatus status)
        {
            var reclamations = await _context.Reclamations
                .Where(r => r.Status == status)
                .OrderByDescending(r => r.CreatedAt)
                .ToListAsync();

            return reclamations.Select(r => new ReclamationDto
            {
                Id = r.Id,
                ClientId = r.ClientId,
                ClientArticleId = r.ClientArticleId,
                Title = r.Title,
                Description = r.Description,
                CreatedAt = r.CreatedAt,
                Status = r.Status.ToString(),
                ResponseSAV = r.ResponseSAV,
                ResponseDate = r.ResponseDate,
                InterventionId = r.InterventionId
            });
        }

        public async Task<bool> UpdateReclamationStatus(int id, UpdateReclamationStatusDto dto)
        {
            try
            {
                var reclamation = await _context.Reclamations.FindAsync(id);
                if (reclamation == null)
                    return false;

                reclamation.Status = dto.Status;

                if (!string.IsNullOrEmpty(dto.ResponseSAV))
                {
                    reclamation.ResponseSAV = dto.ResponseSAV;
                    reclamation.ResponseDate = DateTime.UtcNow;
                }

                if (dto.InterventionId.HasValue)
                {
                    reclamation.InterventionId = dto.InterventionId.Value;
                    reclamation.Status = ReclamationStatus.InterventionCreee;
                }

                await _context.SaveChangesAsync();
                _logger.LogInformation($"Réclamation {id} mise à jour: {dto.Status}");
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la mise à jour de la réclamation {id}");
                return false;
            }
        }

        public async Task<bool> DeleteReclamation(int id)
        {
            try
            {
                var reclamation = await _context.Reclamations.FindAsync(id);
                if (reclamation == null)
                    return false;

                _context.Reclamations.Remove(reclamation);
                await _context.SaveChangesAsync();
                _logger.LogInformation($"Réclamation {id} supprimée");
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la suppression de la réclamation {id}");
                return false;
            }
        }
    }
}