using Intervention.API.DTOs;

namespace Intervention.API.Services
{
    public interface IInvoiceService
    {
        Task<InvoiceDto?> CreateInvoice(CreateInvoiceDto dto);
        Task<InvoiceDto?> GetInvoiceById(int id);
        Task<InvoiceDto?> GetInvoiceByIntervention(int interventionId);
        Task<IEnumerable<InvoiceDto>> GetAllInvoices();
        Task<bool> UpdateInvoiceStatus(int id, UpdateInvoiceStatusDto dto);
    }
}