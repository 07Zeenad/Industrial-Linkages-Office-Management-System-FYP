using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace ILOMSAppWebApi.Models.DTOs
{
    public class InvitationRequest
    {
        public int jobFairId { get; set; }
        public List<int> companyIds { get; set; }
        public int adId { get; set; }
    }
}