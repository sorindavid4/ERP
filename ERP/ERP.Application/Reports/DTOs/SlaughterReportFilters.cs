using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace ERP.Application.Reports.DTOs
{
    public class SlaughterReportFilters
    {
        public Guid SupplierId { get; set; }
        public DateTime DateFrom { get; set; } = DateTime.MinValue;
        public DateTime DateTo { get; set; } = DateTime.Now;
    }
}
