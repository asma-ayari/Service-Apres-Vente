using Client.API.DTOs;
using Client.API.Models;
using Client.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Client.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ReclamationsController : ControllerBase
    {
        private readonly IReclamationService _reclamationService;
        private readonly IClientInfoService _clientInfoService;
        private readonly ILogger<ReclamationsController> _logger;

        public ReclamationsController(
            IReclamationService reclamationService,
            IClientInfoService clientInfoService,
            ILogger<ReclamationsController> logger)
        {
            _reclamationService = reclamationService;
            _clientInfoService = clientInfoService;
            _logger = logger;
        }

        /// <summary>
        /// Créer une nouvelle réclamation (Client uniquement)
        /// </summary>
        [HttpPost]
        [Authorize(Roles = "Client")]
        public async Task<ActionResult<ReclamationDto>> CreateReclamation([FromBody] CreateReclamationDto dto)
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
                if (userIdClaim == null)
                    return Unauthorized();

                var userId = int.Parse(userIdClaim.Value);

                // Récupérer le ClientInfo
                var clientInfo = await _clientInfoService.GetClientInfoByUserId(userId);
                if (clientInfo == null)
                    return BadRequest(new { message = "Informations client non trouvées. Veuillez compléter votre profil." });

                var result = await _reclamationService.CreateReclamation(clientInfo.Id, dto);

                if (result == null)
                    return BadRequest(new { message = "Erreur lors de la création de la réclamation" });

                return CreatedAtAction(nameof(GetReclamation), new { id = result.Id }, result);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erreur lors de la création de la réclamation");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Récupérer une réclamation par ID
        /// </summary>
        [HttpGet("{id}")]
        public async Task<ActionResult<ReclamationDto>> GetReclamation(int id)
        {
            try
            {
                var reclamation = await _reclamationService.GetReclamationById(id);

                if (reclamation == null)
                    return NotFound();

                // Vérifier les permissions
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
                var role = User.FindFirst(ClaimTypes.Role)?.Value;

                if (role != "ResponsableSAV")
                {
                    var userId = int.Parse(userIdClaim!.Value);
                    var clientInfo = await _clientInfoService.GetClientInfoByUserId(userId);

                    if (clientInfo == null || reclamation.ClientId != clientInfo.Id)
                        return Forbid();
                }

                return Ok(reclamation);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la récupération de la réclamation {id}");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Récupérer toutes les réclamations du client connecté
        /// </summary>
        [HttpGet("my-reclamations")]
        [Authorize(Roles = "Client")]
        public async Task<ActionResult<IEnumerable<ReclamationDto>>> GetMyReclamations()
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
                if (userIdClaim == null)
                    return Unauthorized();

                var userId = int.Parse(userIdClaim.Value);
                var clientInfo = await _clientInfoService.GetClientInfoByUserId(userId);

                if (clientInfo == null)
                    return Ok(new List<ReclamationDto>());

                var reclamations = await _reclamationService.GetClientReclamations(clientInfo.Id);
                return Ok(reclamations);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erreur lors de la récupération des réclamations");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Récupérer toutes les réclamations (ResponsableSAV uniquement)
        /// </summary>
        [HttpGet]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<ActionResult<IEnumerable<ReclamationDto>>> GetAllReclamations()
        {
            try
            {
                var reclamations = await _reclamationService.GetAllReclamations();
                return Ok(reclamations);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erreur lors de la récupération des réclamations");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Récupérer les réclamations par statut (ResponsableSAV uniquement)
        /// </summary>
        [HttpGet("status/{status}")]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<ActionResult<IEnumerable<ReclamationDto>>> GetReclamationsByStatus(ReclamationStatus status)
        {
            try
            {
                var reclamations = await _reclamationService.GetReclamationsByStatus(status);
                return Ok(reclamations);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la récupération des réclamations par statut {status}");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Mettre à jour le statut d'une réclamation (ResponsableSAV uniquement)
        /// </summary>
        [HttpPut("{id}/status")]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<ActionResult> UpdateReclamationStatus(int id, [FromBody] UpdateReclamationStatusDto dto)
        {
            try
            {
                var result = await _reclamationService.UpdateReclamationStatus(id, dto);

                if (!result)
                    return NotFound(new { message = "Réclamation non trouvée" });

                return Ok(new { message = "Statut mis à jour avec succès" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la mise à jour du statut de la réclamation {id}");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Supprimer une réclamation (ResponsableSAV uniquement)
        /// </summary>
        [HttpDelete("{id}")]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<ActionResult> DeleteReclamation(int id)
        {
            try
            {
                var result = await _reclamationService.DeleteReclamation(id);

                if (!result)
                    return NotFound(new { message = "Réclamation non trouvée" });

                return Ok(new { message = "Réclamation supprimée avec succès" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la suppression de la réclamation {id}");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }
    }
}