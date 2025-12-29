using Client.API.DTOs;
using Client.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Client.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ClientInfoController : ControllerBase
    {
        private readonly IClientInfoService _clientInfoService;
        private readonly ILogger<ClientInfoController> _logger;

        public ClientInfoController(
            IClientInfoService clientInfoService,
            ILogger<ClientInfoController> logger)
        {
            _clientInfoService = clientInfoService;
            _logger = logger;
        }

        /// <summary>
        /// Créer ou compléter les informations du client
        /// </summary>
        [HttpPost]
        [Authorize(Roles = "Client")]
        public async Task<ActionResult> CreateClientInfo([FromBody] CreateClientInfoDto dto)
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
                if (userIdClaim == null)
                    return Unauthorized();

                var userId = int.Parse(userIdClaim.Value);
                var result = await _clientInfoService.CreateClientInfo(userId, dto);

                if (result == null)
                    return BadRequest(new { message = "Les informations client existent déjà" });

                return Ok(new { message = "Informations enregistrées avec succès", clientInfo = result });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erreur lors de la création des informations client");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Récupérer les informations du client connecté
        /// </summary>
        [HttpGet("my-info")]
        public async Task<ActionResult> GetMyInfo()
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
                if (userIdClaim == null)
                    return Unauthorized();

                var userId = int.Parse(userIdClaim.Value);
                var clientInfo = await _clientInfoService.GetClientInfoByUserId(userId);

                if (clientInfo == null)
                    return NotFound(new { message = "Informations client non trouvées" });

                return Ok(clientInfo);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erreur lors de la récupération des informations client");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Mettre à jour les informations du client
        /// </summary>
        [HttpPut]
        [Authorize(Roles = "Client")]
        public async Task<ActionResult> UpdateClientInfo([FromBody] CreateClientInfoDto dto)
        {
            try
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier);
                if (userIdClaim == null)
                    return Unauthorized();

                var userId = int.Parse(userIdClaim.Value);
                var result = await _clientInfoService.UpdateClientInfo(userId, dto);

                if (!result)
                    return NotFound(new { message = "Informations client non trouvées" });

                return Ok(new { message = "Informations mises à jour avec succès" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erreur lors de la mise à jour des informations client");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Récupérer les informations d'un client par ID (ResponsableSAV uniquement)
        /// </summary>
        [HttpGet("{id}")]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<ActionResult> GetClientInfo(int id)
        {
            try
            {
                var clientInfo = await _clientInfoService.GetClientInfoById(id);

                if (clientInfo == null)
                    return NotFound(new { message = "Client non trouvé" });

                return Ok(clientInfo);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la récupération du client {id}");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }
    }
}