using Microsoft.EntityFrameworkCore;
using Article.API.Models;

namespace Article.API.Data
{
    public class ArticleDbContext : DbContext
    {
        public ArticleDbContext(DbContextOptions<ArticleDbContext> options) : base(options)
        {
        }

        public DbSet<Models.Article> Articles { get; set; }
        public DbSet<ClientArticle> ClientArticles { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configuration de Article
            modelBuilder.Entity<Models.Article>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasIndex(e => e.Reference).IsUnique();
                entity.Property(e => e.Reference).IsRequired().HasMaxLength(50);
                entity.Property(e => e.Name).IsRequired().HasMaxLength(200);
                entity.Property(e => e.Category).IsRequired().HasMaxLength(50);
                entity.Property(e => e.Description).HasMaxLength(1000);
                entity.Property(e => e.Brand).IsRequired().HasMaxLength(100);
                entity.Property(e => e.Model).IsRequired().HasMaxLength(100);
                entity.Property(e => e.Price).HasPrecision(18, 2);
                entity.Property(e => e.ImageUrl).HasMaxLength(500);
            });

            // Configuration de ClientArticle
            modelBuilder.Entity<ClientArticle>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasOne(e => e.Article)
                      .WithMany()
                      .HasForeignKey(e => e.ArticleId)
                      .OnDelete(DeleteBehavior.Restrict);
                entity.HasIndex(e => e.SerialNumber).IsUnique();
                entity.Property(e => e.SerialNumber).IsRequired().HasMaxLength(100);
                entity.Property(e => e.InvoiceNumber).HasMaxLength(100);
                entity.Property(e => e.Notes).HasMaxLength(500);

                // Index pour recherche rapide
                entity.HasIndex(e => e.ClientId);
                entity.HasIndex(e => e.PurchaseDate);
            });

            // Seed Data - Articles de démonstration
            modelBuilder.Entity<Models.Article>().HasData(
                new Models.Article
                {
                    Id = 1,
                    Reference = "SAN-ROB-001",
                    Name = "Robinet Mitigeur Cuisine Chrome",
                    Category = "Sanitaire",
                    Description = "Robinet mitigeur pour cuisine en acier inoxydable chromé, bec haut pivotant 360°",
                    Price = 150.00m,
                    WarrantyMonths = 24,
                    Brand = "Grohe",
                    Model = "Eurosmart",
                    CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                    IsActive = true
                },
                new Models.Article
                {
                    Id = 2,
                    Reference = "CHAUF-CHAUD-001",
                    Name = "Chaudière Gaz Murale Condensation",
                    Category = "Chauffage",
                    Description = "Chaudière à gaz murale à condensation 24kW, rendement 94%, écran LCD",
                    Price = 2500.00m,
                    WarrantyMonths = 36,
                    Brand = "Vaillant",
                    Model = "EcoTEC Plus",
                    CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                    IsActive = true
                },
                new Models.Article
                {
                    Id = 3,
                    Reference = "SAN-LAV-001",
                    Name = "Lavabo Suspendu Céramique Blanc",
                    Category = "Sanitaire",
                    Description = "Lavabo suspendu en céramique blanche, dimensions 60x45cm, avec trop-plein",
                    Price = 220.00m,
                    WarrantyMonths = 12,
                    Brand = "Ideal Standard",
                    Model = "Connect",
                    CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                    IsActive = true
                },
                new Models.Article
                {
                    Id = 4,
                    Reference = "CHAUF-RAD-001",
                    Name = "Radiateur Aluminium Blanc",
                    Category = "Chauffage",
                    Description = "Radiateur en aluminium blanc 10 éléments, hauteur 60cm, puissance 1400W",
                    Price = 380.00m,
                    WarrantyMonths = 24,
                    Brand = "Ferroli",
                    Model = "Europa",
                    CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                    IsActive = true
                },
                new Models.Article
                {
                    Id = 5,
                    Reference = "SAN-DOUCH-001",
                    Name = "Colonne de Douche Thermostatique",
                    Category = "Sanitaire",
                    Description = "Colonne de douche complète avec mitigeur thermostatique, douchette et pommeau de tête",
                    Price = 450.00m,
                    WarrantyMonths = 36,
                    Brand = "Hansgrohe",
                    Model = "Crometta",
                    CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                    IsActive = true
                },
                new Models.Article
                {
                    Id = 6,
                    Reference = "CHAUF-THERMO-001",
                    Name = "Thermostat Programmable Digital",
                    Category = "Chauffage",
                    Description = "Thermostat d'ambiance programmable digital, 7 jours, écran tactile",
                    Price = 95.00m,
                    WarrantyMonths = 24,
                    Brand = "Honeywell",
                    Model = "T6",
                    CreatedAt = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                    IsActive = true
                }
            );
        }
    }
}