using Article.API.DTOs;

namespace Article.API.Services
{
    public interface IClientArticleService
    {
        Task<ClientArticleDto?> AddClientArticle(int clientId, CreateClientArticleDto dto);
        Task<ClientArticleDto?> GetClientArticleById(int id);
        Task<IEnumerable<ClientArticleDto>> GetClientArticles(int clientId);
        Task<bool> DeleteClientArticle(int id, int clientId);
    }
}