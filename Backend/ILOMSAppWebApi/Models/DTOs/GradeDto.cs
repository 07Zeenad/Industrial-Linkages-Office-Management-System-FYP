using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace ILOMSAppWebApi.Models.DTOs
{
    public class GradeDto
    {
        public int AppId { get; set; }
        public string Grade { get; set; }
        public string Remarks { get; set; }
    }
}