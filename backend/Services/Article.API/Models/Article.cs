namespace Article.API.Models
{
    public class Article
    {
        public int Id { get; set; }
        public string Reference { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty; // Sanitaire ou Chauffage
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int WarrantyMonths { get; set; } // Durée de garantie en mois
        public string Brand { get; set; } = string.Empty; // Marque
        public string Model { get; set; } = string.Empty; // Modèle
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public bool IsActive { get; set; } = true;
        public string? ImageUrl { get; set; }
    }
}