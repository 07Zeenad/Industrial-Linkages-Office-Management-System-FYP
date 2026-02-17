using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace ILOMSAppWebApi.Models.DTOs
{
    public class HireFeedbackDTO
    {
        public int InterviewId { get; set; }
        public bool IsHired { get; set; }
        public string Feedback { get; set; }
        public DateTime? JoiningDate { get; set; } // NEW FIELD
    }
}