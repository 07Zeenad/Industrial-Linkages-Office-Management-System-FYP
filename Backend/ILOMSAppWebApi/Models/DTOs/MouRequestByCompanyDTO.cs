using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace ILOMSAppWebApi.Models.DTOs
{
    public class MouRequestByCompanyDTO
    {
        public int c_id { get; set; }
        public int ad_id { get; set; }
        public string mou_title { get; set; }
        public string mou_description { get; set; }
    }
}