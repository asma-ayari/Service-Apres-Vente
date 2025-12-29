using Article.API.DTOs;

namespace Article.API.Services
{
    public interface IArticleService
    {
        Task<IEnumerable<ArticleDto>> GetAllArticles();
        Task<IEnumerable<ArticleDto>> GetArticlesByCategory(string category);
        Task<ArticleDto?> GetArticleById(int id);
        Task<ArticleDto?> GetArticleByReference(string reference);
        Task<ArticleDto?> CreateArticle(CreateArticleDto dto);
        Task<ArticleDto?> UpdateArticle(int id, UpdateArticleDto dto);
        Task<bool> DeleteArticle(int id);
        Task<IEnumerable<string>> GetCategories();
    }
}