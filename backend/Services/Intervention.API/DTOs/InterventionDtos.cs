using Intervention.API.Models;

namespace Intervention.API.DTOs
{
    public class CreateInterventionDto
    {
        public int ReclamationId { get; set; }
        public int ClientId { get; set; }
        public int ClientArticleId { get; set; }
        public int TechnicianId { get; set; }
        public DateTime ScheduledDate { get; set; }
        public string? ScheduledTimeSlot { get; set; }
        public string Description { get; set; } = string.Empty;
        public bool IsUnderWarranty { get; set; }
    }

    public class UpdateInterventionStatusDto
    {
        public InterventionStatus Status { get; set; }
        public string? DiagnosticReport { get; set; }
        public string? WorkPerformed { get; set; }
        public DateTime? StartTime { get; set; }
        public DateTime? EndTime { get; set; }
    }

    public class InterventionDto
    {
        public int Id { get; set; }
        public int ReclamationId { get; set; }
        public int ClientId { get; set; }
        public int ClientArticleId { get; set; }
        public int TechnicianId { get; set; }
        public DateTime ScheduledDate { get; set; }
        public string? ScheduledTimeSlot { get; set; }
        public string Status { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string? DiagnosticReport { get; set; }
        public string? WorkPerformed { get; set; }
        public DateTime? StartTime { get; set; }
        public DateTime? EndTime { get; set; }
        public bool IsUnderWarranty { get; set; }
        public bool RequiresInvoice { get; set; }
        public int? InvoiceId { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? CompletedAt { get; set; }

        // Informations supplémentaires
        public TechnicianDto? Technician { get; set; }
        public InvoiceDto? Invoice { get; set; }
    }

    public class TechnicianDto
    {
        public int Id { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
    }
}