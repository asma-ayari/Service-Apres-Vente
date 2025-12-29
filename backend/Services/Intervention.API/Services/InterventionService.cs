using Intervention.API.Data;
using Intervention.API.DTOs;
using Intervention.API.Models;
using Microsoft.EntityFrameworkCore;

namespace Intervention.API.Services
{
    public class InterventionService : IInterventionService
    {
        private readonly InterventionDbContext _context;
        private readonly ILogger<InterventionService> _logger;

        public InterventionService(InterventionDbContext context, ILogger<InterventionService> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<InterventionDto?> CreateIntervention(CreateInterventionDto dto)
        {
            try
            {
                var intervention = new Models.Intervention
                {
                    ReclamationId = dto.ReclamationId,
                    ClientId = dto.ClientId,
                    ClientArticleId = dto.ClientArticleId,
                    TechnicianId = dto.TechnicianId,
                    ScheduledDate = dto.ScheduledDate,
                    ScheduledTimeSlot = dto.ScheduledTimeSlot,
                    Description = dto.Description,
                    IsUnderWarranty = dto.IsUnderWarranty,
                    RequiresInvoice = !dto.IsUnderWarranty, // Facture uniquement si hors garantie
                    Status = InterventionStatus.Planifiee,
                    CreatedAt = DateTime.UtcNow
                };

                _context.Interventions.Add(intervention);
                await _context.SaveChangesAsync();

                _logger.LogInformation($"Intervention créée: {intervention.Id} pour réclamation {dto.ReclamationId}");
                return await GetInterventionById(intervention.Id);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erreur lors de la création de l'intervention");
                return null;
            }
        }

        public async Task<InterventionDto?> GetInterventionById(int id)
        {
            var intervention = await _context.Interventions
                .Include(i => i.Invoice)
                    .ThenInclude(inv => inv.Items)
                .FirstOrDefaultAsync(i => i.Id == id);

            return intervention != null ? MapToDto(intervention) : null;
        }

        public async Task<IEnumerable<InterventionDto>> GetAllInterventions()
        {
            var interventions = await _context.Interventions
                .Include(i => i.Invoice)
                    .ThenInclude(inv => inv.Items)
                .OrderByDescending(i => i.ScheduledDate)
                .ToListAsync();

            return interventions.Select(MapToDto);
        }

        public async Task<IEnumerable<InterventionDto>> GetInterventionsByClient(int clientId)
        {
            var interventions = await _context.Interventions
                .Include(i => i.Invoice)
                    .ThenInclude(inv => inv.Items)
                .Where(i => i.ClientId == clientId)
                .OrderByDescending(i => i.ScheduledDate)
                .ToListAsync();

            return interventions.Select(MapToDto);
        }

        public async Task<IEnumerable<InterventionDto>> GetInterventionsByTechnician(int technicianId)
        {
            var interventions = await _context.Interventions
                .Include(i => i.Invoice)
                    .ThenInclude(inv => inv.Items)
                .Where(i => i.TechnicianId == technicianId)
                .OrderByDescending(i => i.ScheduledDate)
                .ToListAsync();

            return interventions.Select(MapToDto);
        }

        public async Task<IEnumerable<InterventionDto>> GetInterventionsByStatus(InterventionStatus status)
        {
            var interventions = await _context.Interventions
                .Include(i => i.Invoice)
                    .ThenInclude(inv => inv.Items)
                .Where(i => i.Status == status)
                .OrderByDescending(i => i.ScheduledDate)
                .ToListAsync();

            return interventions.Select(MapToDto);
        }

        public async Task<bool> UpdateInterventionStatus(int id, UpdateInterventionStatusDto dto)
        {
            try
            {
                var intervention = await _context.Interventions.FindAsync(id);
                if (intervention == null)
                    return false;

                intervention.Status = dto.Status;

                if (!string.IsNullOrEmpty(dto.DiagnosticReport))
                    intervention.DiagnosticReport = dto.DiagnosticReport;

                if (!string.IsNullOrEmpty(dto.WorkPerformed))
                    intervention.WorkPerformed = dto.WorkPerformed;

                if (dto.StartTime.HasValue)
                    intervention.StartTime = dto.StartTime.Value;

                if (dto.EndTime.HasValue)
                    intervention.EndTime = dto.EndTime.Value;

                if (dto.Status == InterventionStatus.Terminee)
                    intervention.CompletedAt = DateTime.UtcNow;

                await _context.SaveChangesAsync();
                _logger.LogInformation($"Intervention {id} mise à jour: {dto.Status}");
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la mise à jour de l'intervention {id}");
                return false;
            }
        }

        public async Task<bool> DeleteIntervention(int id)
        {
            try
            {
                var intervention = await _context.Interventions.FindAsync(id);
                if (intervention == null)
                    return false;

                _context.Interventions.Remove(intervention);
                await _context.SaveChangesAsync();
                _logger.LogInformation($"Intervention {id} supprimée");
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la suppression de l'intervention {id}");
                return false;
            }
        }

        private static InterventionDto MapToDto(Models.Intervention intervention)
        {
            return new InterventionDto
            {
                Id = intervention.Id,
                ReclamationId = intervention.ReclamationId,
                ClientId = intervention.ClientId,
                ClientArticleId = intervention.ClientArticleId,
                TechnicianId = intervention.TechnicianId,
                ScheduledDate = intervention.ScheduledDate,
                ScheduledTimeSlot = intervention.ScheduledTimeSlot,
                Status = intervention.Status.ToString(),
                Description = intervention.Description,
                DiagnosticReport = intervention.DiagnosticReport,
                WorkPerformed = intervention.WorkPerformed,
                StartTime = intervention.StartTime,
                EndTime = intervention.EndTime,
                IsUnderWarranty = intervention.IsUnderWarranty,
                RequiresInvoice = intervention.RequiresInvoice,
                InvoiceId = intervention.InvoiceId,
                CreatedAt = intervention.CreatedAt,
                CompletedAt = intervention.CompletedAt,
                Invoice = intervention.Invoice != null ? new InvoiceDto
                {
                    Id = intervention.Invoice.Id,
                    InterventionId = intervention.Invoice.InterventionId,
                    InvoiceNumber = intervention.Invoice.InvoiceNumber,
                    LaborCost = intervention.Invoice.LaborCost,
                    PartsCost = intervention.Invoice.PartsCost,
                    TotalCost = intervention.Invoice.TotalCost,
                    TaxRate = intervention.Invoice.TaxRate,
                    TaxAmount = intervention.Invoice.TaxAmount,
                    TotalWithTax = intervention.Invoice.TotalWithTax,
                    Status = intervention.Invoice.Status.ToString(),
                    IssuedDate = intervention.Invoice.IssuedDate,
                    PaidDate = intervention.Invoice.PaidDate,
                    PaymentMethod = intervention.Invoice.PaymentMethod,
                    Notes = intervention.Invoice.Notes,
                    Items = intervention.Invoice.Items.Select(item => new InvoiceItemDto
                    {
                        Id = item.Id,
                        Description = item.Description,
                        Quantity = item.Quantity,
                        UnitPrice = item.UnitPrice,
                        TotalPrice = item.TotalPrice,
                        Type = item.Type
                    }).ToList()
                } : null
            };
        }
    }
}