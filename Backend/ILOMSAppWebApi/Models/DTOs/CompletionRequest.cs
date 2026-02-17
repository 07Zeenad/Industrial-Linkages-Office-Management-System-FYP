using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace ILOMSAppWebApi.Models.DTOs
{
    //public class CompletionRequest
    //{
    //    public int AppId { get; set; }
    //    public string CompletionStatus { get; set; } 
    //    public string CompanyRemarks { get; set; }
    //}

    public class CompletionRequest
    {
        public int AppId { get; set; }
        public string CompletionStatus { get; set; }
        public string InternshipGrade { get; set; }
        public string Remarks { get; set; }
        public string CompanyRemarks { get; set; }
    }

}