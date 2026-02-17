using ILOMSAppWebApi.Models;
using ILOMSAppWebApi.Models.DTOs;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Web.Http;
using System.Data.Entity;

namespace ILOMSAppWebApi.Controllers
{
    [RoutePrefix("api/attendance")]
    public class InternshipAttendanceController : ApiController
    {
        private readonly ILOMSDBEntities db = new ILOMSDBEntities();

        public InternshipAttendanceController()
        {
            db.Configuration.LazyLoadingEnabled = false;
            db.Configuration.ProxyCreationEnabled = false;
        }

        // ========================================
        // 1. GET ALL JOB TITLES
        // ========================================
        [HttpGet]
        [Route("jobs")]
        public IHttpActionResult GetJobTitles()
        {
            try
            {
                var jobs = (from ji in db.JobInternships
                            join ja in db.JobApplications on ji.jobintern_id equals ja.job_id
                            where ji.status == "active"
                                  && ja.status == "selected"
                                  && ja.joining_status == "joined"
                            group ji by new { ji.jobintern_id, ji.jobintern_title } into g
                            select new
                            {
                                jobintern_id = g.Key.jobintern_id,
                                jobintern_title = g.Key.jobintern_title
                            }).ToList();

                return Ok(new { jobs });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        // ========================================
        // 2. GET JOINED INTERNS FOR SELECTED JOB
        // ========================================
        //[HttpGet]
        //[Route("internship/{jobInternshipId}/joinedstudents")]
        //public IHttpActionResult GetJoinedInterns(int jobInternshipId)
        //{
        //    try
        //    {
        //        var interns = (from ja in db.JobApplications
        //                       join s in db.Students on ja.Reg_No equals s.Reg_No
        //                       join ji in db.JobInternships on ja.job_id equals ji.jobintern_id
        //                       where ja.job_id == jobInternshipId
        //                             && ja.status == "selected"
        //                             && ja.joining_status == "joined"
        //                       select new
        //                       {
        //                           ja.app_id,
        //                           ja.Reg_No,
        //                           s.St_firstname,
        //                           s.St_lastname,
        //                           s.s_email,
        //                           joining_date = ja.joining_date, // preserve joining date
        //                           expected_end_date = ja.expected_end_date,
        //                           ji.estimated_duration_weeks,
        //                           ji.jobintern_title,
        //                           ji.jobintern_id,
        //                           company_name = ji.Company.c_name
        //                       }).ToList();

        //        return Ok(new { Students = interns });
        //    }
        //    catch (Exception ex)
        //    {
        //        return InternalServerError(ex);
        //    }
        //}

        [HttpGet]
        [Route("internship/{jobInternshipId}/joinedstudents")]
        public IHttpActionResult GetJoinedInterns(int jobInternshipId)
        {
            try
            {
                var interns = (from ja in db.JobApplications
                               join s in db.Students on ja.Reg_No equals s.Reg_No
                               join ji in db.JobInternships on ja.job_id equals ji.jobintern_id
                               where ja.job_id == jobInternshipId
                                     && ja.status == "selected"
                                     && ja.joining_status == "joined"
                                     && ja.completion_status != "completed" // 🔴 Filter here
                               select new
                               {
                                   ja.app_id,
                                   ja.Reg_No,
                                   s.St_firstname,
                                   s.St_lastname,
                                   s.s_email,
                                   joining_date = ja.joining_date,
                                   expected_end_date = ja.expected_end_date,
                                   ji.estimated_duration_weeks,
                                   ji.jobintern_title,
                                   ji.jobintern_id,
                                   company_name = ji.Company.c_name,
                                   ja.completion_status, // 🔴 include for frontend info
                               }).ToList();

                return Ok(new { Students = interns });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        // ========================================
        // 3. MARK ATTENDANCE (Insert / Update)
        // ========================================
        [HttpPost]
        [Route("internship/{jobInternshipId}/attendance")]
        public IHttpActionResult MarkAttendance(int jobInternshipId, [FromBody] AttendanceRequest request)
        {
            try
            {
                if (request == null || string.IsNullOrEmpty(request.AttendanceStatus) || request.AppId <= 0 || request.AttendanceDate == null)
                    return BadRequest("Invalid request.");

                var validStatuses = new[] { "present", "absent", "leave" };
                if (!validStatuses.Contains(request.AttendanceStatus.ToLower()))
                    return BadRequest("Invalid attendance status.");

                // Weekend check
                var dayOfWeek = request.AttendanceDate.DayOfWeek;
                if (dayOfWeek == DayOfWeek.Saturday || dayOfWeek == DayOfWeek.Sunday)
                    return BadRequest("Attendance cannot be marked on weekends.");

                var internship = db.JobInternships.FirstOrDefault(j => j.jobintern_id == jobInternshipId);
                if (internship == null)
                    return NotFound();

                var studentApp = db.JobApplications.FirstOrDefault(j => j.app_id == request.AppId
                                                                       && j.job_id == jobInternshipId
                                                                       && j.joining_status == "joined");
                if (studentApp == null)
                    return BadRequest("Student is not part of the internship.");

                // Duration in weeks
                DateTime startDate = studentApp.joining_date ?? DateTime.Now;
                int durationWeeks = internship.estimated_duration_weeks ?? 0;
                DateTime endDate = startDate.AddDays(durationWeeks * 7);

                if (request.AttendanceDate < startDate || request.AttendanceDate > endDate)
                    return BadRequest($"Attendance allowed only between {startDate:yyyy-MM-dd} and {endDate:yyyy-MM-dd}.");

                // Check existing record (ignore time)
                var existingRecord = db.Internship_Attendance_Grade
                    .FirstOrDefault(a => a.app_id == request.AppId
                                      && DbFunctions.TruncateTime(a.attendance_date) == request.AttendanceDate.Date);

                if (existingRecord != null)
                {
                    existingRecord.attendance_status = request.AttendanceStatus.ToLower();
                    existingRecord.updated_at = DateTime.Now;
                    if (!string.IsNullOrEmpty(request.Remarks))
                        existingRecord.remarks = request.Remarks;

                    db.SaveChanges();
                    return Ok(new { success = true, message = "Attendance updated successfully." });
                }
                else
                {
                    var attendanceRecord = new Internship_Attendance_Grade
                    {
                        app_id = request.AppId,
                        attendance_date = request.AttendanceDate,
                        attendance_status = request.AttendanceStatus.ToLower(),
                        week_no = GetWeekNumber(request.AttendanceDate),
                        month_no = request.AttendanceDate.Month,
                        remarks = request.Remarks,
                        updated_at = DateTime.Now
                    };

                    db.Internship_Attendance_Grade.Add(attendanceRecord);
                    db.SaveChanges();
                    return Ok(new { success = true, message = "Attendance marked successfully." });
                }
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }
        [HttpGet]
        [Route("student/{appId}")]
        public IHttpActionResult GetStudentAttendance(int appId)
        {
            try
            {
                // Get student application, internship, and student details
                var studentApp = (from ja in db.JobApplications
                                  join ji in db.JobInternships on ja.job_id equals ji.jobintern_id
                                  join s in db.Students on ja.Reg_No equals s.Reg_No
                                  where ja.app_id == appId
                                  select new
                                  {
                                      ja.app_id,
                                      ja.Reg_No,
                                      FullName = s.St_firstname + " " + (s.St_middlename ?? "") + " " + s.St_lastname,
                                      ji.jobintern_title,
                                      ja.joining_date,
                                      ji.estimated_duration_weeks,
                                      completion_status = ja.completion_status,
                                      actual_end_date = ja.actual_end_date,
                                      ja.company_remarks,
                                  }).FirstOrDefault();


                if (studentApp == null)
                    return NotFound();

                // Get attendance records
                var attendance = db.Internship_Attendance_Grade
                    .Where(a => a.app_id == appId)
                    .OrderBy(a => a.attendance_date)
                    .Select(a => new
                    {
                        a.attendance_date,
                        a.attendance_status
                    }).ToList();

                // Calculate attendance percentage
                var totalDays = attendance.Count;
                var presentDays = attendance.Count(a => a.attendance_status.ToLower() == "present");
                var percentage = totalDays > 0 ? (presentDays * 100) / totalDays : 0;

                // Return full response
                return Ok(new
                {
                    success = true,
                    student_name = studentApp.FullName,
                    reg_no = studentApp.Reg_No,
                    internship_title = studentApp.jobintern_title,
                    joining_date = studentApp.joining_date,
                    completion_status = studentApp.completion_status,   // 🔴 ADD
                    actual_end_date = studentApp.actual_end_date,
                    company_remarks = studentApp.company_remarks,


                    estimated_duration_weeks = studentApp.estimated_duration_weeks,
                    data = attendance,
                    percentage
                });
            }
            catch (Exception ex)
            {
                return BadRequest("Error: " + ex.Message);
            }
        }

        private int GetWeekNumber(DateTime date)
        {
            var calendar = System.Globalization.CultureInfo.InvariantCulture.Calendar;
            return calendar.GetWeekOfYear(date, System.Globalization.CalendarWeekRule.FirstDay, DayOfWeek.Monday);
        }

        // ========================================
        // 4. GET ATTENDANCE SUMMARY BY JOB AND DATE
        // ========================================
        //[HttpGet]
        //[Route("job/{jobId}/date/{attendanceDate}")]
        //public IHttpActionResult GetAttendanceByJobAndDate(int jobId, DateTime attendanceDate)
        //{
        //    try
        //    {
        //        // Get all joined students for this job
        //        var joinedStudents = (from ja in db.JobApplications
        //                              join s in db.Students on ja.Reg_No equals s.Reg_No
        //                              where ja.job_id == jobId
        //                                    && ja.status == "selected"
        //                                    && ja.joining_status == "joined"
        //                              select new
        //                              {
        //                                  ja.app_id,
        //                                  FullName = s.St_firstname + " " + (s.St_middlename ?? "") + " " + s.St_lastname,
        //                                  s.s_email
        //                              }).ToList();

        //        // Get attendance records for this job and date
        //        var attendanceRecords = db.Internship_Attendance_Grade
        //                                  .Where(a => joinedStudents.Select(j => j.app_id).Contains(a.app_id)
        //                                              && DbFunctions.TruncateTime(a.attendance_date) == attendanceDate.Date)
        //                                  .ToList();

        //        // Build summary
        //        var studentsWithStatus = joinedStudents.Select(s =>
        //        {
        //            var record = attendanceRecords.FirstOrDefault(a => a.app_id == s.app_id);
        //            return new
        //            {
        //                s.app_id,
        //                s.FullName,
        //                s.s_email,
        //                status = record != null ? record.attendance_status : "not done"
        //            };
        //        }).ToList();

        //        var presentCount = studentsWithStatus.Count(s => s.status == "present");
        //        var absentCount = studentsWithStatus.Count(s => s.status == "absent");
        //        var leaveCount = studentsWithStatus.Count(s => s.status == "leave");
        //        var done = attendanceRecords.Any(); // if any record exists, attendance done

        //        return Ok(new
        //        {
        //            done,
        //            totalStudents = joinedStudents.Count,
        //            presentCount,
        //            absentCount,
        //            leaveCount,
        //            students = studentsWithStatus
        //        });
        //    }
        //    catch (Exception ex)
        //    {
        //        return InternalServerError(ex);
        //    }
        //}

        [HttpGet]
        [Route("job/{jobId}/date/{attendanceDate}")]
        public IHttpActionResult GetAttendanceByJobAndDate(int jobId, DateTime attendanceDate)
        {
            try
            {
                // 1. Get all joined students for this job
                var joinedStudents = (from ja in db.JobApplications
                                      join s in db.Students on ja.Reg_No equals s.Reg_No
                                      where ja.job_id == jobId
                                            && ja.status == "selected"
                                            && ja.joining_status == "joined"
                                      select new
                                      {
                                          ja.app_id,
                                          FullName = s.St_firstname + " " + (s.St_middlename ?? "") + " " + s.St_lastname,
                                          s.s_email
                                      }).ToList();

                var joinedStudentIds = joinedStudents.Select(j => j.app_id).ToList();

                // 2. Get attendance records
                var attendanceRecords = db.Internship_Attendance_Grade
                                          .Where(a => joinedStudentIds.Contains(a.app_id)
                                                      && DbFunctions.TruncateTime(a.attendance_date) == attendanceDate.Date)
                                          .ToList();

                // 3. Map attendance per student
                var studentsWithStatus = joinedStudents.Select(s =>
                {
                    var record = attendanceRecords.FirstOrDefault(a => a.app_id == s.app_id);
                    return new
                    {
                        s.app_id,
                        s.FullName,
                        s.s_email,
                        status = record != null ? record.attendance_status : "not done"
                    };
                }).ToList();

                var presentCount = studentsWithStatus.Count(s => s.status == "present");
                var absentCount = studentsWithStatus.Count(s => s.status == "absent");
                var leaveCount = studentsWithStatus.Count(s => s.status == "leave");
                var done = attendanceRecords.Any();

                return Ok(new
                {
                    done,
                    totalStudents = joinedStudents.Count,
                    presentCount,
                    absentCount,
                    leaveCount,
                    students = studentsWithStatus
                });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        // ========================================
        // 5. CHECK ATTENDANCE STATUS BY JOB AND DATE
        // ========================================
        [HttpGet]
        [Route("job/{jobId}/attendance-check/{attendanceDate}")]
        public IHttpActionResult CheckAttendanceStatus(int jobId, DateTime attendanceDate)
        {
            try
            {
                // Get all joined students for this job
                var joinedStudents = db.JobApplications
                                       .Where(j => j.job_id == jobId
                                                && j.status == "selected"
                                                && j.joining_status == "joined")
                                       .Select(j => j.app_id)
                                       .ToList();

                // Get attendance records for the selected date
                var attendanceMarked = db.Internship_Attendance_Grade
                                         .Where(a => joinedStudents.Contains(a.app_id)
                                                  && DbFunctions.TruncateTime(a.attendance_date) == attendanceDate.Date)
                                         .Select(a => a.app_id)
                                         .ToList();

                var done = attendanceMarked.Any(); // true if any attendance exists
                var markedCount = attendanceMarked.Count;
                var notMarkedCount = joinedStudents.Count - markedCount;

                return Ok(new
                {
                    done,               // true if at least 1 record exists
                    markedCount,        // number of students marked
                    notMarkedCount      // number of students not marked
                });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }


    }

    public class AttendanceRequest
    {
        public int AppId { get; set; }
        public DateTime AttendanceDate { get; set; }
        public string AttendanceStatus { get; set; }
        public string Remarks { get; set; }
    }
}
