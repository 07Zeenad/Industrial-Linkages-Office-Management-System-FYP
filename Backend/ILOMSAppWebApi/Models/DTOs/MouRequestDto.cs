using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace ILOMSAppWebApi.Models.DTOs
{
    public class MouRequestDto
    {
        public int ad_id { get; set; }
        public int c_id { get; set; }
        public string mou_title { get; set; }
        public string mou_purpose { get; set; }
        public string mou_description { get; set; }
    }
}