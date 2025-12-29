using Intervention.API.DTOs;
using Intervention.API.Models;

namespace Intervention.API.Services
{
    public interface IInterventionService
    {
        Task<InterventionDto?> CreateIntervention(CreateInterventionDto dto);
        Task<InterventionDto?> GetInterventionById(int id);
        Task<IEnumerable<InterventionDto>> GetAllInterventions();
        Task<IEnumerable<InterventionDto>> GetInterventionsByClient(int clientId);
        Task<IEnumerable<InterventionDto>> GetInterventionsByTechnician(int technicianId);
        Task<IEnumerable<InterventionDto>> GetInterventionsByStatus(InterventionStatus status);
        Task<bool> UpdateInterventionStatus(int id, UpdateInterventionStatusDto dto);
        Task<bool> DeleteIntervention(int id);
    }
}