using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace ILOMSAppWebApi.Models.DTOs
{
    public class InternshipFeedbackDTO
    {
        public int AppId { get; set; }        // ★ NEW (must add)
        public int JobInternId { get; set; }
        public string StudentRegNo { get; set; }
        public string Question1Answer { get; set; }
        public string Question1Comment { get; set; }
        public string Question2Answer { get; set; }
        public string Question2Comment { get; set; }
        public string Question3Answer { get; set; }
        public string Question3Comment { get; set; }
        public string OverallFeedback { get; set; }
    }

}