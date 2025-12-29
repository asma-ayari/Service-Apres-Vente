namespace Intervention.API.Models
{
    public class Invoice
    {
        public int Id { get; set; }
        public int InterventionId { get; set; }
        public string InvoiceNumber { get; set; } = string.Empty;

        public decimal LaborCost { get; set; } // Coût main d'œuvre
        public decimal PartsCost { get; set; } // Coût des pièces
        public decimal TotalCost { get; set; } // Total

        public decimal TaxRate { get; set; } = 19m; // TVA (19% en Tunisie)
        public decimal TaxAmount { get; set; }
        public decimal TotalWithTax { get; set; }

        public InvoiceStatus Status { get; set; } = InvoiceStatus.EnAttente;
        public DateTime IssuedDate { get; set; } = DateTime.UtcNow;
        public DateTime? PaidDate { get; set; }
        public string? PaymentMethod { get; set; }

        public string? Notes { get; set; }

        // Navigation property
        public Intervention? Intervention { get; set; }
        public List<InvoiceItem> Items { get; set; } = new List<InvoiceItem>();
    }

    public enum InvoiceStatus
    {
        EnAttente = 0,   // En attente de paiement
        Payee = 1,       // Payée
        Annulee = 2      // Annulée
    }

    public class InvoiceItem
    {
        public int Id { get; set; }
        public int InvoiceId { get; set; }

        public string Description { get; set; } = string.Empty;
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal TotalPrice { get; set; }
        public string Type { get; set; } = string.Empty; // "Labor" ou "Part"

        // Navigation property
        public Invoice? Invoice { get; set; }
    }
}