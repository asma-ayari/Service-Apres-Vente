namespace Article.API.DTOs
{
    public class CreateArticleDto
    {
        public string Reference { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int WarrantyMonths { get; set; }
        public string Brand { get; set; } = string.Empty;
        public string Model { get; set; } = string.Empty;
        public string? ImageUrl { get; set; }
    }

    public class UpdateArticleDto
    {
        public string Name { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int WarrantyMonths { get; set; }
        public string Brand { get; set; } = string.Empty;
        public string Model { get; set; } = string.Empty;
        public string? ImageUrl { get; set; }
        public bool IsActive { get; set; }
    }

    public class ArticleDto
    {
        public int Id { get; set; }
        public string Reference { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int WarrantyMonths { get; set; }
        public string Brand { get; set; } = string.Empty;
        public string Model { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public bool IsActive { get; set; }
        public string? ImageUrl { get; set; }
    }

    public class CreateClientArticleDto
    {
        public int ArticleId { get; set; }
        public DateTime PurchaseDate { get; set; }
        public string SerialNumber { get; set; } = string.Empty;
        public string? InvoiceNumber { get; set; }
        public string? Notes { get; set; }
    }

    public class ClientArticleDto
    {
        public int Id { get; set; }
        public int ClientId { get; set; }
        public DateTime PurchaseDate { get; set; }
        public string SerialNumber { get; set; } = string.Empty;
        public string? InvoiceNumber { get; set; }
        public string? Notes { get; set; }
        public bool IsUnderWarranty { get; set; }
        public DateTime WarrantyEndDate { get; set; }
        public ArticleDto? Article { get; set; }
    }
}