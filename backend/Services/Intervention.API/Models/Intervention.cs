namespace Intervention.API.Models
{
    public class Intervention
    {
        public int Id { get; set; }
        public int ReclamationId { get; set; } // Référence à la réclamation
        public int ClientId { get; set; }
        public int ClientArticleId { get; set; }
        public int TechnicianId { get; set; } // ID du technicien (User)

        public DateTime ScheduledDate { get; set; }
        public string? ScheduledTimeSlot { get; set; } // Ex: "09:00-12:00"
        public InterventionStatus Status { get; set; } = InterventionStatus.Planifiee;

        public string Description { get; set; } = string.Empty;
        public string? DiagnosticReport { get; set; } // Rapport du diagnostic
        public string? WorkPerformed { get; set; } // Travaux effectués

        public DateTime? StartTime { get; set; }
        public DateTime? EndTime { get; set; }

        public bool IsUnderWarranty { get; set; } // Sous garantie ou non
        public bool RequiresInvoice { get; set; } // Nécessite une facturation

        public int? InvoiceId { get; set; } // Référence à la facture si applicable

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? CompletedAt { get; set; }

        // Navigation property
        public Invoice? Invoice { get; set; }
    }

    public enum InterventionStatus
    {
        Planifiee = 0,      // Planifiée
        EnCours = 1,        // En cours
        Terminee = 2,       // Terminée
        Annulee = 3         // Annulée
    }
}