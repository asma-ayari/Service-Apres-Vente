using Article.API.DTOs;
using Article.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Article.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ClientArticlesController : ControllerBase
    {
        private readonly IClientArticleService _clientArticleService;
        private readonly ILogger<ClientArticlesController> _logger;

        public ClientArticlesController(
            IClientArticleService clientArticleService,
            ILogger<ClientArticlesController> logger)
        {
            _clientArticleService = clientArticleService;
            _logger = logger;
        }

        /// <summary>
        /// Ajouter un article pour un client
        /// </summary>
        [HttpPost("client/{clientId}")]
        public async Task<ActionResult<ClientArticleDto>> AddClientArticle(
            int clientId,
            [FromBody] CreateClientArticleDto dto)
        {
            try
            {
                var clientArticle = await _clientArticleService.AddClientArticle(clientId, dto);
                if (clientArticle == null)
                    return BadRequest(new { message = "Article non trouvé ou numéro de série déjà utilisé" });

                return CreatedAtAction(
                    nameof(GetClientArticle),
                    new { id = clientArticle.Id },
                    clientArticle);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erreur lors de l'ajout de l'article client");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Récupérer un article client par ID
        /// </summary>
        [HttpGet("{id}")]
        public async Task<ActionResult<ClientArticleDto>> GetClientArticle(int id)
        {
            try
            {
                var clientArticle = await _clientArticleService.GetClientArticleById(id);
                if (clientArticle == null)
                    return NotFound(new { message = "Article client non trouvé" });

                return Ok(clientArticle);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la récupération de l'article client {id}");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Récupérer tous les articles d'un client
        /// </summary>
        [HttpGet("client/{clientId}")]
        public async Task<ActionResult<IEnumerable<ClientArticleDto>>> GetClientArticles(int clientId)
        {
            try
            {
                var clientArticles = await _clientArticleService.GetClientArticles(clientId);
                return Ok(clientArticles);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la récupération des articles du client {clientId}");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Supprimer un article client
        /// </summary>
        [HttpDelete("{id}/client/{clientId}")]
        public async Task<ActionResult> DeleteClientArticle(int id, int clientId)
        {
            try
            {
                var result = await _clientArticleService.DeleteClientArticle(id, clientId);
                if (!result)
                    return NotFound(new { message = "Article client non trouvé" });

                return Ok(new { message = "Article client supprimé avec succès" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la suppression de l'article client {id}");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }
    }
}