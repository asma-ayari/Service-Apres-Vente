using Article.API.DTOs;
using Article.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Article.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ArticlesController : ControllerBase
    {
        private readonly IArticleService _articleService;
        private readonly ILogger<ArticlesController> _logger;

        public ArticlesController(IArticleService articleService, ILogger<ArticlesController> logger)
        {
            _articleService = articleService;
            _logger = logger;
        }

        /// <summary>
        /// Récupérer tous les articles actifs
        /// </summary>
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ArticleDto>>> GetAllArticles()
        {
            try
            {
                var articles = await _articleService.GetAllArticles();
                return Ok(articles);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erreur lors de la récupération des articles");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Récupérer un article par ID
        /// </summary>
        [HttpGet("{id}")]
        public async Task<ActionResult<ArticleDto>> GetArticle(int id)
        {
            try
            {
                var article = await _articleService.GetArticleById(id);
                if (article == null)
                    return NotFound(new { message = "Article non trouvé" });

                return Ok(article);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la récupération de l'article {id}");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Récupérer un article par référence
        /// </summary>
        [HttpGet("reference/{reference}")]
        public async Task<ActionResult<ArticleDto>> GetArticleByReference(string reference)
        {
            try
            {
                var article = await _articleService.GetArticleByReference(reference);
                if (article == null)
                    return NotFound(new { message = "Article non trouvé" });

                return Ok(article);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la récupération de l'article {reference}");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Récupérer les articles par catégorie
        /// </summary>
        [HttpGet("category/{category}")]
        public async Task<ActionResult<IEnumerable<ArticleDto>>> GetArticlesByCategory(string category)
        {
            try
            {
                var articles = await _articleService.GetArticlesByCategory(category);
                return Ok(articles);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la récupération des articles de catégorie {category}");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Récupérer toutes les catégories
        /// </summary>
        [HttpGet("categories")]
        public async Task<ActionResult<IEnumerable<string>>> GetCategories()
        {
            try
            {
                var categories = await _articleService.GetCategories();
                return Ok(categories);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erreur lors de la récupération des catégories");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Créer un nouvel article (ResponsableSAV uniquement)
        /// </summary>
        [HttpPost]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<ActionResult<ArticleDto>> CreateArticle([FromBody] CreateArticleDto dto)
        {
            try
            {
                var article = await _articleService.CreateArticle(dto);
                if (article == null)
                    return BadRequest(new { message = "La référence existe déjà ou erreur de création" });

                return CreatedAtAction(nameof(GetArticle), new { id = article.Id }, article);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erreur lors de la création de l'article");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Mettre à jour un article (ResponsableSAV uniquement)
        /// </summary>
        [HttpPut("{id}")]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<ActionResult<ArticleDto>> UpdateArticle(int id, [FromBody] UpdateArticleDto dto)
        {
            try
            {
                var article = await _articleService.UpdateArticle(id, dto);
                if (article == null)
                    return NotFound(new { message = "Article non trouvé" });

                return Ok(article);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la mise à jour de l'article {id}");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Supprimer (désactiver) un article (ResponsableSAV uniquement)
        /// </summary>
        [HttpDelete("{id}")]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<ActionResult> DeleteArticle(int id)
        {
            try
            {
                var result = await _articleService.DeleteArticle(id);
                if (!result)
                    return NotFound(new { message = "Article non trouvé" });

                return Ok(new { message = "Article désactivé avec succès" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la suppression de l'article {id}");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }
    }
}