namespace Article.API.Models
{
    public class ClientArticle
    {
        public int Id { get; set; }
        public int ClientId { get; set; } // Référence au client dans Client.API
        public int ArticleId { get; set; }
        public DateTime PurchaseDate { get; set; }
        public string SerialNumber { get; set; } = string.Empty;
        public string? InvoiceNumber { get; set; }
        public string? Notes { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation property
        public Article? Article { get; set; }

        // Propriété calculée pour vérifier si l'article est sous garantie
        public bool IsUnderWarranty
        {
            get
            {
                if (Article == null) return false;
                var warrantyEndDate = PurchaseDate.AddMonths(Article.WarrantyMonths);
                return DateTime.UtcNow <= warrantyEndDate;
            }
        }

        // Date de fin de garantie
        public DateTime WarrantyEndDate
        {
            get
            {
                if (Article == null) return PurchaseDate;
                return PurchaseDate.AddMonths(Article.WarrantyMonths);
            }
        }
    }
}