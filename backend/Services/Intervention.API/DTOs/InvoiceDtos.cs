using Intervention.API.Models;

namespace Intervention.API.DTOs
{
    public class CreateInvoiceDto
    {
        public int InterventionId { get; set; }
        public decimal LaborCost { get; set; }
        public List<CreateInvoiceItemDto> Items { get; set; } = new List<CreateInvoiceItemDto>();
        public string? Notes { get; set; }
    }

    public class CreateInvoiceItemDto
    {
        public string Description { get; set; } = string.Empty;
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public string Type { get; set; } = "Part"; // "Labor" ou "Part"
    }

    public class UpdateInvoiceStatusDto
    {
        public InvoiceStatus Status { get; set; }
        public string? PaymentMethod { get; set; }
    }

    public class InvoiceDto
    {
        public int Id { get; set; }
        public int InterventionId { get; set; }
        public string InvoiceNumber { get; set; } = string.Empty;
        public decimal LaborCost { get; set; }
        public decimal PartsCost { get; set; }
        public decimal TotalCost { get; set; }
        public decimal TaxRate { get; set; }
        public decimal TaxAmount { get; set; }
        public decimal TotalWithTax { get; set; }
        public string Status { get; set; } = string.Empty;
        public DateTime IssuedDate { get; set; }
        public DateTime? PaidDate { get; set; }
        public string? PaymentMethod { get; set; }
        public string? Notes { get; set; }
        public List<InvoiceItemDto> Items { get; set; } = new List<InvoiceItemDto>();
    }

    public class InvoiceItemDto
    {
        public int Id { get; set; }
        public string Description { get; set; } = string.Empty;
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public decimal TotalPrice { get; set; }
        public string Type { get; set; } = string.Empty;
    }
}