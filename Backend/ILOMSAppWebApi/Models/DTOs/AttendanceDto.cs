using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace ILOMSAppWebApi.Models.DTOs
{
    public class AttendanceDto
    {
        public int AppId { get; set; }
        public DateTime Date { get; set; }
        public string Status { get; set; }  // present, absent, leave
        public int? WeekNo { get; set; }
        public int? MonthNo { get; set; }
    }
}