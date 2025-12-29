using Article.API.Data;
using Article.API.DTOs;
using Microsoft.EntityFrameworkCore;

namespace Article.API.Services
{
    public class ArticleService : IArticleService
    {
        private readonly ArticleDbContext _context;
        private readonly ILogger<ArticleService> _logger;

        public ArticleService(ArticleDbContext context, ILogger<ArticleService> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<IEnumerable<ArticleDto>> GetAllArticles()
        {
            var articles = await _context.Articles
                .Where(a => a.IsActive)
                .OrderBy(a => a.Category)
                .ThenBy(a => a.Name)
                .ToListAsync();

            return articles.Select(MapToDto);
        }

        public async Task<IEnumerable<ArticleDto>> GetArticlesByCategory(string category)
        {
            var articles = await _context.Articles
                .Where(a => a.IsActive && a.Category == category)
                .OrderBy(a => a.Name)
                .ToListAsync();

            return articles.Select(MapToDto);
        }

        public async Task<ArticleDto?> GetArticleById(int id)
        {
            var article = await _context.Articles.FindAsync(id);
            return article != null ? MapToDto(article) : null;
        }

        public async Task<ArticleDto?> GetArticleByReference(string reference)
        {
            var article = await _context.Articles
                .FirstOrDefaultAsync(a => a.Reference == reference);
            return article != null ? MapToDto(article) : null;
        }

        public async Task<ArticleDto?> CreateArticle(CreateArticleDto dto)
        {
            try
            {
                // Vérifier si la référence existe déjà
                if (await _context.Articles.AnyAsync(a => a.Reference == dto.Reference))
                {
                    _logger.LogWarning($"Article avec la référence {dto.Reference} existe déjà");
                    return null;
                }

                var article = new Models.Article
                {
                    Reference = dto.Reference,
                    Name = dto.Name,
                    Category = dto.Category,
                    Description = dto.Description,
                    Price = dto.Price,
                    WarrantyMonths = dto.WarrantyMonths,
                    Brand = dto.Brand,
                    Model = dto.Model,
                    ImageUrl = dto.ImageUrl,
                    CreatedAt = DateTime.UtcNow,
                    IsActive = true
                };

                _context.Articles.Add(article);
                await _context.SaveChangesAsync();

                _logger.LogInformation($"Article créé: {article.Reference}");
                return MapToDto(article);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erreur lors de la création de l'article");
                return null;
            }
        }

        public async Task<ArticleDto?> UpdateArticle(int id, UpdateArticleDto dto)
        {
            try
            {
                var article = await _context.Articles.FindAsync(id);
                if (article == null)
                    return null;

                article.Name = dto.Name;
                article.Category = dto.Category;
                article.Description = dto.Description;
                article.Price = dto.Price;
                article.WarrantyMonths = dto.WarrantyMonths;
                article.Brand = dto.Brand;
                article.Model = dto.Model;
                article.ImageUrl = dto.ImageUrl;
                article.IsActive = dto.IsActive;

                await _context.SaveChangesAsync();
                _logger.LogInformation($"Article mis à jour: {article.Reference}");
                return MapToDto(article);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la mise à jour de l'article {id}");
                return null;
            }
        }

        public async Task<bool> DeleteArticle(int id)
        {
            try
            {
                var article = await _context.Articles.FindAsync(id);
                if (article == null)
                    return false;

                // Soft delete
                article.IsActive = false;
                await _context.SaveChangesAsync();
                _logger.LogInformation($"Article désactivé: {article.Reference}");
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la suppression de l'article {id}");
                return false;
            }
        }

        public async Task<IEnumerable<string>> GetCategories()
        {
            return await _context.Articles
                .Where(a => a.IsActive)
                .Select(a => a.Category)
                .Distinct()
                .OrderBy(c => c)
                .ToListAsync();
        }

        private static ArticleDto MapToDto(Models.Article article)
        {
            return new ArticleDto
            {
                Id = article.Id,
                Reference = article.Reference,
                Name = article.Name,
                Category = article.Category,
                Description = article.Description,
                Price = article.Price,
                WarrantyMonths = article.WarrantyMonths,
                Brand = article.Brand,
                Model = article.Model,
                CreatedAt = article.CreatedAt,
                IsActive = article.IsActive,
                ImageUrl = article.ImageUrl
            };
        }
    }
}