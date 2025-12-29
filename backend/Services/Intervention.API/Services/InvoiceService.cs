using Intervention.API.Data;
using Intervention.API.DTOs;
using Intervention.API.Models;
using Microsoft.EntityFrameworkCore;

namespace Intervention.API.Services
{
    public class InvoiceService : IInvoiceService
    {
        private readonly InterventionDbContext _context;
        private readonly ILogger<InvoiceService> _logger;

        public InvoiceService(InterventionDbContext context, ILogger<InvoiceService> logger)
        {
            _context = context;
            _logger = logger;
        }

        public async Task<InvoiceDto?> CreateInvoice(CreateInvoiceDto dto)
        {
            try
            {
                // Vérifier si l'intervention existe
                var intervention = await _context.Interventions.FindAsync(dto.InterventionId);
                if (intervention == null)
                {
                    _logger.LogWarning($"Intervention {dto.InterventionId} non trouvée");
                    return null;
                }

                // Vérifier si une facture existe déjà
                if (await _context.Invoices.AnyAsync(i => i.InterventionId == dto.InterventionId))
                {
                    _logger.LogWarning($"Une facture existe déjà pour l'intervention {dto.InterventionId}");
                    return null;
                }

                // Calculer le coût des pièces
                decimal partsCost = dto.Items.Sum(item => item.Quantity * item.UnitPrice);

                // Calculer le total
                decimal totalCost = dto.LaborCost + partsCost;

                // Calculer la TVA (19% en Tunisie)
                decimal taxRate = 19m;
                decimal taxAmount = totalCost * (taxRate / 100);
                decimal totalWithTax = totalCost + taxAmount;

                // Générer un numéro de facture unique
                string invoiceNumber = await GenerateInvoiceNumber();

                var invoice = new Invoice
                {
                    InterventionId = dto.InterventionId,
                    InvoiceNumber = invoiceNumber,
                    LaborCost = dto.LaborCost,
                    PartsCost = partsCost,
                    TotalCost = totalCost,
                    TaxRate = taxRate,
                    TaxAmount = taxAmount,
                    TotalWithTax = totalWithTax,
                    Status = InvoiceStatus.EnAttente,
                    IssuedDate = DateTime.UtcNow,
                    Notes = dto.Notes
                };

                _context.Invoices.Add(invoice);
                await _context.SaveChangesAsync();

                // Ajouter les items
                foreach (var itemDto in dto.Items)
                {
                    var item = new InvoiceItem
                    {
                        InvoiceId = invoice.Id,
                        Description = itemDto.Description,
                        Quantity = itemDto.Quantity,
                        UnitPrice = itemDto.UnitPrice,
                        TotalPrice = itemDto.Quantity * itemDto.UnitPrice,
                        Type = itemDto.Type
                    };
                    _context.InvoiceItems.Add(item);
                }

                // Mettre à jour l'intervention
                intervention.InvoiceId = invoice.Id;
                await _context.SaveChangesAsync();

                _logger.LogInformation($"Facture créée: {invoice.InvoiceNumber}");
                return await GetInvoiceById(invoice.Id);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erreur lors de la création de la facture");
                return null;
            }
        }

        public async Task<InvoiceDto?> GetInvoiceById(int id)
        {
            var invoice = await _context.Invoices
                .Include(i => i.Items)
                .FirstOrDefaultAsync(i => i.Id == id);

            return invoice != null ? MapToDto(invoice) : null;
        }

        public async Task<InvoiceDto?> GetInvoiceByIntervention(int interventionId)
        {
            var invoice = await _context.Invoices
                .Include(i => i.Items)
                .FirstOrDefaultAsync(i => i.InterventionId == interventionId);

            return invoice != null ? MapToDto(invoice) : null;
        }

        public async Task<IEnumerable<InvoiceDto>> GetAllInvoices()
        {
            var invoices = await _context.Invoices
                .Include(i => i.Items)
                .OrderByDescending(i => i.IssuedDate)
                .ToListAsync();

            return invoices.Select(MapToDto);
        }

        public async Task<bool> UpdateInvoiceStatus(int id, UpdateInvoiceStatusDto dto)
        {
            try
            {
                var invoice = await _context.Invoices.FindAsync(id);
                if (invoice == null)
                    return false;

                invoice.Status = dto.Status;

                if (dto.Status == InvoiceStatus.Payee)
                {
                    invoice.PaidDate = DateTime.UtcNow;
                    invoice.PaymentMethod = dto.PaymentMethod;
                }

                await _context.SaveChangesAsync();
                _logger.LogInformation($"Facture {id} mise à jour: {dto.Status}");
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la mise à jour de la facture {id}");
                return false;
            }
        }

        private async Task<string> GenerateInvoiceNumber()
        {
            var year = DateTime.Now.Year;
            var month = DateTime.Now.Month;
            var prefix = $"INV-{year}{month:D2}-";

            var lastInvoice = await _context.Invoices
                .Where(i => i.InvoiceNumber.StartsWith(prefix))
                .OrderByDescending(i => i.InvoiceNumber)
                .FirstOrDefaultAsync();

            int nextNumber = 1;
            if (lastInvoice != null)
            {
                var lastNumber = lastInvoice.InvoiceNumber.Substring(prefix.Length);
                if (int.TryParse(lastNumber, out int number))
                {
                    nextNumber = number + 1;
                }
            }

            return $"{prefix}{nextNumber:D4}";
        }

        private static InvoiceDto MapToDto(Invoice invoice)
        {
            return new InvoiceDto
            {
                Id = invoice.Id,
                InterventionId = invoice.InterventionId,
                InvoiceNumber = invoice.InvoiceNumber,
                LaborCost = invoice.LaborCost,
                PartsCost = invoice.PartsCost,
                TotalCost = invoice.TotalCost,
                TaxRate = invoice.TaxRate,
                TaxAmount = invoice.TaxAmount,
                TotalWithTax = invoice.TotalWithTax,
                Status = invoice.Status.ToString(),
                IssuedDate = invoice.IssuedDate,
                PaidDate = invoice.PaidDate,
                PaymentMethod = invoice.PaymentMethod,
                Notes = invoice.Notes,
                Items = invoice.Items.Select(item => new InvoiceItemDto
                {
                    Id = item.Id,
                    Description = item.Description,
                    Quantity = item.Quantity,
                    UnitPrice = item.UnitPrice,
                    TotalPrice = item.TotalPrice,
                    Type = item.Type
                }).ToList()
            };
        }
    }
}