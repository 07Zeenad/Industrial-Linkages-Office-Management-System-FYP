using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace ILOMSAppWebApi.Models.DTOs
{
    public class IndividualInterviewRequest
    {
        public int JobInternshipId { get; set; }
        public string RegNo { get; set; }
        public int CompanyId { get; set; }
        public DateTime Date { get; set; }
        public TimeSpan StartTime { get; set; }
        public string Venue { get; set; }
    }
}