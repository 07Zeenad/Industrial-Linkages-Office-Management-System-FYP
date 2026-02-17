using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace ILOMSAppWebApi.Models.DTOs
{
    public class CompanySignup
    {
        public string Email { get; set; }           // login email
        public string Password { get; set; }        // login + company password
        public string Name { get; set; }            // company name
        public string FocalPerson { get; set; }     // focal person name
        public string Address { get; set; }         // company address
        public string Logo { get; set; }            // image/base64
    }
}