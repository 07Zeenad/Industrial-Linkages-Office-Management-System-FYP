using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace ILOMSAppWebApi.Models.DTOs
{
    public class LoginRequest
    {
        public string LoginId { get; set; }          
        public string LoginPassword { get; set; }
        public string OTP { get; set; }
    }
}