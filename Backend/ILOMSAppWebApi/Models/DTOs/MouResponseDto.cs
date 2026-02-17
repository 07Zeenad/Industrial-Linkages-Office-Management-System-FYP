using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace ILOMSAppWebApi.Models.DTOs
{
    public class MouResponseDto
    {
        public int mou_id { get; set; }
        public string company_representative { get; set; } // Who is signing/rejecting
    }
}