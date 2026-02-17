//using ILOMSAppWebApi.Models;
//using ILOMSAppWebApi.Models.DTOs;
//using System;
//using System.Collections.Generic;
//using System.Linq;
//using System.Net;
//using System.Web.Http;

//namespace ILOMSAppWebApi.Controllers
//{
//    [RoutePrefix("api/task")]
//    public class TaskController : ApiController
//    {
//        private readonly ILOMSDBEntities db = new ILOMSDBEntities();
///////////////////////  Task 1 start /////////////////////////////////////////////

//        // ----------------------------
//        // Helper: Likert Text -> Score
//        //// ----------------------------
//        //private int MapLikertToScore(string response)
//        //{
//        //    if (string.IsNullOrWhiteSpace(response))
//        //        throw new Exception("Likert response is required.");

//        //    string r = response.Trim();

//        //    switch (r)
//        //    {
//        //        case "Strongly Agree": return 5;
//        //        case "Agree": return 4;
//        //        case "Neutral": return 3;
//        //        case "Disagree": return 2;
//        //        case "Strongly Disagree": return 1;
//        //        default: throw new Exception("Invalid Likert response. Allowed: Strongly Agree, Agree, Neutral, Disagree, Strongly Disagree");
//        //    }
//        //}

//        //// ==========================================================
//        //// 1) SUBMIT FEEDBACK (Student -> Company) [Separate Task]
//        //// Rule: Only if completion_status is ongoing OR completed
//        //// ==========================================================
//        //[HttpPost]
//        //[Route("feedback/submit")]
//        //public IHttpActionResult SubmitLikertFeedback([FromBody] InternshipFeedbackTaskSubmitDTO dto)
//        //{
//        //    try
//        //    {
//        //        // 1) Basic validation
//        //        if (dto == null)
//        //            return Content(HttpStatusCode.BadRequest, new { Message = "Invalid payload." });

//        //        if (dto.AppId <= 0 || string.IsNullOrWhiteSpace(dto.StudentRegNo))
//        //            return Content(HttpStatusCode.BadRequest, new { Message = "AppId and StudentRegNo are required." });

//        //        // 2) Verify application belongs to student and is eligible for feedback
//        //        var app = db.JobApplications.FirstOrDefault(a =>
//        //            a.app_id == dto.AppId &&
//        //            a.Reg_No == dto.StudentRegNo
//        //        );

//        //        if (app == null)
//        //            return Content(HttpStatusCode.BadRequest, new { Message = "Application not found for this student." });

//        //        // Only allow if ongoing or completed
//        //        var st = (app.completion_status ?? "").Trim().ToLower();
//        //        if (st != "ongoing" && st != "completed")
//        //        {
//        //            return Content(HttpStatusCode.BadRequest, new
//        //            {
//        //                Message = "Feedback is allowed only when internship status is ongoing or completed.",
//        //                CurrentStatus = app.completion_status
//        //            });
//        //        }

//        //        // 3) Prevent duplicate feedback for same application
//        //        var existing = db.InternshipFeedbackTasks.FirstOrDefault(f => f.app_id == dto.AppId);
//        //        if (existing != null)
//        //            return Content(HttpStatusCode.BadRequest, new { Message = "Feedback already submitted for this application." });

//        //        // 4) Convert Likert responses into numeric scores
//        //        int q1 = MapLikertToScore(dto.Q1Response);
//        //        int q2 = MapLikertToScore(dto.Q2Response);
//        //        int q3 = MapLikertToScore(dto.Q3Response);

//        //        // 5) Save feedback record in new table
//        //        var feedback = new InternshipFeedbackTask
//        //        {
//        //            app_id = dto.AppId,
//        //            jobintern_id = app.job_id,
//        //            student_reg_no = dto.StudentRegNo,

//        //            q1_response = dto.Q1Response?.Trim(),
//        //            q2_response = dto.Q2Response?.Trim(),
//        //            q3_response = dto.Q3Response?.Trim(),

//        //            q1_score = q1,
//        //            q2_score = q2,
//        //            q3_score = q3,

//        //            overall_comment = dto.OverallComment,
//        //            created_at = DateTime.Now
//        //        };

//        //        db.InternshipFeedbackTasks.Add(feedback);
//        //        db.SaveChanges();

//        //        // 6) Return success + computed average for confirmation
//        //        double avgStar = Math.Round((q1 + q2 + q3) / 3.0, 2);

//        //        return Ok(new
//        //        {
//        //            Message = "Likert feedback submitted successfully.",
//        //            FeedbackId = feedback.feedback_id,
//        //            AvgStar = avgStar
//        //        });
//        //    }
//        //    catch (Exception ex)
//        //    {
//        //        return Content(HttpStatusCode.InternalServerError, new
//        //        {
//        //            Message = "Error while submitting feedback.",
//        //            Error = ex.Message
//        //        });
//        //    }
//        //}

//        //// ==========================================================
//        //// 2) GET COMPANY RATING (Single company)
//        //// Returns: StarRating + TotalReviews
//        //// ==========================================================
//        //[HttpGet]
//        //[Route("company-rating/{companyId:int}")]
//        //public IHttpActionResult GetCompanyRating(int companyId)
//        //{
//        //    try
//        //    {
//        //        // All feedback rows for internships of this company
//        //        var feedbacks = (from f in db.InternshipFeedbackTasks
//        //                         join ji in db.JobInternships on f.jobintern_id equals ji.jobintern_id
//        //                         where ji.c_id == companyId
//        //                         select new { f.q1_score, f.q2_score, f.q3_score }).ToList();

//        //        if (feedbacks.Count == 0)
//        //        {
//        //            return Ok(new
//        //            {
//        //                CompanyId = companyId,
//        //                StarRating = 0.0,
//        //                TotalReviews = 0
//        //            });
//        //        }

//        //        // Per feedback avg
//        //        var avgStars = feedbacks.Select(x => (x.q1_score + x.q2_score + x.q3_score) / 3.0).ToList();
//        //        double companyStar = avgStars.Average();

//        //        return Ok(new
//        //        {
//        //            CompanyId = companyId,
//        //            StarRating = Math.Round(companyStar, 2),
//        //            TotalReviews = feedbacks.Count
//        //        });
//        //    }
//        //    catch (Exception ex)
//        //    {
//        //        return Content(HttpStatusCode.InternalServerError, new { Message = ex.Message });
//        //    }
//        //}

//        //// ==========================================================
//        //// 3) GET ALL COMPANIES WITH RATING (Sorted: High -> Low)
//        //// This is the endpoint you use to show "Top companies"
//        //// ==========================================================
//        //[HttpGet]
//        //[Route("companies/top")]
//        //public IHttpActionResult GetTopCompanies()
//        //{
//        //    try
//        //    {
//        //        // Step 1: base companies list
//        //        var companies = db.Companies.Select(c => new
//        //        {
//        //            c.c_id,
//        //            c.c_name,
//        //            c.c_logo
//        //        }).ToList();

//        //        // Step 2: calculate rating per company
//        //        var result = companies.Select(c =>
//        //        {
//        //            var feedbacks = (from f in db.InternshipFeedbackTasks
//        //                             join ji in db.JobInternships on f.jobintern_id equals ji.jobintern_id
//        //                             where ji.c_id == c.c_id
//        //                             select new { f.q1_score, f.q2_score, f.q3_score }).ToList();

//        //            double star = 0.0;
//        //            int count = feedbacks.Count;

//        //            if (count > 0)
//        //            {
//        //                star = feedbacks
//        //                    .Select(x => (x.q1_score + x.q2_score + x.q3_score) / 3.0)
//        //                    .Average();
//        //            }

//        //            return new CompanyRatingResultDTO
//        //            {
//        //                CompanyId = c.c_id,
//        //                CompanyName = c.c_name,
//        //                CompanyLogo = c.c_logo,
//        //                StarRating = Math.Round(star, 2),
//        //                TotalReviews = count
//        //            };
//        //        })
//        //        // Sort: highest rating first, then more reviews first
//        //        .OrderByDescending(x => x.StarRating)
//        //        .ThenByDescending(x => x.TotalReviews)
//        //        .ToList();

//        //        return Ok(new
//        //        {
//        //            Message = "Top companies by Likert-based rating.",
//        //            Data = result
//        //        });
//        //    }
//        //    catch (Exception ex)
//        //    {
//        //        return Content(HttpStatusCode.InternalServerError, new { Message = ex.Message });
//        //    }
//        //}
//        //[HttpGet]
//        //[Route("feedback/company/{companyId:int}")]
//        //public IHttpActionResult GetCompanyLikertFeedback(int companyId)
//        //{
//        //    try
//        //    {
//        //        var data = (from f in db.InternshipFeedbackTasks
//        //                    join ja in db.JobApplications on f.app_id equals ja.app_id
//        //                    join ji in db.JobInternships on f.jobintern_id equals ji.jobintern_id
//        //                    join s in db.Students on f.student_reg_no equals s.Reg_No
//        //                    where ji.c_id == companyId
//        //                    orderby f.created_at descending
//        //                    select new
//        //                    {
//        //                        f.feedback_id,
//        //                        AppId = f.app_id,
//        //                        JobInternId = f.jobintern_id,

//        //                        StudentName = s.St_firstname + " " + (s.St_middlename ?? "") + " " + s.St_lastname,
//        //                        RegNo = f.student_reg_no,

//        //                        JobTitle = ji.jobintern_title,
//        //                        Internship_Status = ja.completion_status,

//        //                        // Likert responses (text)
//        //                        Q1Response = f.q1_response,
//        //                        Q2Response = f.q2_response,
//        //                        Q3Response = f.q3_response,

//        //                        // numeric scores
//        //                        Q1Score = f.q1_score,
//        //                        Q2Score = f.q2_score,
//        //                        Q3Score = f.q3_score,

//        //                        AvgStar = (f.q1_score + f.q2_score + f.q3_score) / 3.0,

//        //                        Comment = f.overall_comment,
//        //                        CreatedAt = f.created_at
//        //                    }).ToList();

//        //        return Ok(new { success = true, data });
//        //    }
//        //    catch (Exception ex)
//        //    {
//        //        return Content(HttpStatusCode.InternalServerError, new { success = false, message = ex.Message });
//        //    }
//        //}

//        //[HttpGet]
//        //[Route("feedback/status/{appId:int}")]
//        //public IHttpActionResult GetTaskFeedbackStatus(int appId)
//        //{
//        //    try
//        //    {
//        //        bool hasSubmitted = db.InternshipFeedbackTasks.Any(f => f.app_id == appId);
//        //        return Ok(new { HasSubmitted = hasSubmitted });
//        //    }
//        //    catch (Exception ex)
//        //    {
//        //        return Content(HttpStatusCode.InternalServerError, new { Message = ex.Message });
//        //    }
//        //}

//        ////////////////////////////////// Task 1 end ////////////////////////////////////


//        /////////////////////////////////  Task 2 start /////////////////////////////////


//        //[HttpPost]
//        //[Route("student/submit-star-feedback")]
//        //public IHttpActionResult SubmitStarFeedback(StarFeedbackDto dto)
//        //{
//        //    if (dto == null)
//        //        return Content(HttpStatusCode.BadRequest, new { Message = "Invalid payload" });

//        //    if (dto.StarRating < 1 || dto.StarRating > 5)
//        //        return Content(HttpStatusCode.BadRequest, new { Message = "Rating must be between 1 and 5" });

//        //    try
//        //    {
//        //        using (var db = new ILOMSDBEntities())
//        //        {
//        //            // Prevent duplicate rating for same internship by same student
//        //            var already = db.InternshipStarFeedbacks.FirstOrDefault(x =>
//        //                x.AppId == dto.AppId &&
//        //                x.JobInternId == dto.JobInternId &&
//        //                x.StudentRegNo == dto.StudentRegNo);

//        //            if (already != null)
//        //            {
//        //                return Content(HttpStatusCode.Conflict,
//        //                    new { Message = "You have already submitted a star rating." });
//        //            }

//        //            var entry = new InternshipStarFeedback
//        //            {
//        //                AppId = dto.AppId,
//        //                JobInternId = dto.JobInternId,
//        //                StudentRegNo = dto.StudentRegNo,
//        //                StarRating = dto.StarRating,
//        //                Comment = dto.Comment ?? "",
//        //                CreatedOn = DateTime.Now // ← important
//        //            };

//        //            db.InternshipStarFeedbacks.Add(entry);
//        //            db.SaveChanges();


//        //            return Ok(new { Message = "Star feedback submitted successfully." });
//        //        }
//        //    }
//        //    catch (Exception ex)
//        //    {
//        //        return Content(HttpStatusCode.InternalServerError,
//        //            new { Message = "Server error", Error = ex.Message });
//        //    }
//        //}

//        //public class StarFeedbackDto
//        //{
//        //    public int AppId { get; set; }
//        //    public int JobInternId { get; set; }
//        //    public string StudentRegNo { get; set; }
//        //    public int StarRating { get; set; }
//        //    public string Comment { get; set; }
//        //}
//        //[HttpGet]
//        //[Route("student/has-star-feedback/{regNo}/{jobInternId}")]
//        //public IHttpActionResult HasStarFeedback(string regNo, int jobInternId)
//        //{
//        //    var exists = db.InternshipStarFeedbacks
//        //        .Any(x => x.StudentRegNo == regNo && x.JobInternId == jobInternId);

//        //    return Ok(new { HasSubmitted = exists });
//        //}

//        //[HttpGet]
//        //[Route("AD/getCompanyRatingV2/{companyId}")]
//        //public IHttpActionResult GetCompanyRatingV2(int companyId)
//        //{
//        //    try
//        //    {
//        //        var q = from s in db.InternshipStarFeedbacks
//        //                join a in db.JobApplications on s.AppId equals a.app_id
//        //                join j in db.JobInternships on a.job_id equals j.jobintern_id
//        //                where j.c_id == companyId
//        //                select s.StarRating;

//        //        var total = q.Count();

//        //        if (total == 0)
//        //            return Ok(new { TotalStudents = 0, StarRating = 0, FinalRating = 0 });

//        //        var avg = q.Average();

//        //        return Ok(new
//        //        {
//        //            TotalStudents = total,
//        //            StarRating = Math.Round(avg, 1),
//        //            FinalRating = Math.Round(avg * 20, 1) // Optional percentage
//        //        });
//        //    }
//        //    catch (Exception ex)
//        //    {
//        //        return Content(HttpStatusCode.InternalServerError,
//        //            new { Message = "Server error", Error = ex.Message });
//        //    }
//        //}

//        //[HttpGet]
//        //[Route("AD/companyfeedbackV2/{companyId}")]
//        //public IHttpActionResult GetCompanyFeedbackV2(int companyId)
//        //{
//        //    try
//        //    {
//        //        using (var db = new ILOMSDBEntities())
//        //        {
//        //            var feedbackList = (from f in db.InternshipStarFeedbacks
//        //                                join a in db.JobApplications on f.AppId equals a.app_id
//        //                                join j in db.JobInternships on f.JobInternId equals j.jobintern_id
//        //                                join s in db.Students on f.StudentRegNo equals s.Reg_No
//        //                                where j.c_id == companyId
//        //                                select new
//        //                                {
//        //                                    f.Id,
//        //                                    StudentName = s.St_firstname,
//        //                                    RegNo = s.Reg_No,
//        //                                    JobTitle = j.jobintern_title,
//        //                                    Internship_Status = a.completion_status,
//        //                                    StarRating = f.StarRating,
//        //                                    Comment = f.Comment,
//        //                                    feedback_date = f.CreatedOn
//        //                                }).ToList();

//        //            return Ok(new { data = feedbackList });
//        //        }
//        //    }
//        //    catch (Exception ex)
//        //    {
//        //        return Content(HttpStatusCode.InternalServerError, new { Message = "Server error", Error = ex.Message });
//        //    }
//        //}

//        ////////////////////////////////// Task 2 end ////////////////////////////////////


//        //////////////////////////////// Task 3 start ////////////////////////////////////

//        public class CompanyStudentFeedbackDto
//        {
//            public int AppId { get; set; }
//            public int JobInternId { get; set; }
//            public string StudentRegNo { get; set; }
//            public int CompanyId { get; set; }
//            //public string CompletionStatus { get; set; }

//            //public string TaskPerformance { get; set; }
//            public int? ProfessionalismRating { get; set; }
//            public int? CommunicationRating { get; set; }
//            public int? PunctualityRating { get; set; }
//            public int? TeamworkRating { get; set; }
//            public int? InitiativeRating { get; set; }

//            //public string Strengths { get; set; }
//            //public string WeakAreas { get; set; }
//            //public string OverallRemarks { get; set; }
//        }


//        [HttpPost]
//        [Route("companyfeedback")]
//        public IHttpActionResult SubmitCompanyFeedback([FromBody] CompanyStudentFeedbackDto dto)
//        {
//            if (dto == null) return BadRequest("Feedback data is required.");

//            try
//            {
//                var feedback = new CompanyStudentFeedback
//                {
//                    AppId = dto.AppId,
//                    JobInternId = dto.JobInternId,
//                    StudentRegNo = dto.StudentRegNo,
//                    CompanyId = dto.CompanyId,
//                    //CompletionStatus = dto.CompletionStatus,

//                    //TaskPerformance = dto.TaskPerformance,
//                    ProfessionalismRating = dto.ProfessionalismRating,
//                    CommunicationRating = dto.CommunicationRating,
//                    PunctualityRating = dto.PunctualityRating,
//                    TeamworkRating = dto.TeamworkRating,
//                    InitiativeRating = dto.InitiativeRating,

//                    //Strengths = dto.Strengths,
//                    //WeakAreas = dto.WeakAreas,
//                    //OverallRemarks = dto.OverallRemarks,
//                    FeedbackDate = DateTime.Now
//                };

//                db.CompanyStudentFeedbacks.Add(feedback);
//                db.SaveChanges();

//                return Ok(new { success = true, message = "Feedback submitted successfully." });
//            }
//            catch (Exception ex)
//            {
//                return InternalServerError(ex);
//            }
//        }

//               //2️⃣ API to Get Feedback by Company
//        [HttpGet]
//        [Route("companyfeedback/{companyId}")]
//    public IHttpActionResult GetCompanyFeedback(int companyId)
//    {
//        try
//        {
//            var feedbacks = db.CompanyStudentFeedbacks
//                              .Where(f => f.CompanyId == companyId)
//                              .OrderByDescending(f => f.FeedbackDate)
//                              .Select(f => new
//                              {
//                                  f.FeedbackId,
//                                  f.AppId,
//                                  f.JobInternId,
//                                  f.StudentRegNo,
//                                  f.CompletionStatus,
//                                  f.TaskPerformance,
//                                  f.ProfessionalismRating,
//                                  f.CommunicationRating,
//                                  f.PunctualityRating,
//                                  f.TeamworkRating,
//                                  f.InitiativeRating,
//                                  f.Strengths,
//                                  f.WeakAreas,
//                                  f.OverallRemarks,
//                                  f.FeedbackDate
//                              }).ToList();

//            return Ok(new { success = true, data = feedbacks });
//        }
//        catch (Exception ex)
//        {
//            return InternalServerError(ex);
//        }
//    }

//    //public class CompanyStudentFeedbackDto
//    //{
//    //    public int AppId { get; set; }
//    //    public int JobInternId { get; set; }
//    //    public string StudentRegNo { get; set; }
//    //    public int CompanyId { get; set; }
//    //    //public string CompletionStatus { get; set; }

//    //    //public string TeamWork { get; set; }
//    //    public int? TeamWork { get; set; }
//    //    public int? Communication { get; set; }
//    //    public int? Deadline_Management { get; set; }
//    //    public int? Development { get; set; }
//    //    public int? Ethics { get; set; }

//    //    //public string Strengths { get; set; }
//    //    //public string WeakAreas { get; set; }
//    //    //public string OverallRemarks { get; set; }
//    //}


//    //[HttpGet]
//    //[Route("companyfeedback/{companyId}")]
//    //public IHttpActionResult GetCompanyFeedback(int companyId)
//    //{
//    //    try
//    //    {
//    //        var feedbacks = db.CompanyStudentFeedbackTask1
//    //                          .Where(f => f.CompanyId == companyId)
//    //                          .OrderByDescending(f => f.FeedbackDate)
//    //                          .Select(f => new
//    //                          {
//    //                              f.FeedbackId,
//    //                              f.AppId,
//    //                              f.JobInternId,
//    //                              f.StudentRegNo,

//    //                              f.TeamWork,
//    //                              f.Communication,
//    //                              f.Deadline_Management,
//    //                              f.Development,
//    //                              f.Ethics,

//    //                              f.FeedbackDate
//    //                          }).ToList();

//    //        return Ok(new { success = true, data = feedbacks });
//    //    }
//    //    catch (Exception ex)
//    //    {
//    //        return InternalServerError(ex);
//    //    }
//    //}


//    ////3️⃣ API to Get Feedback for a Specific Student
//    //[HttpGet]
//    //    [Route("studentfeedback/{regNo}")]
//    //    public IHttpActionResult GetStudentFeedback(string regNo)
//    //    {
//    //        try
//    //        {
//    //            var feedbacks = db.CompanyStudentFeedbacks
//    //                              .Where(f => f.StudentRegNo == regNo)
//    //                              .OrderByDescending(f => f.FeedbackDate)
//    //                              .Select(f => new
//    //                              {
//    //                                  f.FeedbackId,
//    //                                  f.CompanyId,
//    //                                  f.JobInternId,
//    //                                  f.CompletionStatus,
//    //                                  f.TaskPerformance,
//    //                                  f.ProfessionalismRating,
//    //                                  f.CommunicationRating,
//    //                                  f.PunctualityRating,
//    //                                  f.TeamworkRating,
//    //                                  f.InitiativeRating,
//    //                                  f.Strengths,
//    //                                  f.WeakAreas,
//    //                                  f.OverallRemarks,
//    //                                  f.FeedbackDate
//    //                              }).ToList();

//    //            return Ok(new { success = true, data = feedbacks });
//    //        }
//    //        catch (Exception ex)
//    //        {
//    //            return InternalServerError(ex);
//    //        }
//    //    }

//        [HttpGet]
//        [Route("AD/companyfeedback/{appId:int}/{jobInternId:int}/{studentRegNo}/{companyId:int}")]
//        public IHttpActionResult GetStudentCompanyFeedback(int appId, int jobInternId, string studentRegNo, int companyId)
//        {
//            var feedback = db.CompanyStudentFeedbacks
//                .Where(f => f.AppId == appId
//                         && f.JobInternId == jobInternId
//                         && f.StudentRegNo == studentRegNo
//                         && f.CompanyId == companyId)
//                .FirstOrDefault();

//            if (feedback == null)
//                return NotFound();

//            return Ok(feedback);
//        }

//        [HttpGet]
//        [Route("getcompanyfeedbackbystudent/{regNo}")]
//        public IHttpActionResult GetCompanyFeedbackByStudent(string regNo)
//        {
//            try
//            {
//                regNo = regNo.Trim();

//                var feedbacks = db.CompanyStudentFeedbacks
//                    .Where(f => f.StudentRegNo.ToLower() == regNo.ToLower())
//                    .Select(f => new
//                    {
//                        f.FeedbackId,
//                        f.StudentRegNo,
//                        f.CompanyId,
//                        f.JobInternId,
//                        f.CompletionStatus,
//                        f.TaskPerformance,
//                        f.ProfessionalismRating,
//                        f.CommunicationRating,
//                        f.PunctualityRating,
//                        f.TeamworkRating,
//                        f.InitiativeRating,
//                        f.Strengths,
//                        f.WeakAreas,
//                        f.OverallRemarks,
//                        f.FeedbackDate
//                    })
//                    .ToList();

//                if (feedbacks == null || !feedbacks.Any())
//                    return Ok(new { success = true, data = new List<object>() });

//                return Ok(new { success = true, data = feedbacks });
//            }
//            catch (Exception ex)
//            {
//                return InternalServerError(ex);
//            }
//        }

//        //[HttpGet]
//        //[Route("joinedstudents/sorted/{companyId}")]
//        //public IHttpActionResult GetJoinedStudentsSorted(int companyId)
//        //{
//        //    try
//        //    {
//        //        var students = (from app in db.JobApplications
//        //                        join job in db.JobInternships on app.job_id equals job.jobintern_id
//        //                        join student in db.Students on app.Reg_No equals student.Reg_No
//        //                        where job.c_id == companyId && app.joining_status == "joined"
//        //                        select new
//        //                        {
//        //                            app.app_id,
//        //                            job.jobintern_title,
//        //                            student.St_firstname,
//        //                            student.s_email,

//        //                            app.Reg_No,
//        //                            job.jobintern_id,
//        //                            app.joining_date,
//        //                            Feedbacks = app.CompanyStudentFeedbacks
//        //                        })
//        //                        .ToList()
//        //                        .Select(s => new
//        //                        {
//        //                            s.app_id,
//        //                            s.jobintern_id,
//        //                            s.St_firstname,
//        //                            s.s_email,

//        //                            s.Reg_No,

//        //                            JoiningDate = s.joining_date?.ToString("yyyy-MM-dd"),
//        //                            AvgRating = s.Feedbacks != null && s.Feedbacks.Any()
//        //                                ? s.Feedbacks.Average(f =>
//        //                                    ((f.ProfessionalismRating ?? 0) +
//        //                                     (f.CommunicationRating ?? 0) +
//        //                                     (f.PunctualityRating ?? 0) +
//        //                                     (f.TeamworkRating ?? 0) +
//        //                                     (f.InitiativeRating ?? 0)) / 5.0)
//        //                                : 0
//        //                        })
//        //                        .OrderByDescending(x => x.AvgRating)
//        //                        .ToList();

//        //        return Ok(new { success = true, data = students });
//        //    }
//        //    catch (Exception ex)
//        //    {
//        //        return InternalServerError(ex);
//        //    }
//        //}

//        [HttpGet]
//        [Route("joinedstudents/sorted/{companyId}")]
//        public IHttpActionResult GetJoinedStudentsSorted(int companyId)
//        {
//            try
//            {
//                var students = (from app in db.JobApplications
//                                join job in db.JobInternships on app.job_id equals job.jobintern_id
//                                join student in db.Students on app.Reg_No equals student.Reg_No
//                                where job.c_id == companyId && app.joining_status == "joined"
//                                select new
//                                {
//                                    app.app_id,
//                                    job.jobintern_title,
//                                    student.St_firstname,
//                                    student.s_email,

//                                    app.Reg_No,
//                                    job.jobintern_id,
//                                    app.joining_date,
//                                    Feedbacks = app.CompanyStudentFeedbacks
//                                })
//                                .ToList()
//                                .Select(s => new
//                                {
//                                    s.app_id,
//                                    s.jobintern_id,
//                                    s.St_firstname,
//                                    s.s_email,

//                                    s.Reg_No,

//                                    JoiningDate = s.joining_date?.ToString("yyyy-MM-dd"),
//                                    AvgRating = s.Feedbacks != null && s.Feedbacks.Any()
//                                        ? s.Feedbacks.Average(f =>
//                                            ((f.ProfessionalismRating ?? 0) +
//                                             (f.CommunicationRating ?? 0) +
//                                             (f.PunctualityRating ?? 0) +
//                                             (f.TeamworkRating ?? 0) +
//                                             (f.InitiativeRating ?? 0)) / 5.0)
//                                        : 0
//                                })
//                                .OrderByDescending(x => x.AvgRating)
//                                .ToList();

//                return Ok(new { success = true, data = students });
//            }
//            catch (Exception ex)
//            {
//                return InternalServerError(ex);
//            }
//        }


//        //////////////////////////////// Task 3 end ////////////////////////////////////


//        //////////////////////////////// Task 4 start ////////////////////////////////////
//        //[HttpGet]
//        //[Route("GetEligibleStudentsByStatus")]
//        //public IHttpActionResult GetEligibleStudentsByStatus(
//        //    string status = null,
//        //    int? semesterNumber = null,
//        //    int page = 1,
//        //    int pageSize = 20)
//        //{
//        //    try
//        //    {
//        //        // Step 1: Fetch all students (semester 4+)
//        //        var studentsList = db.Students
//        //            .Where(s => !string.IsNullOrEmpty(s.Semester_no))
//        //            .ToList(); // memory to avoid LINQ to Entities error

//        //        var resultList = new List<object>();

//        //        foreach (var s in studentsList)
//        //        {
//        //            int semNumber = CalculateSemesterNumber(s.Semester_no);

//        //            // Only semester 4+ students
//        //            if (semNumber < 4)
//        //                continue;

//        //            // Semester filter
//        //            if (semesterNumber.HasValue && semNumber != semesterNumber.Value)
//        //                continue;

//        //            // Fetch single internship application (1 student 1 internship)
//        //            var app = db.JobApplications.FirstOrDefault(a => a.Reg_No == s.Reg_No);

//        //            string internshipStatus;
//        //            object applicationDetails = null;

//        //            if (app == null)
//        //            {
//        //                internshipStatus = "not_applied";
//        //            }
//        //            else
//        //            {
//        //                internshipStatus = app.completion_status ?? "not_started";

//        //                // Prepare full internship details
//        //                applicationDetails = new
//        //                {
//        //                    app.app_id,
//        //                    app.job_id,
//        //                    app.apply_date,
//        //                    app.status,
//        //                    app.joining_status,
//        //                    app.completion_status,
//        //                    app.joining_date,
//        //                    app.expected_end_date,
//        //                    app.actual_end_date,
//        //                    app.company_remarks,
//        //                    app.student_feedback,
//        //                    app.certificate_issued,
//        //                    app.certificate_issue_date
//        //                };
//        //            }

//        //            // Status filter
//        //            if (!string.IsNullOrEmpty(status) && status != internshipStatus)
//        //                continue;

//        //            // Add to result
//        //            resultList.Add(new
//        //            {
//        //                s.Reg_No,
//        //                FullName = (s.St_firstname + " " + (s.St_middlename ?? "") + " " + s.St_lastname).Trim(),
//        //                StartSemester = s.Semester_no,
//        //                SemesterNumber = semNumber,
//        //                InternshipStatus = internshipStatus,
//        //                ApplicationDetails = applicationDetails
//        //            });
//        //        }

//        //        // Pagination
//        //        var pagedResult = resultList.Skip((page - 1) * pageSize).Take(pageSize).ToList();

//        //        return Ok(new
//        //        {
//        //            Message = "Filtered students list",
//        //            Status = "Success",
//        //            Data = pagedResult,
//        //            TotalCount = resultList.Count
//        //        });
//        //    }
//        //    catch (Exception ex)
//        //    {
//        //        return Ok(new
//        //        {
//        //            Message = "Something went wrong.",
//        //            Status = "Error",
//        //            Error = ex.Message
//        //        });
//        //    }
//        //}

//        [HttpGet]
//        [Route("GetEligibleStudentsByStatus")]
//        public IHttpActionResult GetEligibleStudentsByStatus(
//     string status = "all",
//     int? semesterNumber = null,
//     string grade = "all",
//     int page = 1,
//     int pageSize = 20)
//        {
//            try
//            {
//                status = (status ?? "all").Trim().ToLower();
//                grade = (grade ?? "all").Trim(); // supports A+

//                if (page < 1) page = 1;
//                if (pageSize < 1) pageSize = 20;

//                var studentsList = db.Students
//                    .Where(s => !string.IsNullOrEmpty(s.Semester_no))
//                    .ToList();

//                var resultList = new List<dynamic>();

//                foreach (var s in studentsList)
//                {
//                    int semNumber = CalculateSemesterNumber(s.Semester_no);

//                    // ✅ eligibility: 5+
//                    if (semNumber < 5) continue;

//                    if (semesterNumber.HasValue && semNumber != semesterNumber.Value)
//                        continue;

//                    var app = db.JobApplications.FirstOrDefault(a => a.Reg_No == s.Reg_No);

//                    string internshipStatus = "not_applied";
//                    object applicationDetails = null;

//                    if (app != null)
//                    {
//                        var joining = (app.joining_status ?? "").Trim().ToLower();
//                        var completion = (app.completion_status ?? "").Trim().ToLower();

//                        if (joining == "joined") internshipStatus = "joined";
//                        else internshipStatus = "applied";

//                        if (completion == "ongoing") internshipStatus = "ongoing";
//                        else if (completion == "completed") internshipStatus = "completed";
//                        else if (completion == "not_completed") internshipStatus = "not_completed";

//                        // ✅ Internship + Company details
//                        var intern = db.JobInternships.FirstOrDefault(j => j.jobintern_id == app.job_id);
//                        string internshipTitle = intern?.jobintern_title;
//                        string companyName = null;

//                        if (intern != null)
//                        {
//                            var comp = db.Companies.FirstOrDefault(c => c.c_id == intern.c_id);
//                            companyName = comp?.c_name;
//                        }

//                        // ✅ Grade & Remarks from JobApplications (YOUR DB)
//                        string finalGrade = app.internship_grade;       // ✅ A+ etc
//                        string finalRemarks = app.internship_remarks;   // ✅ remarks

//                        // ✅ Grade filter applies when completed/not_completed
//                        if (grade != "all" && (internshipStatus == "completed" || internshipStatus == "not_completed"))
//                        {
//                            if (string.IsNullOrEmpty(finalGrade) ||
//                                !finalGrade.Equals(grade, StringComparison.OrdinalIgnoreCase))
//                                continue;
//                        }

//                        applicationDetails = new
//                        {
//                            app.app_id,
//                            app.job_id,
//                            internship_title = internshipTitle,
//                            company_name = companyName,

//                            app.apply_date,
//                            app.status,
//                            app.joining_status,
//                            app.completion_status,
//                            app.joining_date,
//                            app.expected_end_date,
//                            app.actual_end_date,

//                            internship_grade = finalGrade,          // ✅ send to frontend
//                            internship_remarks = finalRemarks,      // ✅ send to frontend

//                            app.company_remarks,
//                            app.student_feedback,
//                            app.certificate_issued,
//                            app.certificate_issue_date
//                        };
//                    }

//                    // status filter
//                    if (status != "all" && status != internshipStatus)
//                        continue;

//                    resultList.Add(new
//                    {
//                        s.Reg_No,
//                        FullName = (s.St_firstname + " " + (s.St_middlename ?? "") + " " + s.St_lastname).Trim(),
//                        StartSemester = s.Semester_no,
//                        SemesterNumber = semNumber,
//                        InternshipStatus = internshipStatus,
//                        ApplicationDetails = applicationDetails
//                    });
//                }

//                var summary = new
//                {
//                    total = resultList.Count,
//                    not_applied = resultList.Count(x => x.InternshipStatus == "not_applied"),
//                    applied = resultList.Count(x => x.InternshipStatus == "applied"),
//                    joined = resultList.Count(x => x.InternshipStatus == "joined"),
//                    ongoing = resultList.Count(x => x.InternshipStatus == "ongoing"),
//                    completed = resultList.Count(x => x.InternshipStatus == "completed"),
//                    not_completed = resultList.Count(x => x.InternshipStatus == "not_completed"),
//                };

//                var pagedResult = resultList
//                    .Skip((page - 1) * pageSize)
//                    .Take(pageSize)
//                    .ToList();

//                return Ok(new
//                {
//                    Message = "Filtered students list",
//                    Status = "Success",
//                    Summary = summary,
//                    Data = pagedResult,
//                    TotalCount = resultList.Count // ✅ this is your "Count: X"
//                });
//            }
//            catch (Exception ex)
//            {
//                return Ok(new
//                {
//                    Message = "Something went wrong.",
//                    Status = "Error",
//                    Error = ex.Message
//                });
//            }
//        }


//        // Helper: Calculate semester number
//        private int CalculateSemesterNumber(string semester_no)
//        {
//            semester_no = semester_no.Trim().ToUpper();
//            if (string.IsNullOrEmpty(semester_no) || semester_no.Length < 6)
//                return 0;

//            string yearPart = semester_no.Substring(0, 4);
//            string startType = semester_no.Substring(4, 2);

//            if (!int.TryParse(yearPart, out int startYear))
//                return 0;

//            int currentYear = DateTime.Now.Year;
//            int currentMonth = DateTime.Now.Month;
//            string currentType = currentMonth >= 1 && currentMonth <= 6 ? "SM" : "FM";

//            int semesterNumber = (currentYear - startYear) * 2;
//            if (startType == "FM") semesterNumber -= 1;
//            if (currentType == "FM") semesterNumber += 2;
//            else semesterNumber += 1;

//            return semesterNumber;
//        }

//    }
//}

using ILOMSAppWebApi.Models;
using ILOMSAppWebApi.Models.DTOs;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Web.Http;

namespace ILOMSAppWebApi.Controllers
{
    [RoutePrefix("api/task")]
    public class TaskController : ApiController
    {
        private readonly ILOMSDBEntities db = new ILOMSDBEntities();
        /////////////////////  Task 1 start /////////////////////////////////////////////

        // ----------------------------
        // Helper: Likert Text -> Score
        // ----------------------------
        private int MapLikertToScore(string response)
        {
            if (string.IsNullOrWhiteSpace(response))
                throw new Exception("Likert response is required.");

            string r = response.Trim();

            switch (r)
            {
                case "Strongly Agree": return 5;
                case "Agree": return 4;
                case "Neutral": return 3;
                case "Disagree": return 2;
                case "Strongly Disagree": return 1;
                default: throw new Exception("Invalid Likert response. Allowed: Strongly Agree, Agree, Neutral, Disagree, Strongly Disagree");
            }
        }

        // ==========================================================
        // 1) SUBMIT FEEDBACK (Student -> Company) [Separate Task]
        // Rule: Only if completion_status is ongoing OR completed
        // ==========================================================
        [HttpPost]
        [Route("feedback/submit")]
        public IHttpActionResult SubmitLikertFeedback([FromBody] InternshipFeedbackTaskSubmitDTO dto)
        {
            try
            {
                // 1) Basic validation
                if (dto == null)
                    return Content(HttpStatusCode.BadRequest, new { Message = "Invalid payload." });

                if (dto.AppId <= 0 || string.IsNullOrWhiteSpace(dto.StudentRegNo))
                    return Content(HttpStatusCode.BadRequest, new { Message = "AppId and StudentRegNo are required." });

                // 2) Verify application belongs to student and is eligible for feedback
                var app = db.JobApplications.FirstOrDefault(a =>
                    a.app_id == dto.AppId &&
                    a.Reg_No == dto.StudentRegNo
                );

                if (app == null)
                    return Content(HttpStatusCode.BadRequest, new { Message = "Application not found for this student." });

                // Only allow if ongoing or completed
                var st = (app.completion_status ?? "").Trim().ToLower();
                if (st != "ongoing" && st != "completed")
                {
                    return Content(HttpStatusCode.BadRequest, new
                    {
                        Message = "Feedback is allowed only when internship status is ongoing or completed.",
                        CurrentStatus = app.completion_status
                    });
                }

                // 3) Prevent duplicate feedback for same application
                var existing = db.InternshipFeedbackTasks.FirstOrDefault(f => f.app_id == dto.AppId);
                if (existing != null)
                    return Content(HttpStatusCode.BadRequest, new { Message = "Feedback already submitted for this application." });

                // 4) Convert Likert responses into numeric scores
                int q1 = MapLikertToScore(dto.Q1Response);
                int q2 = MapLikertToScore(dto.Q2Response);
                int q3 = MapLikertToScore(dto.Q3Response);

                // 5) Save feedback record in new table
                var feedback = new InternshipFeedbackTask
                {
                    app_id = dto.AppId,
                    jobintern_id = app.job_id,
                    student_reg_no = dto.StudentRegNo,

                    q1_response = dto.Q1Response?.Trim(),
                    q2_response = dto.Q2Response?.Trim(),
                    q3_response = dto.Q3Response?.Trim(),

                    q1_score = q1,
                    q2_score = q2,
                    q3_score = q3,

                    overall_comment = dto.OverallComment,
                    created_at = DateTime.Now
                };

                db.InternshipFeedbackTasks.Add(feedback);
                db.SaveChanges();

                // 6) Return success + computed average for confirmation
                double avgStar = Math.Round((q1 + q2 + q3) / 3.0, 2);

                return Ok(new
                {
                    Message = "Likert feedback submitted successfully.",
                    FeedbackId = feedback.feedback_id,
                    AvgStar = avgStar
                });
            }
            catch (Exception ex)
            {
                return Content(HttpStatusCode.InternalServerError, new
                {
                    Message = "Error while submitting feedback.",
                    Error = ex.Message
                });
            }
        }

        // ==========================================================
        // 2) GET COMPANY RATING (Single company)
        // Returns: StarRating + TotalReviews
        // ==========================================================
        [HttpGet]
        [Route("company-rating/{companyId:int}")]
        public IHttpActionResult GetCompanyRating(int companyId)
        {
            try
            {
                // All feedback rows for internships of this company
                var feedbacks = (from f in db.InternshipFeedbackTasks
                                 join ji in db.JobInternships on f.jobintern_id equals ji.jobintern_id
                                 where ji.c_id == companyId
                                 select new { f.q1_score, f.q2_score, f.q3_score }).ToList();

                if (feedbacks.Count == 0)
                {
                    return Ok(new
                    {
                        CompanyId = companyId,
                        StarRating = 0.0,
                        TotalReviews = 0
                    });
                }

                // Per feedback avg
                var avgStars = feedbacks.Select(x => (x.q1_score + x.q2_score + x.q3_score) / 3.0).ToList();
                double companyStar = avgStars.Average();

                return Ok(new
                {
                    CompanyId = companyId,
                    StarRating = Math.Round(companyStar, 2),
                    TotalReviews = feedbacks.Count
                });
            }
            catch (Exception ex)
            {
                return Content(HttpStatusCode.InternalServerError, new { Message = ex.Message });
            }
        }

        // ==========================================================
        // 3) GET ALL COMPANIES WITH RATING (Sorted: High -> Low)
        // This is the endpoint you use to show "Top companies"
        // ==========================================================
        [HttpGet]
        [Route("companies/top")]
        public IHttpActionResult GetTopCompanies()
        {
            try
            {
                // Step 1: base companies list
                var companies = db.Companies.Select(c => new
                {
                    c.c_id,
                    c.c_name,
                    c.c_logo
                }).ToList();

                // Step 2: calculate rating per company
                var result = companies.Select(c =>
                {
                    var feedbacks = (from f in db.InternshipFeedbackTasks
                                     join ji in db.JobInternships on f.jobintern_id equals ji.jobintern_id
                                     where ji.c_id == c.c_id
                                     select new { f.q1_score, f.q2_score, f.q3_score }).ToList();

                    double star = 0.0;
                    int count = feedbacks.Count;

                    if (count > 0)
                    {
                        star = feedbacks
                            .Select(x => (x.q1_score + x.q2_score + x.q3_score) / 3.0)
                            .Average();
                    }

                    return new CompanyRatingResultDTO
                    {
                        CompanyId = c.c_id,
                        CompanyName = c.c_name,
                        CompanyLogo = c.c_logo,
                        StarRating = Math.Round(star, 2),
                        TotalReviews = count
                    };
                })
                // Sort: highest rating first, then more reviews first
                .OrderByDescending(x => x.StarRating)
                .ThenByDescending(x => x.TotalReviews)
                .ToList();

                return Ok(new
                {
                    Message = "Top companies by Likert-based rating.",
                    Data = result
                });
            }
            catch (Exception ex)
            {
                return Content(HttpStatusCode.InternalServerError, new { Message = ex.Message });
            }
        }
        [HttpGet]
        [Route("feedback/company/{companyId:int}")]
        public IHttpActionResult GetCompanyLikertFeedback(int companyId)
        {
            try
            {
                var data = (from f in db.InternshipFeedbackTasks
                            join ja in db.JobApplications on f.app_id equals ja.app_id
                            join ji in db.JobInternships on f.jobintern_id equals ji.jobintern_id
                            join s in db.Students on f.student_reg_no equals s.Reg_No
                            where ji.c_id == companyId
                            orderby f.created_at descending
                            select new
                            {
                                f.feedback_id,
                                AppId = f.app_id,
                                JobInternId = f.jobintern_id,

                                StudentName = s.St_firstname + " " + (s.St_middlename ?? "") + " " + s.St_lastname,
                                RegNo = f.student_reg_no,

                                JobTitle = ji.jobintern_title,
                                Internship_Status = ja.completion_status,

                                // Likert responses (text)
                                Q1Response = f.q1_response,
                                Q2Response = f.q2_response,
                                Q3Response = f.q3_response,

                                // numeric scores
                                Q1Score = f.q1_score,
                                Q2Score = f.q2_score,
                                Q3Score = f.q3_score,

                                AvgStar = (f.q1_score + f.q2_score + f.q3_score) / 3.0,

                                Comment = f.overall_comment,
                                CreatedAt = f.created_at
                            }).ToList();

                return Ok(new { success = true, data });
            }
            catch (Exception ex)
            {
                return Content(HttpStatusCode.InternalServerError, new { success = false, message = ex.Message });
            }
        }

        [HttpGet]
        [Route("feedback/status/{appId:int}")]
        public IHttpActionResult GetTaskFeedbackStatus(int appId)
        {
            try
            {
                bool hasSubmitted = db.InternshipFeedbackTasks.Any(f => f.app_id == appId);
                return Ok(new { HasSubmitted = hasSubmitted });
            }
            catch (Exception ex)
            {
                return Content(HttpStatusCode.InternalServerError, new { Message = ex.Message });
            }
        }

        //////////////////////////////// Task 1 end ////////////////////////////////////


        ///////////////////////////////  Task 2 start /////////////////////////////////


        [HttpPost]
        [Route("student/submit-star-feedback")]
        public IHttpActionResult SubmitStarFeedback(StarFeedbackDto dto)
        {
            if (dto == null)
                return Content(HttpStatusCode.BadRequest, new { Message = "Invalid payload" });

            if (dto.StarRating < 1 || dto.StarRating > 5)
                return Content(HttpStatusCode.BadRequest, new { Message = "Rating must be between 1 and 5" });

            try
            {
                using (var db = new ILOMSDBEntities())
                {
                    // Prevent duplicate rating for same internship by same student
                    var already = db.InternshipStarFeedbacks.FirstOrDefault(x =>
                        x.AppId == dto.AppId &&
                        x.JobInternId == dto.JobInternId &&
                        x.StudentRegNo == dto.StudentRegNo);

                    if (already != null)
                    {
                        return Content(HttpStatusCode.Conflict,
                            new { Message = "You have already submitted a star rating." });
                    }

                    var entry = new InternshipStarFeedback
                    {
                        AppId = dto.AppId,
                        JobInternId = dto.JobInternId,
                        StudentRegNo = dto.StudentRegNo,
                        StarRating = dto.StarRating,
                        Comment = dto.Comment ?? "",
                        CreatedOn = DateTime.Now // ← important
                    };

                    db.InternshipStarFeedbacks.Add(entry);
                    db.SaveChanges();


                    return Ok(new { Message = "Star feedback submitted successfully." });
                }
            }
            catch (Exception ex)
            {
                return Content(HttpStatusCode.InternalServerError,
                    new { Message = "Server error", Error = ex.Message });
            }
        }

        public class StarFeedbackDto
        {
            public int AppId { get; set; }
            public int JobInternId { get; set; }
            public string StudentRegNo { get; set; }
            public int StarRating { get; set; }
            public string Comment { get; set; }
        }
        [HttpGet]
        [Route("student/has-star-feedback/{regNo}/{jobInternId}")]
        public IHttpActionResult HasStarFeedback(string regNo, int jobInternId)
        {
            var exists = db.InternshipStarFeedbacks
                .Any(x => x.StudentRegNo == regNo && x.JobInternId == jobInternId);

            return Ok(new { HasSubmitted = exists });
        }

        [HttpGet]
        [Route("AD/getCompanyRatingV2/{companyId}")]
        public IHttpActionResult GetCompanyRatingV2(int companyId)
        {
            try
            {
                var q = from s in db.InternshipStarFeedbacks
                        join a in db.JobApplications on s.AppId equals a.app_id
                        join j in db.JobInternships on a.job_id equals j.jobintern_id
                        where j.c_id == companyId
                        select s.StarRating;

                var total = q.Count();

                if (total == 0)
                    return Ok(new { TotalStudents = 0, StarRating = 0, FinalRating = 0 });

                var avg = q.Average();

                return Ok(new
                {
                    TotalStudents = total,
                    StarRating = Math.Round(avg, 1),
                    FinalRating = Math.Round(avg * 20, 1) // Optional percentage
                });
            }
            catch (Exception ex)
            {
                return Content(HttpStatusCode.InternalServerError,
                    new { Message = "Server error", Error = ex.Message });
            }
        }

        [HttpGet]
        [Route("AD/companyfeedbackV2/{companyId}")]
        public IHttpActionResult GetCompanyFeedbackV2(int companyId)
        {
            try
            {
                using (var db = new ILOMSDBEntities())
                {
                    var feedbackList = (from f in db.InternshipStarFeedbacks
                                        join a in db.JobApplications on f.AppId equals a.app_id
                                        join j in db.JobInternships on f.JobInternId equals j.jobintern_id
                                        join s in db.Students on f.StudentRegNo equals s.Reg_No
                                        where j.c_id == companyId
                                        select new
                                        {
                                            f.Id,
                                            StudentName = s.St_firstname,
                                            RegNo = s.Reg_No,
                                            JobTitle = j.jobintern_title,
                                            Internship_Status = a.completion_status,
                                            StarRating = f.StarRating,
                                            Comment = f.Comment,
                                            feedback_date = f.CreatedOn
                                        }).ToList();

                    return Ok(new { data = feedbackList });
                }
            }
            catch (Exception ex)
            {
                return Content(HttpStatusCode.InternalServerError, new { Message = "Server error", Error = ex.Message });
            }
        }

        //////////////////////////////// Task 2 end ////////////////////////////////////


        //////////////////////////////// Task 3 start ////////////////////////////////////


        [HttpPost]
        [Route("companyfeedback")]
        public IHttpActionResult SubmitCompanyFeedback([FromBody] CompanyStudentFeedbackDto dto)
        {
            if (dto == null) return BadRequest("Feedback data is required.");

            try
            {
                var feedback = new CompanyStudentFeedback
                {
                    AppId = dto.AppId,
                    JobInternId = dto.JobInternId,
                    StudentRegNo = dto.StudentRegNo,
                    CompanyId = dto.CompanyId,
                    //CompletionStatus = dto.CompletionStatus,

                    //TaskPerformance = dto.TaskPerformance,
                    ProfessionalismRating = dto.ProfessionalismRating,
                    CommunicationRating = dto.CommunicationRating,
                    PunctualityRating = dto.PunctualityRating,
                    TeamworkRating = dto.TeamworkRating,
                    InitiativeRating = dto.InitiativeRating,

                    //Strengths = dto.Strengths,
                    //WeakAreas = dto.WeakAreas,
                    //OverallRemarks = dto.OverallRemarks,
                    FeedbackDate = DateTime.Now
                };

                db.CompanyStudentFeedbacks.Add(feedback);
                db.SaveChanges();

                return Ok(new { success = true, message = "Feedback submitted successfully." });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }
        public class CompanyStudentFeedbackDto
        {
            public int AppId { get; set; }
            public int JobInternId { get; set; }
            public string StudentRegNo { get; set; }
            public int CompanyId { get; set; }
            //public string CompletionStatus { get; set; }

            //public string TaskPerformance { get; set; }
            public int? ProfessionalismRating { get; set; }
            public int? CommunicationRating { get; set; }
            public int? PunctualityRating { get; set; }
            public int? TeamworkRating { get; set; }
            public int? InitiativeRating { get; set; }

            //public string Strengths { get; set; }
            //public string WeakAreas { get; set; }
            //public string OverallRemarks { get; set; }
        }

        //       2️⃣ API to Get Feedback by Company 
        [HttpGet]
        [Route("companyfeedback/{companyId}")]
        public IHttpActionResult GetCompanyFeedback(int companyId)
        {
            try
            {
                var feedbacks = db.CompanyStudentFeedbacks
                                  .Where(f => f.CompanyId == companyId)
                                  .OrderByDescending(f => f.FeedbackDate)
                                  .Select(f => new
                                  {
                                      f.FeedbackId,
                                      f.AppId,
                                      f.JobInternId,
                                      f.StudentRegNo,
                                      f.CompletionStatus,
                                      f.TaskPerformance,
                                      f.ProfessionalismRating,
                                      f.CommunicationRating,
                                      f.PunctualityRating,
                                      f.TeamworkRating,
                                      f.InitiativeRating,
                                      f.Strengths,
                                      f.WeakAreas,
                                      f.OverallRemarks,
                                      f.FeedbackDate
                                  }).ToList();

                return Ok(new { success = true, data = feedbacks });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        //3️⃣ API to Get Feedback for a Specific Student
        [HttpGet]
        [Route("studentfeedback/{regNo}")]
        public IHttpActionResult GetStudentFeedback(string regNo)
        {
            try
            {
                var feedbacks = db.CompanyStudentFeedbacks
                                  .Where(f => f.StudentRegNo == regNo)
                                  .OrderByDescending(f => f.FeedbackDate)
                                  .Select(f => new
                                  {
                                      f.FeedbackId,
                                      f.CompanyId,
                                      f.JobInternId,
                                      f.CompletionStatus,
                                      f.TaskPerformance,
                                      f.ProfessionalismRating,
                                      f.CommunicationRating,
                                      f.PunctualityRating,
                                      f.TeamworkRating,
                                      f.InitiativeRating,
                                      f.Strengths,
                                      f.WeakAreas,
                                      f.OverallRemarks,
                                      f.FeedbackDate
                                  }).ToList();

                return Ok(new { success = true, data = feedbacks });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        [HttpGet]
        [Route("AD/companyfeedback/{appId:int}/{jobInternId:int}/{studentRegNo}/{companyId:int}")]
        public IHttpActionResult GetStudentCompanyFeedback(int appId, int jobInternId, string studentRegNo, int companyId)
        {
            var feedback = db.CompanyStudentFeedbacks
                .Where(f => f.AppId == appId
                         && f.JobInternId == jobInternId
                         && f.StudentRegNo == studentRegNo
                         && f.CompanyId == companyId)
                .FirstOrDefault();

            if (feedback == null)
                return NotFound();

            return Ok(feedback);
        }

        [HttpGet]
        [Route("getcompanyfeedbackbystudent/{regNo}")]
        public IHttpActionResult GetCompanyFeedbackByStudent(string regNo)
        {
            try
            {
                regNo = regNo.Trim();

                var feedbacks = db.CompanyStudentFeedbacks
                    .Where(f => f.StudentRegNo.ToLower() == regNo.ToLower())
                    .Select(f => new
                    {
                        f.FeedbackId,
                        f.StudentRegNo,
                        f.CompanyId,
                        f.JobInternId,
                        f.CompletionStatus,
                        f.TaskPerformance,
                        f.ProfessionalismRating,
                        f.CommunicationRating,
                        f.PunctualityRating,
                        f.TeamworkRating,
                        f.InitiativeRating,
                        f.Strengths,
                        f.WeakAreas,
                        f.OverallRemarks,
                        f.FeedbackDate
                    })
                    .ToList();

                if (feedbacks == null || !feedbacks.Any())
                    return Ok(new { success = true, data = new List<object>() });

                return Ok(new { success = true, data = feedbacks });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        [HttpGet]
        [Route("joinedstudents/sorted/{companyId}")]
        public IHttpActionResult GetJoinedStudentsSorted(int companyId)
        {
            try
            {
                var students = (from app in db.JobApplications
                                join job in db.JobInternships on app.job_id equals job.jobintern_id
                                join student in db.Students on app.Reg_No equals student.Reg_No
                                where job.c_id == companyId && app.joining_status == "joined"
                                select new
                                {
                                    app.app_id,
                                    job.jobintern_title,
                                    student.St_firstname,
                                    student.s_email,

                                    app.Reg_No,
                                    job.jobintern_id,
                                    app.joining_date,
                                    Feedbacks = app.CompanyStudentFeedbacks
                                })
                                .ToList()
                                .Select(s => new
                                {
                                    s.app_id,
                                    s.jobintern_id,
                                    s.St_firstname,
                                    s.s_email,

                                    s.Reg_No,

                                    JoiningDate = s.joining_date?.ToString("yyyy-MM-dd"),
                                    AvgRating = s.Feedbacks != null && s.Feedbacks.Any()
                                        ? s.Feedbacks.Average(f =>
                                            ((f.ProfessionalismRating ?? 0) +
                                             (f.CommunicationRating ?? 0) +
                                             (f.PunctualityRating ?? 0) +
                                             (f.TeamworkRating ?? 0) +
                                             (f.InitiativeRating ?? 0)) / 5.0)
                                        : 0
                                })
                                .OrderByDescending(x => x.AvgRating)
                                .ToList();

                return Ok(new { success = true, data = students });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        //////////////////////////////// Task 3 end ////////////////////////////////////


        //////////////////////////////// Task 4 start ////////////////////////////////////
        [HttpGet]
        [Route("GetEligibleStudentsByStatus")]
        public IHttpActionResult GetEligibleStudentsByStatus(
            string status = null,
            int? semesterNumber = null,
            int page = 1,
            int pageSize = 20)
        {
            try
            {
                // Step 1: Fetch all students (semester 4+)
                var studentsList = db.Students
                    .Where(s => !string.IsNullOrEmpty(s.Semester_no))
                    .ToList(); // memory to avoid LINQ to Entities error

                var resultList = new List<object>();

                foreach (var s in studentsList)
                {
                    int semNumber = CalculateSemesterNumber(s.Semester_no);

                    // Only semester 4+ students
                    if (semNumber < 4)
                        continue;

                    // Semester filter
                    if (semesterNumber.HasValue && semNumber != semesterNumber.Value)
                        continue;

                    // Fetch single internship application (1 student 1 internship)
                    var app = db.JobApplications.FirstOrDefault(a => a.Reg_No == s.Reg_No);

                    string internshipStatus;
                    object applicationDetails = null;

                    if (app == null)
                    {
                        internshipStatus = "not_applied";
                    }
                    else
                    {
                        internshipStatus = app.completion_status ?? "not_started";

                        // Prepare full internship details
                        applicationDetails = new
                        {
                            app.app_id,
                            app.job_id,
                            app.apply_date,
                            app.status,
                            app.joining_status,
                            app.completion_status,
                            app.joining_date,
                            app.expected_end_date,
                            app.actual_end_date,
                            app.company_remarks,
                            app.student_feedback,
                            app.certificate_issued,
                            app.certificate_issue_date
                        };
                    }

                    // Status filter
                    if (!string.IsNullOrEmpty(status) && status != internshipStatus)
                        continue;

                    // Add to result
                    resultList.Add(new
                    {
                        s.Reg_No,
                        FullName = (s.St_firstname + " " + (s.St_middlename ?? "") + " " + s.St_lastname).Trim(),
                        StartSemester = s.Semester_no,
                        SemesterNumber = semNumber,
                        InternshipStatus = internshipStatus,
                        ApplicationDetails = applicationDetails
                    });
                }

                // Pagination
                var pagedResult = resultList.Skip((page - 1) * pageSize).Take(pageSize).ToList();

                return Ok(new
                {
                    Message = "Filtered students list",
                    Status = "Success",
                    Data = pagedResult,
                    TotalCount = resultList.Count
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

        // Helper: Calculate semester number
        private int CalculateSemesterNumber(string semester_no)
        {
            semester_no = semester_no.Trim().ToUpper();
            if (string.IsNullOrEmpty(semester_no) || semester_no.Length < 6)
                return 0;

            string yearPart = semester_no.Substring(0, 4);
            string startType = semester_no.Substring(4, 2);

            if (!int.TryParse(yearPart, out int startYear))
                return 0;

            int currentYear = DateTime.Now.Year;
            int currentMonth = DateTime.Now.Month;
            string currentType = currentMonth >= 1 && currentMonth <= 6 ? "SM" : "FM";

            int semesterNumber = (currentYear - startYear) * 2;
            if (startType == "FM") semesterNumber -= 1;
            if (currentType == "FM") semesterNumber += 2;
            else semesterNumber += 1;

            return semesterNumber;
        }


        ////////////////////////////////////////////

       // [HttpPost]
       //public IHttpActionResult AssignGrade()
       // {

       // }

    }
}

