using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace ILOMSAppWebApi.Models.DTOs
{
    public class ADFeedbackViewDTO
    {
        public int AppId { get; set; }
        public int JobInternId { get; set; }
        public string StudentRegNo { get; set; }
        public string StudentName { get; set; }
        public string CompanyName { get; set; }
        public string ApplyDate { get; set; }
        public string CompletionStatus { get; set; }
        public string FeedbackStatus { get; set; } // Submitted / Not Submitted
        public DateTime? FeedbackDate { get; set; }
    }
}