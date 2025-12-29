using Intervention.API.DTOs;
using Intervention.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Intervention.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class InvoicesController : ControllerBase
    {
        private readonly IInvoiceService _invoiceService;
        private readonly ILogger<InvoicesController> _logger;

        public InvoicesController(IInvoiceService invoiceService, ILogger<InvoicesController> logger)
        {
            _invoiceService = invoiceService;
            _logger = logger;
        }

        /// <summary>
        /// Créer une facture pour une intervention (ResponsableSAV uniquement)
        /// </summary>
        [HttpPost]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<ActionResult<InvoiceDto>> CreateInvoice([FromBody] CreateInvoiceDto dto)
        {
            try
            {
                var invoice = await _invoiceService.CreateInvoice(dto);
                if (invoice == null)
                    return BadRequest(new { message = "Intervention non trouvée ou facture déjà existante" });

                return CreatedAtAction(nameof(GetInvoice), new { id = invoice.Id }, invoice);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erreur lors de la création de la facture");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Récupérer une facture par ID
        /// </summary>
        [HttpGet("{id}")]
        public async Task<ActionResult<InvoiceDto>> GetInvoice(int id)
        {
            try
            {
                var invoice = await _invoiceService.GetInvoiceById(id);
                if (invoice == null)
                    return NotFound(new { message = "Facture non trouvée" });

                return Ok(invoice);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la récupération de la facture {id}");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Récupérer la facture d'une intervention
        /// </summary>
        [HttpGet("intervention/{interventionId}")]
        public async Task<ActionResult<InvoiceDto>> GetInvoiceByIntervention(int interventionId)
        {
            try
            {
                var invoice = await _invoiceService.GetInvoiceByIntervention(interventionId);
                if (invoice == null)
                    return NotFound(new { message = "Facture non trouvée pour cette intervention" });

                return Ok(invoice);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la récupération de la facture pour l'intervention {interventionId}");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Récupérer toutes les factures (ResponsableSAV uniquement)
        /// </summary>
        [HttpGet]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<ActionResult<IEnumerable<InvoiceDto>>> GetAllInvoices()
        {
            try
            {
                var invoices = await _invoiceService.GetAllInvoices();
                return Ok(invoices);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Erreur lors de la récupération des factures");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }

        /// <summary>
        /// Mettre à jour le statut d'une facture (ResponsableSAV uniquement)
        /// </summary>
        [HttpPut("{id}/status")]
        [Authorize(Roles = "ResponsableSAV")]
        public async Task<ActionResult> UpdateInvoiceStatus(int id, [FromBody] UpdateInvoiceStatusDto dto)
        {
            try
            {
                var result = await _invoiceService.UpdateInvoiceStatus(id, dto);
                if (!result)
                    return NotFound(new { message = "Facture non trouvée" });

                return Ok(new { message = "Statut de la facture mis à jour avec succès" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, $"Erreur lors de la mise à jour de la facture {id}");
                return StatusCode(500, new { message = "Erreur serveur" });
            }
        }
    }
}