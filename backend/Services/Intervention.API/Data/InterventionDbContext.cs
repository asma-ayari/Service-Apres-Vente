using Microsoft.EntityFrameworkCore;
using Intervention.API.Models;

namespace Intervention.API.Data
{
    public class InterventionDbContext : DbContext
    {
        public InterventionDbContext(DbContextOptions<InterventionDbContext> options) : base(options)
        {
        }

        public DbSet<Models.Intervention> Interventions { get; set; }
        public DbSet<Invoice> Invoices { get; set; }
        public DbSet<InvoiceItem> InvoiceItems { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Configuration de Intervention
            modelBuilder.Entity<Models.Intervention>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Description).IsRequired().HasMaxLength(1000);
                entity.Property(e => e.DiagnosticReport).HasMaxLength(2000);
                entity.Property(e => e.WorkPerformed).HasMaxLength(2000);
                entity.Property(e => e.ScheduledTimeSlot).HasMaxLength(50);
                entity.Property(e => e.Status).HasConversion<int>().IsRequired();

                // Relation avec Invoice
                entity.HasOne(e => e.Invoice)
                      .WithOne(i => i.Intervention)
                      .HasForeignKey<Invoice>(i => i.InterventionId)
                      .OnDelete(DeleteBehavior.Cascade);

                // Index pour recherche rapide
                entity.HasIndex(e => e.ClientId);
                entity.HasIndex(e => e.TechnicianId);
                entity.HasIndex(e => e.Status);
                entity.HasIndex(e => e.ScheduledDate);
                entity.HasIndex(e => e.ReclamationId);
            });

            // Configuration de Invoice
            modelBuilder.Entity<Invoice>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.HasIndex(e => e.InvoiceNumber).IsUnique();
                entity.Property(e => e.InvoiceNumber).IsRequired().HasMaxLength(50);
                entity.Property(e => e.LaborCost).HasPrecision(18, 2);
                entity.Property(e => e.PartsCost).HasPrecision(18, 2);
                entity.Property(e => e.TotalCost).HasPrecision(18, 2);
                entity.Property(e => e.TaxRate).HasPrecision(5, 2);
                entity.Property(e => e.TaxAmount).HasPrecision(18, 2);
                entity.Property(e => e.TotalWithTax).HasPrecision(18, 2);
                entity.Property(e => e.Status).HasConversion<int>().IsRequired();
                entity.Property(e => e.PaymentMethod).HasMaxLength(50);
                entity.Property(e => e.Notes).HasMaxLength(1000);

                // Relation avec InvoiceItems
                entity.HasMany(e => e.Items)
                      .WithOne(i => i.Invoice)
                      .HasForeignKey(i => i.InvoiceId)
                      .OnDelete(DeleteBehavior.Cascade);
            });

            // Configuration de InvoiceItem
            modelBuilder.Entity<InvoiceItem>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Description).IsRequired().HasMaxLength(500);
                entity.Property(e => e.Type).IsRequired().HasMaxLength(20);
                entity.Property(e => e.UnitPrice).HasPrecision(18, 2);
                entity.Property(e => e.TotalPrice).HasPrecision(18, 2);
            });
        }
    }
}