using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace ILOMSAppWebApi.Models.DTOs
{
    public class UpdateADProfileDTO
    {
        public int user_id { get; set; }
        public string name { get; set; }
        public string email { get; set; }
        public string ad_password { get; set; }
        public string institute_name { get; set; }
        public string institute_address { get; set; }
        public string institute_representative { get; set; }
        public string institute_designation { get; set; }
    }
}