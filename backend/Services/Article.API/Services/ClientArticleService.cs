using Article.API.Data;
using Article.API.DTOs;
using Article.API.Models;
using Microsoft.EntityFrameworkCore;

namespace Article.API.Services
{
    public class ClientArticleService : IClientArticleService
    {
        private readonly ArticleDbContext _context;
        private readonly ILogger<ClientArticleService> _logger;

        public ClientArticleService(ArticleDbContext context, ILogger<ClientArticleService> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<ClientArticleDto?> AddClientArticle(int clientId, CreateClientArticleDto dto)
        {
            try
            {
                // Vérifier si l'article existe
                var article = await _context.Articles.FindAsync(dto.ArticleId);
                if (article == null)
                {
                    _logger.LogWarning($"Article {dto.ArticleId} non trouvé");
                    return null;
                }

                // Vérifier si le numéro de série existe déjà
                if (await _context.ClientArticles.AnyAsync(ca => ca.SerialNumber == dto.SerialNumber))
                {
                    _logger.LogWarning($"Numéro de série {dto.SerialNumber} existe déjà");
                    return null;
                }

                var clientArticle = new ClientArticle
                {
                    ClientId = clientId,
                    ArticleId = dto.ArticleId,
                    PurchaseDate = dto.PurchaseDate,
                    SerialNumber = dto.SerialNumber,
                    InvoiceNumber = dto.InvoiceNumber,
                    Notes = dto.Notes,
                    CreatedAt = DateTime.UtcNow
                };

                _context.ClientArticles.Add(clientArticle);
                await _context.SaveChangesAsync();

                _logger.LogInformation($"Article client créé: {clientArticle.Id} pour client {clientId}");
                return await GetClientArticleById(clientArticle.Id);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erreur lors de l'ajout de l'article client");
                return null;
            }
        }

        public async Task<ClientArticleDto?> GetClientArticleById(int id)
        {
            var clientArticle = await _context.ClientArticles
                .Include(ca => ca.Article)
                .FirstOrDefaultAsync(ca => ca.Id == id);

            return clientArticle != null ? MapToDto(clientArticle) : null;
        }

        public async Task<IEnumerable<ClientArticleDto>> GetClientArticles(int clientId)
        {
            var clientArticles = await _context.ClientArticles
                .Include(ca => ca.Article)
                .Where(ca => ca.ClientId == clientId)
                .OrderByDescending(ca => ca.PurchaseDate)
                .ToListAsync();

            return clientArticles.Select(MapToDto);
        }

        public async Task<bool> DeleteClientArticle(int id, int clientId)
        {
            try
            {
                var clientArticle = await _context.ClientArticles
                    .FirstOrDefaultAsync(ca => ca.Id == id && ca.ClientId == clientId);

                if (clientArticle == null)
                    return false;

                _context.ClientArticles.Remove(clientArticle);
                await _context.SaveChangesAsync();
                _logger.LogInformation($"Article client {id} supprimé");
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la suppression de l'article client {id}");
                return false;
            }
        }

        private static ClientArticleDto MapToDto(ClientArticle clientArticle)
        {
            return new ClientArticleDto
            {
                Id = clientArticle.Id,
                ClientId = clientArticle.ClientId,
                PurchaseDate = clientArticle.PurchaseDate,
                SerialNumber = clientArticle.SerialNumber,
                InvoiceNumber = clientArticle.InvoiceNumber,
                Notes = clientArticle.Notes,
                IsUnderWarranty = clientArticle.IsUnderWarranty,
                WarrantyEndDate = clientArticle.WarrantyEndDate,
                Article = clientArticle.Article != null ? new ArticleDto
                {
                    Id = clientArticle.Article.Id,
                    Reference = clientArticle.Article.Reference,
                    Name = clientArticle.Article.Name,
                    Category = clientArticle.Article.Category,
                    Description = clientArticle.Article.Description,
                    Price = clientArticle.Article.Price,
                    WarrantyMonths = clientArticle.Article.WarrantyMonths,
                    Brand = clientArticle.Article.Brand,
                    Model = clientArticle.Article.Model,
                    CreatedAt = clientArticle.Article.CreatedAt,
                    IsActive = clientArticle.Article.IsActive,
                    ImageUrl = clientArticle.Article.ImageUrl
                } : null
            };
        }
    }
}