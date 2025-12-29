using Client.API.Models;

namespace Client.API.DTOs
{
    public class CreateReclamationDto
    {
        public int ClientArticleId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
    }

    public class ReclamationDto
    {
        public int Id { get; set; }
        public int ClientId { get; set; }
        public int ClientArticleId { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public string Status { get; set; } = string.Empty;
        public string? ResponseSAV { get; set; }
        public DateTime? ResponseDate { get; set; }
        public int? InterventionId { get; set; }

        // Informations supplémentaires
        public ClientInfoDto? Client { get; set; }
        public ArticleInfoDto? Article { get; set; }
    }

    public class UpdateReclamationStatusDto
    {
        public ReclamationStatus Status { get; set; }
        public string? ResponseSAV { get; set; }
        public int? InterventionId { get; set; }
    }

    public class ClientInfoDto
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public string PostalCode { get; set; } = string.Empty;
    }

    public class CreateClientInfoDto
    {
        public string Address { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public string PostalCode { get; set; } = string.Empty;
    }

    public class ArticleInfoDto
    {
        public int Id { get; set; }
        public string Reference { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Category { get; set; } = string.Empty;
        public DateTime PurchaseDate { get; set; }
        public string SerialNumber { get; set; } = string.Empty;
        public bool IsUnderWarranty { get; set; }
    }
}