using Client.API.DTOs;
using Client.API.Models;

namespace Client.API.Services
{
    public interface IReclamationService
    {
        Task<ReclamationDto?> CreateReclamation(int clientId, CreateReclamationDto dto);
        Task<ReclamationDto?> GetReclamationById(int id);
        Task<IEnumerable<ReclamationDto>> GetClientReclamations(int clientId);
        Task<IEnumerable<ReclamationDto>> GetAllReclamations();
        Task<IEnumerable<ReclamationDto>> GetReclamationsByStatus(ReclamationStatus status);
        Task<bool> UpdateReclamationStatus(int id, UpdateReclamationStatusDto dto);
        Task<bool> DeleteReclamation(int id);
    }
}