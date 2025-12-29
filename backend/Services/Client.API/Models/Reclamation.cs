namespace Client.API.Models
{
    public class Reclamation
    {
        public int Id { get; set; }
        public int ClientId { get; set; }
        public int ClientArticleId { get; set; } // Article du client concerné
        public string Title { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public ReclamationStatus Status { get; set; } = ReclamationStatus.EnAttente;
        public string? ResponseSAV { get; set; } // Réponse du responsable SAV
        public DateTime? ResponseDate { get; set; }
        public int? InterventionId { get; set; } // ID de l'intervention créée (si nécessaire)
    }

    public enum ReclamationStatus
    {
        EnAttente = 0,      // En attente de traitement
        EnCours = 1,        // En cours de traitement
        Resolue = 2,        // Résolue sans intervention
        InterventionCreee = 3, // Intervention technique créée
        Cloturee = 4        // Clôturée
    }
}