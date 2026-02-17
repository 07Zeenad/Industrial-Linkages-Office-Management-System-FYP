using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace ILOMSAppWebApi.Models.DTOs
{
    public class AttendanceRequest
    {

        public int AppId { get; set; }           // Application ID (from JobApplication table)
        public string AttendanceStatus { get; set; } // Status: "present", "absent", "leave"
        public DateTime AttendanceDate { get; set; } // Date of the attendance
    }
}