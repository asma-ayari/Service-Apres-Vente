using Intervention.API.DTOs;
using Intervention.API.Models;
using Intervention.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Intervention.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class InterventionsController : ControllerBase
    {
        private readonly IInterventionService _interventionService;
        private readonly ILogger<InterventionsController> _logger;

        public InterventionsController(
            IInterventionService interventionService,
            ILogger<InterventionsController> logger)
        {
            _interventionService = interventionService;
            _logger = logger;
        }

        /// <summary>
        /// Créer une nouvelle intervention (ResponsableSAV uniquement)
        /// </summary>
        [HttpPost]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<ActionResult<InterventionDto>> CreateIntervention([FromBody] CreateInterventionDto dto)
        {
            try
            {
                var intervention = await _interventionService.CreateIntervention(dto);
                if (intervention == null)
                    return BadRequest(new { message = "Erreur lors de la création de l'intervention" });

                return CreatedAtAction(nameof(GetIntervention), new { id = intervention.Id }, intervention);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erreur lors de la création de l'intervention");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Récupérer une intervention par ID
        /// </summary>
        [HttpGet("{id}")]
        public async Task<ActionResult<InterventionDto>> GetIntervention(int id)
        {
            try
            {
                var intervention = await _interventionService.GetInterventionById(id);
                if (intervention == null)
                    return NotFound(new { message = "Intervention non trouvée" });

                return Ok(intervention);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la récupération de l'intervention {id}");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Récupérer toutes les interventions (ResponsableSAV uniquement)
        /// </summary>
        [HttpGet]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<ActionResult<IEnumerable<InterventionDto>>> GetAllInterventions()
        {
            try
            {
                var interventions = await _interventionService.GetAllInterventions();
                return Ok(interventions);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erreur lors de la récupération des interventions");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Récupérer les interventions d'un client
        /// </summary>
        [HttpGet("client/{clientId}")]
        public async Task<ActionResult<IEnumerable<InterventionDto>>> GetClientInterventions(int clientId)
        {
            try
            {
                var interventions = await _interventionService.GetInterventionsByClient(clientId);
                return Ok(interventions);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la récupération des interventions du client {clientId}");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Récupérer les interventions d'un technicien
        /// </summary>
        [HttpGet("technician/{technicianId}")]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<ActionResult<IEnumerable<InterventionDto>>> GetTechnicianInterventions(int technicianId)
        {
            try
            {
                var interventions = await _interventionService.GetInterventionsByTechnician(technicianId);
                return Ok(interventions);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la récupération des interventions du technicien {technicianId}");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Récupérer les interventions par statut
        /// </summary>
        [HttpGet("status/{status}")]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<ActionResult<IEnumerable<InterventionDto>>> GetInterventionsByStatus(InterventionStatus status)
        {
            try
            {
                var interventions = await _interventionService.GetInterventionsByStatus(status);
                return Ok(interventions);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la récupération des interventions par statut {status}");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Mettre à jour le statut d'une intervention
        /// </summary>
        [HttpPut("{id}/status")]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<ActionResult> UpdateInterventionStatus(int id, [FromBody] UpdateInterventionStatusDto dto)
        {
            try
            {
                var result = await _interventionService.UpdateInterventionStatus(id, dto);
                if (!result)
                    return NotFound(new { message = "Intervention non trouvée" });

                return Ok(new { message = "Statut mis à jour avec succès" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la mise à jour de l'intervention {id}");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Supprimer une intervention
        /// </summary>
        [HttpDelete("{id}")]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<ActionResult> DeleteIntervention(int id)
        {
            try
            {
                var result = await _interventionService.DeleteIntervention(id);
                if (!result)
                    return NotFound(new { message = "Intervention non trouvée" });

                return Ok(new { message = "Intervention supprimée avec succès" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la suppression de l'intervention {id}");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }
    }
}