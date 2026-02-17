using ILOMSAppWebApi.Models;
using System;
using System.Linq;
using System.Web.Http;

namespace ILOMSAppWebApi.Controllers
{
    [RoutePrefix("api/certificate")]
    public class CertificateController : ApiController
    {
        private readonly ILOMSDBEntities db = new ILOMSDBEntities();

        //// ===============================
        //// 1. Check if student eligible
        //// ===============================
        //[HttpGet]
        //[Route("check/{appId}")]
        //public IHttpActionResult CheckEligibility(int appId)
        //{
        //    try
        //    {
        //        var app = db.JobApplications.FirstOrDefault(j => j.app_id == appId);
        //        if (app == null)
        //            return NotFound();

        //        // Completion check
        //        bool isCompleted = app.completion_status == "completed";

        //        // Attendance check
        //        int totalDays = db.Internship_Attendance_Grade.Count(a => a.app_id == appId);
        //        int presentDays = db.Internship_Attendance_Grade.Count(a => a.app_id == appId && a.attendance_status.ToLower() == "present");
        //        bool attendanceComplete = totalDays > 0 && totalDays == presentDays;

        //        bool eligible = isCompleted && attendanceComplete;

        //        return Ok(new { eligible });
        //    }
        //    catch (Exception ex)
        //    {
        //        return InternalServerError(ex);
        //    }
        //}

        //// ===============================
        //// 1. Fetch certificate template only
        //// ===============================
        //[HttpGet]
        //[Route("template/{appId}")]
        //public IHttpActionResult GetTemplate(int appId)
        //{
        //    try
        //    {
        //        var app = (from ja in db.JobApplications
        //                   join ji in db.JobInternships on ja.job_id equals ji.jobintern_id
        //                   join c in db.Companies on ji.c_id equals c.c_id
        //                   join s in db.Students on ja.Reg_No equals s.Reg_No
        //                   where ja.app_id == appId
        //                   select new
        //                   {
        //                       student_name = s.St_firstname + " " + (s.St_middlename ?? "") + " " + s.St_lastname,
        //                       reg_no = s.Reg_No,
        //                       internship_title = ji.jobintern_title,
        //                       joining_date = ja.joining_date,
        //                       end_date = ja.actual_end_date,
        //                       company_name = c.c_name,
        //                       company_logo = c.c_logo,
        //                       completion_status = ja.completion_status,
        //                       certificate_issued = ja.certificate_issued
        //                   }).FirstOrDefault();

        //        if (app == null)
        //            return NotFound();

        //        return Ok(app);
        //    }
        //    catch (Exception ex)
        //    {
        //        return InternalServerError(ex);
        //    }
        //}

        //// ===============================
        //// 2. Submit / Issue Certificate
        //// ===============================
        //[HttpPost]
        //[Route("submit/{appId}")]
        //public IHttpActionResult SubmitCertificate(int appId)
        //{
        //    try
        //    {
        //        var app = db.JobApplications.FirstOrDefault(j => j.app_id == appId);
        //        if (app == null)
        //            return NotFound();

        //        // Only allow issuing if completed and not yet issued
        //        if (app.completion_status != "completed")
        //            return BadRequest("Internship not completed.");

        //        if (app.certificate_issued == true)
        //            return BadRequest("Certificate already issued.");

        //        // Mark certificate issued
        //        app.certificate_issued = true;
        //        app.certificate_issue_date = DateTime.Now;
        //        db.SaveChanges();

        //        return Ok(new { success = true, message = "Certificate issued successfully." });
        //    }
        //    catch (Exception ex)
        //    {
        //        return InternalServerError(ex);
        //    }
        //}

        [HttpGet]
        [Route("check/{appId}")]
        public IHttpActionResult CheckEligibility(int appId)
        {
            try
            {
                var app = db.JobApplications.FirstOrDefault(j => j.app_id == appId);
                if (app == null) return NotFound();

                bool isCompleted = (app.completion_status ?? "").ToLower() == "completed";

                // ✅ Recommended: grade must exist before certificate
                bool hasGrade = !string.IsNullOrWhiteSpace(app.internship_grade);

                bool eligible = isCompleted && hasGrade;

                return Ok(new { eligible, isCompleted, hasGrade });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }
        [HttpGet]
        [Route("template/{appId}")]
        public IHttpActionResult GetTemplate(int appId)
        {
            try
            {
                var app = (from ja in db.JobApplications
                           join ji in db.JobInternships on ja.job_id equals ji.jobintern_id
                           join c in db.Companies on ji.c_id equals c.c_id
                           join s in db.Students on ja.Reg_No equals s.Reg_No
                           where ja.app_id == appId
                           select new
                           {
                               student_name = (s.St_firstname + " " + (s.St_middlename ?? "") + " " + s.St_lastname).Trim(),
                               reg_no = s.Reg_No,
                               internship_title = ji.jobintern_title,
                               joining_date = ja.joining_date,
                               end_date = ja.actual_end_date,
                               company_name = c.c_name,
                               company_logo = c.c_logo,
                               completion_status = ja.completion_status,
                               certificate_issued = ja.certificate_issued,
                               certificate_issue_date = ja.certificate_issue_date,

                               // ✅ NEW
                               internship_grade = ja.internship_grade,
                               internship_remarks = ja.internship_remarks
                           }).FirstOrDefault();

                if (app == null) return NotFound();

                return Ok(app);
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }
        [HttpPost]
        [Route("submit/{appId}")]
        public IHttpActionResult SubmitCertificate(int appId)
        {
            try
            {
                var app = db.JobApplications.FirstOrDefault(j => j.app_id == appId);
                if (app == null) return NotFound();

                if ((app.completion_status ?? "").ToLower() != "completed")
                    return BadRequest("Internship not completed.");

                // ✅ Require grade before issuing
                if (string.IsNullOrWhiteSpace(app.internship_grade))
                    return BadRequest("Internship grade missing. Certificate cannot be issued.");

                if (app.certificate_issued == true)
                    return BadRequest("Certificate already issued.");

                app.certificate_issued = true;
                app.certificate_issue_date = DateTime.Now;
                db.SaveChanges();

                return Ok(new { success = true, message = "Certificate issued successfully." });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

    }
}
