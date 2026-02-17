using System;
using System.Collections.Generic;
using System.Linq;
using System.Web;

namespace ILOMSAppWebApi.Models.DTOs
{
    public class StudentSemesterInfo_Result
    {
        public string Reg_No { get; set; }
        public string FullName { get; set; }
        public string StartSemester { get; set; }
        public string CurrentSemester { get; set; }
        public int SemesterNumber { get; set; }
    }
}