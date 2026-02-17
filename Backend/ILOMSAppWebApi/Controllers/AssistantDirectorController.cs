using ILOMSAppWebApi.Models;
using ILOMSAppWebApi.Models.DTOs;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Web;
using System.Web.Http;

namespace ILOMSAppWebApi.Controllers
{
    [RoutePrefix("api/AD")]
    public class AssistantDirectorController : ApiController
    {
        public ILOMSDBEntities db = new ILOMSDBEntities();



        // ----------------- GET PROFILE -----------------
        [HttpGet]
        [Route("get-profile/{userId}")]
        public IHttpActionResult GetProfile(int userId)
        {
            var ad = db.AssistantDirectors.FirstOrDefault(a => a.user_id == userId);
            if (ad == null) return NotFound();

            return Ok(new
            {
                ad.ad_id,
                ad.user_id,
                ad.name,
                ad.email,
                ad.institute_name,
                ad.institute_address,
                ad.institute_representative,
                ad.institute_designation
            });
        }

        // ----------------- UPDATE PROFILE -----------------
        [HttpPut]
        [Route("update-profile")]
        public IHttpActionResult UpdateProfile([FromBody] UpdateADProfileDTO model)
        {
            if (model == null) return BadRequest("Invalid data.");

            var ad = db.AssistantDirectors.FirstOrDefault(a => a.user_id == model.user_id);
            if (ad == null) return NotFound();

            // Check if email/login_id already exists in User table
            var existingUser = db.Users.FirstOrDefault(u => u.login_id == model.email && u.user_id != model.user_id);
            if (existingUser != null) return BadRequest("Email is already in use.");

            // Update AD table
            ad.name = model.name;
            ad.email = model.email;
            ad.institute_name = model.institute_name;
            ad.institute_address = model.institute_address;
            ad.institute_representative = model.institute_representative;
            ad.institute_designation = model.institute_designation;

            // Update User table for login credentials
            var user = db.Users.FirstOrDefault(u => u.user_id == model.user_id);
            if (user != null)
            {
                user.login_id = model.email;
                if (!string.IsNullOrEmpty(model.ad_password))
                    user.login_password = model.ad_password; // update only if password provided
            }

            db.SaveChanges();
            return Ok(new { message = "Profile updated successfully." });
        }

        //[HttpGet]
        //[Route("GetEligibleStudents")]
        //public IHttpActionResult GetEligibleStudents()
        //{
        //    try
        //    {
        //        // ✅ Get all student Reg_Nos
        //        var allStudents = db.Students.Select(s => s.Reg_No).ToList();

        //        List<StudentSemesterInfo_Result> eligibleList = new List<StudentSemesterInfo_Result>();

        //        foreach (var regNo in allStudents)
        //        {
        //            // Call stored procedure for each student
        //            var result = db.Database.SqlQuery<StudentSemesterInfo_Result>(
        //                "EXEC GetStudentFullSemesterInfo @RegNo = {0}", regNo).FirstOrDefault();

        //            if (result != null && result.SemesterNumber >= 5 && result.SemesterNumber <= 10)
        //            {
        //                eligibleList.Add(result);
        //            }
        //        }

        //        if (eligibleList.Count == 0)
        //        {
        //            return Ok(new
        //            {
        //                Message = "No students are currently eligible for internship.",
        //                Status = "Error",
        //                Data = new object[] { }
        //            });
        //        }

        //        return Ok(new
        //        {
        //            Message = "These students are eligible for internship.",
        //            Status = "Success",
        //            Data = eligibleList
        //        });
        //    }
        //    catch (Exception ex)
        //    {
        //        return Ok(new
        //        {
        //            Message = "Error occurred while fetching eligible students.",
        //            Status = "Error",
        //            Error = ex.Message
        //        });
        //    }
        //}

        //[HttpGet]
        //[Route("GetEligibleStudents")]
        //public IHttpActionResult GetEligibleStudents()
        //{
        //    try
        //    {
        //        // Get ALL student Reg_Nos
        //        var allStudents = db.Students.Select(s => s.Reg_No).ToList();

        //        List<StudentSemesterInfo_Result> eligibleList = new List<StudentSemesterInfo_Result>();

        //        // Run SP for each student
        //        foreach (var regNo in allStudents)
        //        {
        //            var result = db.Database.SqlQuery<StudentSemesterInfo_Result>(
        //                "EXEC GetStudentFullSemesterInfo @RegNo = {0}", regNo).FirstOrDefault();

        //            if (result != null && result.SemesterNumber >= 5 && result.SemesterNumber <= 10)
        //            {
        //                eligibleList.Add(result);
        //            }
        //        }

        //        // ⭐ LIMIT: Only 5 Students per Semester
        //        int limit = 5; // <-- Change to 10 if needed

        //        eligibleList = eligibleList
        //            .GroupBy(s => s.SemesterNumber)
        //            .SelectMany(g => g.Take(limit))
        //            .ToList();

        //        if (eligibleList.Count == 0)
        //        {
        //            return Ok(new
        //            {
        //                Message = "No students are currently eligible for internship.",
        //                Status = "Error",
        //                Data = new object[] { }
        //            });
        //        }

        //        return Ok(new
        //        {
        //            Message = "These students are eligible for internship.",
        //            Status = "Success",
        //            Data = eligibleList
        //        });
        //    }
        //    catch (Exception ex)
        //    {
        //        return Ok(new
        //        {
        //            Message = "Error occurred while fetching eligible students.",
        //            Status = "Error",
        //            Error = ex.Message
        //        });
        //    }
        //}

        [HttpGet]
        [Route("GetEligibleStudents")]
        public IHttpActionResult GetEligibleStudents()
        {
            try
            {
                var students = db.Students.ToList();
                var list = new List<object>();

                int currentYear = DateTime.Now.Year;
                int currentMonth = DateTime.Now.Month;
                string currentType = currentMonth >= 1 && currentMonth <= 6 ? "SM" : "FM";

                foreach (var s in students)
                {
                    string startSem = (s.Semester_no ?? "").Trim().ToUpper();

                    if (string.IsNullOrEmpty(startSem) || startSem.Length < 6)
                        continue;

                    string yearPart = startSem.Substring(0, 4);
                    if (!int.TryParse(yearPart, out int startYear))
                        continue;

                    string startType = startSem.Substring(4, 2);
                    if (startType != "SM" && startType != "FM")
                        continue;

                    int semesterNumber = (currentYear - startYear) * 2;
                    if (startType == "FM") semesterNumber -= 1;
                    if (currentType == "FM") semesterNumber += 2;
                    else semesterNumber += 1;

                    string currentSemester = currentYear.ToString() + currentType;

                    if (semesterNumber >= 5 && semesterNumber <= 10)
                    {
                        // ✅ Check current internship status
                        var app = db.JobApplications
                            .FirstOrDefault(a => a.Reg_No == s.Reg_No &&
                                (a.completion_status == "ongoing" || a.completion_status == "completed"));

                        string internshipStatus = app?.completion_status ?? "not_started";

                        list.Add(new
                        {
                            s.Reg_No,
                            FullName = (s.St_firstname + " " + (s.St_middlename ?? "") + " " + s.St_lastname).Trim(),
                            StartSemester = startSem,
                            CurrentSemester = currentSemester,
                            SemesterNumber = semesterNumber,
                            InternshipStatus = internshipStatus
                        });
                    }
                }

                // Limit per semester (10 per semester)
                int limit = 10;
                var finalList = list
                    .GroupBy(x => ((dynamic)x).SemesterNumber)
                    .SelectMany(g => g.Take(limit))
                    .ToList();

                return Ok(new
                {
                    Message = "Eligible students list with internship status.",
                    Status = "Success",
                    Data = finalList
                });
            }
            catch (Exception ex)
            {
                return Ok(new
                {
                    Message = "Something went wrong.",
                    Status = "Error",
                    Error = ex.Message
                });
            }
        }


        [HttpGet]
        [Route("companies/all")]
        public IHttpActionResult GetAllCompanies()
        {
            try
            {
                var companies = db.Companies
                    .Select(c => new
                    {
                        c.c_id,
                        c.c_name,
                        c.c_email,
                        c.c_address,
                        c.c_logo,
                        c.c_focalperson
                    })
                    .ToList();

                if (companies == null || companies.Count == 0)
                {
                    return Content(HttpStatusCode.NotFound, "No companies found.");
                }

                return Ok(companies);
            }
            catch (Exception ex)
            {
                // Log the exception if you have logging
                return Content(HttpStatusCode.InternalServerError, $"An error occurred: {ex.Message}");
            }
        }



        // ✅ Get All Pending Internships/Jobs (With Company Logo, Skills, and Course Requirements)
        [HttpGet]
        [Route("pending-internships")]
        public IHttpActionResult GetPendingInternships()
        {
            try
            {
                var pendingList = db.JobInternships
                    .Where(j => j.approval_status == "pending")
                    .Select(j => new
                    {
                        // --- Internship Info ---
                        j.jobintern_id,
                        j.jobintern_title,
                        j.job_description,
                        j.job_type,
                        j.job_location,
                        j.work_mode,
                        j.stipend_amount,
                        j.employment_type,
                        j.estimated_duration_weeks,
                        j.min_cgpa,
                        j.Required_Semester,
                        j.status,
                        j.post_date,
                        j.deadline,

                        // --- Company Info ---
                        j.Company.c_id,
                        CompanyName = j.Company.c_name,
                        CompanyEmail = j.Company.c_email,
                        CompanyAddress = j.Company.c_address,
                        CompanyLogo = j.Company.c_logo, // ✅ company logo full path (/Uploads/CompanyLogos/...)

                        // --- Internship Image ---
                        j.image_url,

                        // --- Related Skills ---
                        Skills = j.JobInternshipSkills
                            .Select(s => new
                            {
                                s.skill_name,
                                s.required_count,
                                s.language_or_framework
                            }).ToList(),

                        // --- Related Course Requirements ---
                        CourseRequirements = j.JobInternshipCourseRequirements
                            .Select(r => new
                            {
                                r.Course_No,
                                r.Course_Desc,
                                r.Required_Grade
                            }).ToList()
                    })
                    .OrderByDescending(j => j.post_date)
                    .ToList();

                if (!pendingList.Any())
                    return Ok(new { message = "No pending internships/jobs found." });

                return Ok(pendingList);
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        [HttpPost]
        [Route("approve/{id:int}")]
        public IHttpActionResult ApproveInternship(int id, [FromBody] ApproveRequest request)
        {
            try
            {
                var internship = db.JobInternships.FirstOrDefault(j => j.jobintern_id == id);
                if (internship == null)
                    return NotFound();

                internship.approval_status = "approved";   // 🔹 use consistent case
                internship.approval_date = DateTime.Now;
                internship.ad_id = request.ad_id;
                internship.status = "active";              // 🔹 visible to students

                db.SaveChanges();

                return Ok(new { message = "Internship approved successfully." });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        // ✅ 3. Reject Internship/Job
        [HttpPost]
        [Route("reject/{id:int}")]
        public IHttpActionResult RejectInternship(int id, [FromBody] dynamic body)
        {
            try
            {
                var internship = db.JobInternships.FirstOrDefault(j => j.jobintern_id == id);
                if (internship == null)
                    return NotFound();

                string reason = body?.rejection_reason ?? "No reason provided";

                internship.approval_status = "rejected";
                internship.rejection_reason = reason;
                internship.approval_date = DateTime.Now;

                db.SaveChanges();

                return Ok(new { message = "Internship rejected successfully." });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        [HttpGet]
        [Route("approved-internships")]
        public IHttpActionResult GetApprovedInternships()
        {
            try
            {
                var approvedList = db.JobInternships
                    .Where(j => j.status == "active" && j.approval_status == "approved")
                    .Select(j => new
                    {
                        j.jobintern_id,
                        j.jobintern_title,
                        j.job_description,
                        j.job_type,
                        j.job_location,
                        j.work_mode,
                        j.stipend_amount,
                        j.employment_type,
                        j.estimated_duration_weeks,
                        j.min_cgpa,
                        j.Required_Semester,
                        j.status,
                        j.post_date,
                        j.deadline,
                        j.approval_status,

                        // --- Company Info ---
                        j.Company.c_id,
                        CompanyName = j.Company.c_name,
                        CompanyEmail = j.Company.c_email,
                        CompanyAddress = j.Company.c_address,
                        CompanyLogo = j.Company.c_logo,

                        // --- Related Skills ---
                        Skills = j.JobInternshipSkills.Select(s => new
                        {
                            s.skill_name,
                            s.required_count,
                            s.language_or_framework
                        }).ToList(),

                        // --- Related Course Requirements ---
                        CourseRequirements = j.JobInternshipCourseRequirements.Select(r => new
                        {
                            r.Course_No,
                            r.Course_Desc,
                            r.Required_Grade
                        }).ToList()
                    })
                    .OrderByDescending(j => j.post_date)
                    .ToList();

                if (!approvedList.Any())
                {
                    return Ok(new
                    {
                        Message = "No approved and active internships found.",
                        Status = "Error",
                        Data = new object[] { }
                    });
                }

                return Ok(new
                {
                    Message = "Approved and active internships.",
                    Status = "Success",
                    Data = approvedList
                });
            }
            catch (Exception ex)
            {
                return Ok(new
                {
                    Message = "Error occurred while fetching approved internships.",
                    Status = "Error",
                    Error = ex.Message
                });
            }
        }

        [HttpGet]
        [Route("company/joinedstudents/{companyId}")]
        public IHttpActionResult GetJoinedStudents(int companyId)
        {
            try
            {
                var data = (from ja in db.JobApplications
                            join ji in db.JobInternships
                                on ja.job_id equals ji.jobintern_id
                            join s in db.Students
                                on ja.Reg_No equals s.Reg_No
                            where ji.c_id == companyId
                                  && ja.status.ToLower() == "selected"
                                  && ja.joining_status.ToLower() == "joined"
                            orderby ja.joining_date descending
                            select new
                            {
                                ja.app_id,
                                ja.job_id,
                                ja.Reg_No,
                                ja.joining_status,
                                ja.joining_date,
                                ja.expected_end_date,
                                ja.company_remarks,
                                ja.student_feedback,

                                // Job Info
                                ji.jobintern_title,
                                ji.job_type,
                                ji.job_location,
                                ji.work_mode,

                                // Student Info
                                FullName = s.St_firstname + " " +
                                           (s.St_middlename ?? "") + " " +
                                            s.St_lastname,
                                s.s_email,
                                s.s_profilepic
                            }).ToList();

                return Ok(new
                {
                    success = true,
                    message = "Joined students fetched successfully.",
                    data = data
                });
            }
            catch (Exception ex)
            {
                return BadRequest("Error fetching joined students: " + ex.Message);
            }
        }

        [HttpGet]
        [Route("companyfeedback/{companyId}")]
        public IHttpActionResult GetCompanyFeedback(int companyId)
        {
            try
            {
                var feedbackList = (
                    from f in db.InternshipFeedbacks
                    join app in db.JobApplications
                        on new { AppId = f.app_id, RegNo = f.student_reg_no, JobId = f.jobintern_id }
                        equals new { AppId = app.app_id, RegNo = app.Reg_No, JobId = app.job_id }
                    join student in db.Students
                        on f.student_reg_no equals student.Reg_No
                    join job in db.JobInternships
                        on f.jobintern_id equals job.jobintern_id
                    where job.c_id == companyId
                    select new
                    {
                        StudentName = student.St_firstname + " "
                                    + (string.IsNullOrEmpty(student.St_middlename) ? "" : student.St_middlename + " ")
                                    + student.St_lastname,

                        RegNo = student.Reg_No,
                        JobTitle = job.jobintern_title,
                        Internship_Status = app.completion_status,

                        // Score Calculation
                        Score =
                            (f.question_1_answer == "Yes" ? 1 : 0) +
                            (f.question_2_answer == "Yes" ? 1 : 0) +
                            (f.question_3_answer == "Yes" ? 1 : 0),

                        f.question_1_answer,
                        f.question_1_comment,
                        f.question_2_answer,
                        f.question_2_comment,
                        f.question_3_answer,
                        f.question_3_comment,

                        f.overall_feedback,
                        f.feedback_date
                    }
                ).ToList();

                if (feedbackList.Count == 0)
                    return Ok(new { message = "No feedback submitted yet", data = new List<object>() });

                return Ok(new { message = "Success", data = feedbackList });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        //[HttpGet]
        //[Route("getAllCompaniesWithRating")]
        //public IHttpActionResult GetAllCompaniesWithRating()
        //{
        //    try
        //    {
        //        var companies = db.Companies
        //            .Select(c => new
        //            {
        //                c.c_id,
        //                c.c_name,
        //                c.c_email,
        //                c.c_address,
        //                c.c_logo,
        //                c.c_focalperson,

        //                // Step 1: All feedbacks of this company
        //                Feedbacks = db.InternshipFeedbacks
        //                    .Where(f => f.JobInternship.c_id == c.c_id)
        //                    .ToList(),

        //                // Step 2: Distinct students who gave feedback
        //                TotalStudents = db.InternshipFeedbacks
        //                    .Where(f => f.JobInternship.c_id == c.c_id)
        //                    .Select(f => f.student_reg_no)
        //                    .Distinct()
        //                    .Count(),

        //                // Step 3: Student-wise total score (0–3)
        //                StudentScores = db.InternshipFeedbacks
        //                    .Where(f => f.JobInternship.c_id == c.c_id)
        //                    .GroupBy(f => f.student_reg_no)
        //                    .Select(g => new
        //                    {
        //                        Student = g.Key,
        //                        TotalScore = g.Sum(x =>
        //                            (x.question_1_answer == "yes" ? 1 : 0) +
        //                            (x.question_2_answer == "yes" ? 1 : 0) +
        //                            (x.question_3_answer == "yes" ? 1 : 0)
        //                        )
        //                    })
        //                    .ToList(),

        //                // Step 4: Company rating (0–1 range) - null-safe
        //                FinalRating = db.InternshipFeedbacks
        //                    .Where(f => f.JobInternship.c_id == c.c_id)
        //                    .GroupBy(f => f.student_reg_no)
        //                    .Select(g => g.Sum(x =>
        //                        (x.question_1_answer == "yes" ? 1 : 0) +
        //                        (x.question_2_answer == "yes" ? 1 : 0) +
        //                        (x.question_3_answer == "yes" ? 1 : 0)
        //                    ))
        //                    .DefaultIfEmpty(0) // ✅ Prevent null Average()
        //                    .Average() / 3.0,

        //                // Step 5: Star rating (0–5) - null-safe
        //                StarRating = (
        //                    db.InternshipFeedbacks
        //                    .Where(f => f.JobInternship.c_id == c.c_id)
        //                    .GroupBy(f => f.student_reg_no)
        //                    .Select(g => g.Sum(x =>
        //                        (x.question_1_answer == "yes" ? 1 : 0) +
        //                        (x.question_2_answer == "yes" ? 1 : 0) +
        //                        (x.question_3_answer == "yes" ? 1 : 0)
        //                    ))
        //                    .DefaultIfEmpty(0)
        //                    .Average() / 3.0
        //                ) * 5
        //            })
        //            .ToList();

        //        return Ok(companies);
        //    }
        //    catch (Exception ex)
        //    {
        //        return Content(HttpStatusCode.InternalServerError, ex.Message);
        //    }
        //}

        [HttpGet]
        [Route("getCompanyRating/{companyId}")]
        public IHttpActionResult GetCompanyRating(int companyId)
        {
            try
            {
                // Get all feedbacks for this company
                var feedbacks = db.InternshipFeedbacks
                    .Where(f => f.JobInternship.c_id == companyId)
                    .ToList();

                if (feedbacks.Count == 0)
                {
                    return Ok(new
                    {
                        FinalRating = 0.0,
                        StarRating = 0.0,
                        TotalStudents = 0
                    });
                }

                // Student-wise total score (0–3)
                var studentScores = feedbacks
                    .GroupBy(f => f.student_reg_no)
                    .Select(g => g.Sum(fb =>
                    {
                        int score = 0;
                        if (!string.IsNullOrEmpty(fb.question_1_answer) && fb.question_1_answer.ToLower() == "yes") score++;
                        if (!string.IsNullOrEmpty(fb.question_2_answer) && fb.question_2_answer.ToLower() == "yes") score++;
                        if (!string.IsNullOrEmpty(fb.question_3_answer) && fb.question_3_answer.ToLower() == "yes") score++;
                        return score;
                    }))
                    .ToList();

                var avgScore = studentScores.DefaultIfEmpty(0).Average() / 3.0; // 0–1 range

                return Ok(new
                {
                    FinalRating = Math.Round(avgScore, 2),      // e.g., 0.67
                    StarRating = Math.Round(avgScore * 5, 1),   // e.g., 3.3 stars
                    TotalStudents = studentScores.Count
                });
            }
            catch (Exception ex)
            {
                return Content(HttpStatusCode.InternalServerError, ex.Message);
            }
        }
        ////

        [HttpGet]
        [Route("companies/analytics")]
        public IHttpActionResult GetCompaniesAnalytics(int months = 3, int activeDays = 60)
        {
            try
            {
                if (months < 1) months = 1;
                if (months > 12) months = 12;
                if (activeDays < 1) activeDays = 30;

                var now = DateTime.Now;
                var fromDate = new DateTime(now.Year, now.Month, 1).AddMonths(-(months - 1));
                var activeSince = now.AddDays(-activeDays);

                // internships filtered for month reporting
                var internships = db.JobInternships
                    .Where(j => j.post_date != null && j.post_date >= fromDate)
                    .Select(j => new
                    {
                        j.c_id,
                        post_date = j.post_date.Value,
                        // NOTE: if you don't have total_slots column, remove this
                        // total_slots = j.total_slots
                    });

                // last post date overall (not only in last N months)
                var lastPostByCompany = db.JobInternships
                    .Where(j => j.post_date != null)
                    .GroupBy(j => j.c_id)
                    .Select(g => new
                    {
                        c_id = g.Key,
                        last_post_date = g.Max(x => x.post_date)
                    });

                var companies = db.Companies.Select(c => new
                {
                    c.c_id,
                    c.c_name,
                    c.c_email,
                    c.c_address,
                    c.c_logo,
                    c.c_focalperson
                });

                // month breakdown: group by company + year-month
                var monthBreakdown = internships
                    .GroupBy(x => new { x.c_id, x.post_date.Year, x.post_date.Month })
                    .Select(g => new
                    {
                        c_id = g.Key.c_id,
                        year = g.Key.Year,
                        month = g.Key.Month,
                        count = g.Count(),
                        // slots = g.Sum(x => x.total_slots)  // only if column exists
                    });

                // total posts in last N months
                var totalsLastN = internships
                    .GroupBy(x => x.c_id)
                    .Select(g => new
                    {
                        c_id = g.Key,
                        total_posts_last_n = g.Count(),
                        // total_slots_last_n = g.Sum(x => x.total_slots) // only if exists
                    });

                // merge everything
                var result = (from c in companies
                              join lp in lastPostByCompany on c.c_id equals lp.c_id into lpj
                              from lp in lpj.DefaultIfEmpty()
                              join t in totalsLastN on c.c_id equals t.c_id into tj
                              from t in tj.DefaultIfEmpty()
                              select new
                              {
                                  c.c_id,
                                  c.c_name,
                                  c.c_email,
                                  c.c_address,
                                  c.c_logo,
                                  c.c_focalperson,

                                  last_post_date = lp.last_post_date,
                                  is_active = (lp.last_post_date != null && lp.last_post_date >= activeSince),

                                  total_posts_last_n = (t != null ? t.total_posts_last_n : 0),

                                  // total_slots_last_n = (t != null ? t.total_slots_last_n : 0),

                                  monthly = monthBreakdown
                                      .Where(m => m.c_id == c.c_id)
                                      .OrderByDescending(m => m.year)
                                      .ThenByDescending(m => m.month)
                                      .ToList()
                              }).ToList();

                var summary = new
                {
                    months,
                    activeDays,
                    total_companies = result.Count,
                    active_companies = result.Count(x => x.is_active),
                    dead_companies = result.Count(x => !x.is_active),
                    total_posts_last_n = result.Sum(x => x.total_posts_last_n)
                };

                return Ok(new { success = true, summary, companies = result });
            }
            catch (Exception ex)
            {
                return Content(HttpStatusCode.InternalServerError, $"An error occurred: {ex.Message}");
            }
        }
        // GET: api/AD/company/{companyId}/internships?months=3
        [HttpGet]
        [Route("company/{companyId:int}/internships")]
        public IHttpActionResult GetCompanyInternships(int companyId, int months = 3)
        {
            try
            {
                if (months < 1) months = 1;
                if (months > 12) months = 12;

                var fromDate = new DateTime(DateTime.Now.Year, DateTime.Now.Month, 1).AddMonths(-(months - 1));

                var internships = db.JobInternships
                    .Where(j => j.c_id == companyId)
                    .Select(j => new
                    {
                        j.jobintern_id,
                        j.jobintern_title,
                        j.post_date,
                        j.deadline,
                        j.status,
                        j.approval_status,

                        // ✅ Total slots = sum of required_count from JobInternshipSkills
                        total_slots = db.JobInternshipSkills
                            .Where(s => s.jobintern_id == j.jobintern_id)
                            .Sum(s => (int?)s.required_count) ?? 0,

                        // ✅ Hired/Joined count (adjust rule if needed)
                        joined_count = db.JobApplications
                            .Count(a => a.job_id == j.jobintern_id && a.joining_status == "joined"),

                        // ✅ Applied count (optional useful metric)
                        applied_count = db.JobApplications
                            .Count(a => a.job_id == j.jobintern_id),

                        // ✅ Tech breakdown (Flutter/React slots)
                        tech_slots = db.JobInternshipSkills
                            .Where(s => s.jobintern_id == j.jobintern_id)
                            .GroupBy(s => s.language_or_framework)
                            .Select(g => new
                            {
                                tech = g.Key,
                                slots = g.Sum(x => x.required_count)
                            }).ToList()
                    })
                    .ToList()
                    .Select(x => new
                    {
                        x.jobintern_id,
                        x.jobintern_title,
                        x.post_date,
                        x.deadline,
                        x.status,
                        x.approval_status,
                        x.total_slots,
                        x.joined_count,
                        remaining_slots = Math.Max(0, x.total_slots - x.joined_count),
                        x.applied_count,
                        x.tech_slots
                    })
                    .ToList();

                // Monthly posting summary for this company (last N months)
                var monthly = db.JobInternships
                    .Where(j => j.c_id == companyId && j.post_date != null && j.post_date >= fromDate)
                    .GroupBy(j => new { j.post_date.Value.Year, j.post_date.Value.Month })
                    .Select(g => new
                    {
                        year = g.Key.Year,
                        month = g.Key.Month,
                        posts = g.Count()
                    })
                    .OrderByDescending(x => x.year)
                    .ThenByDescending(x => x.month)
                    .ToList();

                return Ok(new
                {
                    success = true,
                    companyId,
                    months,
                    monthly_posting = monthly,
                    internships
                });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }
        // GET: api/AD/internship/{internshipId}/applications?filter=joined|applied
        [HttpGet]
        [Route("internship/{internshipId:int}/applications")]
        public IHttpActionResult GetInternshipApplications(int internshipId, string filter = "applied")
        {
            try
            {
                filter = (filter ?? "applied").Trim().ToLower();

                var baseQuery =
                    from a in db.JobApplications
                    join s in db.Students on a.Reg_No equals s.Reg_No
                    where a.job_id == internshipId
                    select new
                    {
                        a.app_id,
                        reg_no = s.Reg_No,
                        student_name = (s.St_firstname + " " + (s.St_middlename ?? "") + " " + s.St_lastname).Trim(),
                        email = s.s_email, // if your column name differs, adjust
                        apply_date = a.apply_date,
                        status = a.status,
                        joining_status = a.joining_status,
                        completion_status = a.completion_status,
                        joining_date = a.joining_date,
                        actual_end_date = a.actual_end_date
                    };

                if (filter == "joined")
                {
                    baseQuery = baseQuery.Where(x => x.joining_status == "joined");
                }
                else if (filter == "applied")
                {
                    // keep all applications
                }
                else
                {
                    return BadRequest("Invalid filter. Use 'joined' or 'applied'.");
                }

                var list = baseQuery
                    .OrderByDescending(x => x.apply_date)
                    .ToList();

                return Ok(new
                {
                    success = true,
                    internshipId,
                    filter,
                    count = list.Count,
                    students = list
                });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        //



    }
}
