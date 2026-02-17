using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace ILOMSAppWebApi.Models.DTOs
{
    public class BulkInterviewRequest
    {
        public int JobInternshipId { get; set; }
        public int CompanyId { get; set; }
        public DateTime Date { get; set; }
        public TimeSpan StartTime { get; set; }   // ✅ Important (not string)
        public string Venue { get; set; }
        public int ShortlistCount { get; set; }
        public int IntervalMinutes { get; set; }
    }
}