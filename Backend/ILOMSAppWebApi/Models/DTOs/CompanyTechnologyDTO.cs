using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace ILOMSAppWebApi.Models.DTOs
{
    public class CompanyTechnologyDTO
    {
        public int c_id { get; set; }
        public int? tech_id { get; set; }
        public string tech_name { get; set; }
        public int experience_years { get; set; }
    }
}