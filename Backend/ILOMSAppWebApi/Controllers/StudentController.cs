using ILOMSAppWebApi.Models;
using ILOMSAppWebApi.Models.DTOs;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net;
using System.Web.Http;

namespace ILOMSAppWebApi.Controllers
{
    [RoutePrefix("api/student")]
    public class StudentController : ApiController
    {

        public StudentController()
        {
            db.Configuration.LazyLoadingEnabled = false;
            db.Configuration.ProxyCreationEnabled = false;

        }
        private readonly ILOMSDBEntities db = new ILOMSDBEntities();



        [HttpGet]
        [Route("checkEligibility/{regNo}")]
        public IHttpActionResult CheckInternshipEligibility(string regNo)
        {
            try
            {
                // Call stored procedure for this single student
                var result = db.Database.SqlQuery<StudentSemesterInfo_Result>(
                    "EXEC GetStudentFullSemesterInfo @RegNo = {0}", regNo).FirstOrDefault();

                if (result == null)
                {
                    return Ok(new
                    {
                        Message = "Student not found or semester information unavailable.",
                        Status = "Error",
                        IsEligible = false
                    });
                }

                // ✅ Check semester eligibility
                if (result.SemesterNumber >= 5 && result.SemesterNumber <= 10)
                {
                    return Ok(new
                    {
                        Message = "You are eligible for internship.",
                        Status = "Success",
                        IsEligible = true,
                        Data = result
                    });
                }
                else
                {
                    return Ok(new
                    {
                        Message = "You are not eligible for internship yet.",
                        Status = "Warning",
                        IsEligible = false,
                        Data = result
                    });
                }
            }
            catch (Exception ex)
            {
                return Ok(new
                {
                    Message = "Error occurred while checking eligibility.",
                    Status = "Error",
                    IsEligible = false,
                    Error = ex.Message
                });
            }
        }

        [HttpPost]
        [Route("changepassword")]
        public IHttpActionResult ChangePassword(StudentChangePasswordDTO model)
        {
            try
            {
                if (model == null)
                    return BadRequest("Invalid request.");

                if (string.IsNullOrEmpty(model.RegNo) ||
                    string.IsNullOrEmpty(model.OldPassword) ||
                    string.IsNullOrEmpty(model.NewPassword) ||
                    string.IsNullOrEmpty(model.ConfirmPassword))
                {
                    return BadRequest("All fields are required.");
                }

                if (model.NewPassword != model.ConfirmPassword)
                    return Content(HttpStatusCode.BadRequest, "New password and confirm password do not match.");

                // 🔹 Find the student
                var student = db.Students.FirstOrDefault(s => s.Reg_No == model.RegNo);
                if (student == null)
                    return NotFound();

                if (student.s_password != model.OldPassword)
                    return Content(HttpStatusCode.BadRequest, "Old password is incorrect.");

                // 🔹 Update student's password
                student.s_password = model.NewPassword;

                // 🔹 Update linked user password
                if (student.user_id.HasValue)
                {
                    var user = db.Users.FirstOrDefault(u => u.user_id == student.user_id.Value);
                    if (user != null)
                    {
                        user.login_password = model.NewPassword;
                    }
                }

                db.SaveChanges();

                return Ok("Password changed successfully for student and linked user.");
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }
        [HttpGet]
        [Route("getPortfolio/{regNo}")]
        public IHttpActionResult GetStudentPortfolio(string regNo)
        {
            try
            {
                var student = db.Students.FirstOrDefault(s => s.Reg_No == regNo);
                if (student == null)
                    return NotFound();

                var semesterInfo = db.Database
                    .SqlQuery<StudentSemesterInfo_Result>("EXEC GetStudentFullSemesterInfo @RegNo = {0}", regNo)
                    .FirstOrDefault();

                string semesterNo = "2024FM";
                var cgpa = db.Student_Cgpa
                    .Where(x => x.REG_NO == regNo && x.SEMESTER_NO == semesterNo)
                    .Select(x => x.CGPA)
                    .FirstOrDefault();

                var projects = db.Student_Projects
                    .Where(p => p.Reg_No == regNo)
                    .Select(p => new { p.id, p.p_title, p.p_description })
                    .ToList();

                var skills = db.Student_Skills
                    .Where(s => s.Reg_No == regNo)
                    .Select(s => new { s.id, s.skill_name, s.skill_level })
                    .ToList();

                var techs = (from st in db.Student_Technologies
                             join mt in db.Technologies on st.tech_id equals mt.tech_id
                             where st.Reg_No == regNo
                             select new
                             {
                                 st.id,
                                 mt.tech_id,
                                 mt.tech_name,
                                 st.tech_level
                             }).ToList();

                return Ok(new
                {
                    student.Reg_No,
                    FullName = student.St_firstname + " " + student.St_middlename + " " + student.St_lastname,
                    student.s_email,
                    student.Sex,
                    student.Degree_Received,
                    student.Section,
                    student.s_profilepic,
                    student.Year,
                    student.Sess,
                    student.Semester_no,
                    CGPA = cgpa ?? 0,
                    SemesterInfo = semesterInfo,
                    Projects = projects,
                    Skills = skills,
                    Technologies = techs
                });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        [HttpPut]
        [Route("updatePortfolio")]
        public IHttpActionResult UpdateStudentPortfolio(StudentPortfolioUpdateDTO model)
        {
            try
            {
                if (model == null || string.IsNullOrEmpty(model.RegNo))
                    return BadRequest("Invalid data. Please provide student registration number and portfolio details.");

                var student = db.Students.FirstOrDefault(s => s.Reg_No == model.RegNo);
                if (student == null)
                    return NotFound();

                // ✅ Update Skills
                var existingSkills = db.Student_Skills.Where(s => s.Reg_No == model.RegNo).ToList();
                var incomingSkillIds = model.Skills.Select(s => s.Id).Where(id => id.HasValue).Select(id => id.Value).ToList();

                var toDeleteSkills = existingSkills.Where(s => !incomingSkillIds.Contains(s.id)).ToList();
                db.Student_Skills.RemoveRange(toDeleteSkills);

                foreach (var skill in model.Skills)
                {
                    if (skill.Id.HasValue)
                    {
                        var existing = existingSkills.FirstOrDefault(s => s.id == skill.Id.Value);
                        if (existing != null)
                        {
                            existing.skill_name = skill.SkillName;
                            existing.skill_level = skill.SkillLevel;
                        }
                    }
                    else
                    {
                        db.Student_Skills.Add(new Student_Skills
                        {
                            Reg_No = model.RegNo,
                            skill_name = skill.SkillName,
                            skill_level = skill.SkillLevel
                        });
                    }
                }

                // ✅ Update Projects
                var existingProjects = db.Student_Projects.Where(p => p.Reg_No == model.RegNo).ToList();
                var incomingProjectIds = model.Projects.Select(p => p.Id).Where(id => id.HasValue).Select(id => id.Value).ToList();

                var toDeleteProjects = existingProjects.Where(p => !incomingProjectIds.Contains(p.id)).ToList();
                db.Student_Projects.RemoveRange(toDeleteProjects);

                foreach (var proj in model.Projects)
                {
                    if (proj.Id.HasValue)
                    {
                        var existing = existingProjects.FirstOrDefault(p => p.id == proj.Id.Value);
                        if (existing != null)
                        {
                            existing.p_title = proj.Title;
                            existing.p_description = proj.Description;
                        }
                    }
                    else
                    {
                        db.Student_Projects.Add(new Student_Projects
                        {
                            Reg_No = model.RegNo,
                            p_title = proj.Title,
                            p_description = proj.Description
                        });
                    }
                }

                // ✅ Update Technologies
                var existingTechs = db.Student_Technologies.Where(t => t.Reg_No == model.RegNo).ToList();
                var incomingTechIds = model.Technologies.Select(t => t.Id).Where(id => id.HasValue).Select(id => id.Value).ToList();

                var toDeleteTechs = existingTechs.Where(t => !incomingTechIds.Contains(t.id)).ToList();
                db.Student_Technologies.RemoveRange(toDeleteTechs);

                foreach (var tech in model.Technologies)
                {
                    // Check if technology exists in master table
                    var masterTech = db.Technologies.FirstOrDefault(x => x.tech_name == tech.TechName);
                    int techId;

                    if (masterTech == null)
                    {
                        var newTech = new Technology { tech_name = tech.TechName };
                        db.Technologies.Add(newTech);
                        db.SaveChanges();
                        techId = newTech.tech_id;
                    }
                    else
                    {
                        techId = masterTech.tech_id;
                    }

                    if (tech.Id.HasValue)
                    {
                        var existing = existingTechs.FirstOrDefault(t => t.id == tech.Id.Value);
                        if (existing != null)
                        {
                            existing.tech_id = techId;
                            existing.tech_level = tech.ExperienceLevel;
                        }
                    }
                    else
                    {
                        db.Student_Technologies.Add(new Student_Technologies
                        {
                            Reg_No = model.RegNo,
                            tech_id = techId,
                            tech_level = tech.ExperienceLevel
                        });
                    }
                }

                db.SaveChanges();
                return Ok(new { message = "Portfolio updated successfully!" });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }


        private string NormalizeSkill(string skill)
        {
            if (string.IsNullOrWhiteSpace(skill)) return "";
            return new string(skill
                .ToLower()
                .Replace("&", " ")
                .Replace("-", " ")
                .Where(c => char.IsLetterOrDigit(c) || char.IsWhiteSpace(c))
                .ToArray());
        }

        private bool IsGradeEligible(string studentGrade, string requiredGrade)
        {
            if (string.IsNullOrEmpty(studentGrade) || string.IsNullOrEmpty(requiredGrade))
                return false;

            // Only consider ABCDF grades
            var allowedGrades = new List<string> { "A", "B", "C", "D", "F" };

            string student = studentGrade.Trim().ToUpper();
            string required = requiredGrade.Trim().ToUpper();

            if (!allowedGrades.Contains(student) || !allowedGrades.Contains(required))
                return false;

            // Order of grades from lowest to highest
            var gradeOrder = new List<string> { "F", "D", "C", "B", "A" };
            int studentIndex = gradeOrder.IndexOf(student);
            int requiredIndex = gradeOrder.IndexOf(required);

            return studentIndex >= requiredIndex;
        }

        //[HttpGet]
        //[Route("matched-internships/{regNo}")]
        //public IHttpActionResult GetMatchedInternships(string regNo)
        //{
        //    try
        //    {
        //        var semesterInfo = db.Database.SqlQuery<StudentSemesterInfo_Result>(
        //            "EXEC GetStudentFullSemesterInfo @RegNo = {0}", regNo
        //        ).FirstOrDefault();

        //        if (semesterInfo == null)
        //            return Ok(new
        //            {
        //                Status = "Error",
        //                Message = "Student not found or semester info unavailable.",
        //                IsEligible = false
        //            });

        //        var studentCourses = db.CourseDetails
        //            .Where(cd => cd.REG_NO == regNo)
        //            .Join(db.CourseNames,
        //                  cd => cd.Course_no,
        //                  cn => cn.Course_No,
        //                  (cd, cn) => new
        //                  {
        //                      cd.Course_no,
        //                      Course_Desc = cn.Course_Desc,
        //                      Grade = cd.Grade.Trim()
        //                  })
        //            .ToList();

        //        var semesterNo = "2024FM";
        //        var latestCgpa = db.Student_Cgpa
        //            .Where(c => c.REG_NO == regNo && c.SEMESTER_NO == semesterNo)
        //            .Select(c => c.CGPA)
        //            .FirstOrDefault();

        //        var studentSkills = db.Student_Skills
        //            .Where(s => s.Reg_No == regNo)
        //            .Select(s => s.skill_name.Trim().ToLower())
        //            .ToList();

        //        var studentTechs = db.Student_Technologies
        //            .Where(t => t.Reg_No == regNo)
        //            .Select(t => t.Technology.tech_name.Trim().ToLower())
        //            .ToList();

        //        var internships = db.JobInternships
        //            .Where(job => job.status == "active" && job.approval_status == "approved")
        //            .ToList();

        //        var matchedInternships = new List<object>();

        //        foreach (var job in internships)
        //        {
        //            var requiredSkills = db.JobInternshipSkills
        //                .Where(js => js.jobintern_id == job.jobintern_id)
        //                .Select(js => js.skill_name.Trim().ToLower())
        //                .ToList();

        //            var requiredCourses = db.JobInternshipCourseRequirements
        //                .Where(rc => rc.JobIntern_ID == job.jobintern_id)
        //                .ToList();

        //            var matchedSkills = new List<string>();

        //            foreach (var reqSkill in requiredSkills)
        //            {
        //                var cleanReq = NormalizeSkill(reqSkill);

        //                bool isMatched = studentSkills.Any(s => NormalizeSkill(s).Contains(cleanReq) || cleanReq.Contains(NormalizeSkill(s))) ||
        //                                 studentTechs.Any(t => NormalizeSkill(t).Contains(cleanReq) || cleanReq.Contains(NormalizeSkill(t)));

        //                if (isMatched)
        //                    matchedSkills.Add(reqSkill);
        //            }

        //            var missingSkills = requiredSkills.Except(matchedSkills).ToList();

        //            if (!matchedSkills.Any())
        //                continue;

        //            var matchedCourses = new List<object>();
        //            var missingCourses = new List<object>();

        //            foreach (var rc in requiredCourses)
        //            {
        //                var studentCourse = studentCourses.FirstOrDefault(sc =>
        //                    (!string.IsNullOrEmpty(rc.Course_No) &&
        //                     sc.Course_no.Trim().ToUpper() == rc.Course_No.Trim().ToUpper())
        //                    ||
        //                    (!string.IsNullOrEmpty(rc.Course_Desc) &&
        //                     sc.Course_Desc.Trim().ToUpper() == rc.Course_Desc.Trim().ToUpper())
        //                );

        //                if (studentCourse != null)
        //                {
        //                    if (IsGradeEligible(studentCourse.Grade, rc.Required_Grade))
        //                    {
        //                        matchedCourses.Add(new
        //                        {
        //                            rc.Course_No,
        //                            rc.Course_Desc,
        //                            rc.Required_Grade,
        //                            Student_Grade = studentCourse.Grade
        //                        });
        //                    }
        //                    else
        //                    {
        //                        missingCourses.Add(new
        //                        {
        //                            rc.Course_No,
        //                            rc.Course_Desc,
        //                            rc.Required_Grade,
        //                            Student_Grade = studentCourse.Grade
        //                        });
        //                    }
        //                }
        //                else
        //                {
        //                    missingCourses.Add(new
        //                    {
        //                        rc.Course_No,
        //                        rc.Course_Desc,
        //                        rc.Required_Grade,
        //                        Student_Grade = "N/A"
        //                    });
        //                }
        //            }

        //            if (missingCourses.Any())
        //                continue;

        //            bool cgpaOk = !job.min_cgpa.HasValue || latestCgpa >= job.min_cgpa;
        //            bool semesterOk = !job.Required_Semester.HasValue || semesterInfo.SemesterNumber == job.Required_Semester;

        //            if (!cgpaOk || !semesterOk)
        //                continue;

        //            bool alreadyApplied = db.JobApplications.Any(a =>
        //                a.Reg_No == regNo &&
        //                a.job_id == job.jobintern_id &&
        //                a.apply_date != null
        //            );

        //            // ✅ Determine internship status based on deadline
        //            string internshipStatus;

        //            if (job.deadline.Date < DateTime.Now.Date)
        //            {
        //                internshipStatus = "closed";
        //            }
        //            else
        //            {
        //                internshipStatus = "active";
        //            }


        //            matchedInternships.Add(new
        //            {
        //                job.jobintern_id,
        //                job.jobintern_title,
        //                job.job_description,
        //                job.job_location,
        //                job.work_mode,
        //                job.employment_type,
        //                job.stipend_amount,
        //                job.deadline,
        //                job.image_url,
        //                job.min_cgpa,
        //                job.Required_Semester,
        //                job.estimated_duration_weeks,
        //                CompanyName = db.Companies.FirstOrDefault(c => c.c_id == job.c_id)?.c_name,
        //                CompanyLogo = db.Companies.FirstOrDefault(c => c.c_id == job.c_id)?.c_logo,
        //                CGPA_OK = cgpaOk,
        //                Semester_OK = semesterOk,
        //                MatchedSkills = matchedSkills,
        //                MissingSkills = missingSkills,
        //                MatchedCourses = matchedCourses,
        //                MissingCourses = missingCourses,
        //                AlreadyApplied = alreadyApplied,
        //                Status = internshipStatus
        //            });
        //        }

        //        if (!matchedInternships.Any())
        //        {
        //            return Ok(new
        //            {
        //                Status = "Success",
        //                Message = "Sorry, no internships match your skills or grades.",
        //                IsEligible = false,
        //                CGPA = latestCgpa,
        //                Semester = semesterInfo.SemesterNumber,
        //                MatchedCount = 0,
        //                Internships = new List<object>()
        //            });
        //        }

        //        return Ok(new
        //        {
        //            Status = "Success",
        //            Message = "Matched internships fetched successfully.",
        //            IsEligible = true,
        //            CGPA = latestCgpa,
        //            Semester = semesterInfo.SemesterNumber,
        //            MatchedCount = matchedInternships.Count,
        //            Internships = matchedInternships
        //        });
        //    }
        //    catch (Exception ex)
        //    {
        //        return Ok(new
        //        {
        //            Status = "Error",
        //            Message = "Error occurred while matching internships.",
        //            IsEligible = false,
        //            Error = ex.Message
        //        });
        //    }
        //}

        //[HttpGet]
        //[Route("matched-internships/{regNo}")]
        //public IHttpActionResult GetMatchedInternships(string regNo)
        //{
        //    try
        //    {
        //        // 1️⃣ Get student semester info
        //        var semesterInfo = db.Database.SqlQuery<StudentSemesterInfo_Result>(
        //            "EXEC GetStudentFullSemesterInfo @RegNo = {0}", regNo
        //        ).FirstOrDefault();

        //        if (semesterInfo == null)
        //            return Ok(new
        //            {
        //                Status = "Error",
        //                Message = "Student not found or semester info unavailable.",
        //                IsEligible = false
        //            });

        //        // 2️⃣ Check semester eligibility
        //        if (semesterInfo.SemesterNumber < 5)
        //            return Ok(new
        //            {
        //                Status = "Success",
        //                Message = "You are not eligible for internships.",
        //                IsEligible = false,

        //                Semester = semesterInfo.SemesterNumber,
        //                MatchedCount = 0,
        //                Internships = new List<object>()
        //            });

        //        // 3️⃣ Student courses
        //        var studentCourses = db.CourseDetails
        //            .Where(cd => cd.REG_NO == regNo)
        //            .Join(db.CourseNames,
        //                  cd => cd.Course_no,
        //                  cn => cn.Course_No,
        //                  (cd, cn) => new
        //                  {
        //                      cd.Course_no,
        //                      Course_Desc = cn.Course_Desc,
        //                      Grade = cd.Grade.Trim()
        //                  })
        //            .ToList();

        //        // 4️⃣ Hardcoded semester CGPA
        //        var semesterNo = "2024FM";
        //        var latestCgpa = db.Student_Cgpa
        //            .Where(c => c.REG_NO == regNo && c.SEMESTER_NO == semesterNo)
        //            .Select(c => c.CGPA)
        //            .FirstOrDefault();

        //        // 5️⃣ Skills & Technologies
        //        var studentSkills = db.Student_Skills
        //            .Where(s => s.Reg_No == regNo)
        //            .Select(s => s.skill_name.Trim().ToLower())
        //            .ToList();

        //        var studentTechs = db.Student_Technologies
        //            .Where(t => t.Reg_No == regNo)
        //            .Select(t => t.Technology.tech_name.Trim().ToLower())
        //            .ToList();

        //        // 6️⃣ Active internships
        //        var internships = db.JobInternships
        //            .Where(job => job.status == "active" && job.approval_status == "approved")
        //            .ToList();

        //        var matchedInternships = new List<object>();

        //        foreach (var job in internships)
        //        {
        //            // Skill & course matching as you already have...
        //            var requiredSkills = db.JobInternshipSkills
        //                .Where(js => js.jobintern_id == job.jobintern_id)
        //                .Select(js => js.skill_name.Trim().ToLower())
        //                .ToList();

        //            var matchedSkills = new List<string>();
        //            foreach (var reqSkill in requiredSkills)
        //            {
        //                var cleanReq = NormalizeSkill(reqSkill);
        //                bool isMatched = studentSkills.Any(s => NormalizeSkill(s).Contains(cleanReq) || cleanReq.Contains(NormalizeSkill(s))) ||
        //                                 studentTechs.Any(t => NormalizeSkill(t).Contains(cleanReq) || cleanReq.Contains(NormalizeSkill(t)));
        //                if (isMatched) matchedSkills.Add(reqSkill);
        //            }

        //            if (!matchedSkills.Any()) continue; // skip if no skills matched

        //            // Course matching...
        //            var requiredCourses = db.JobInternshipCourseRequirements
        //                .Where(rc => rc.JobIntern_ID == job.jobintern_id)
        //                .ToList();

        //            var matchedCourses = new List<object>();
        //            var missingCourses = new List<object>();
        //            foreach (var rc in requiredCourses)
        //            {
        //                var studentCourse = studentCourses.FirstOrDefault(sc =>
        //                    (!string.IsNullOrEmpty(rc.Course_No) && sc.Course_no.Trim().ToUpper() == rc.Course_No.Trim().ToUpper()) ||
        //                    (!string.IsNullOrEmpty(rc.Course_Desc) && sc.Course_Desc.Trim().ToUpper() == rc.Course_Desc.Trim().ToUpper())
        //                );

        //                if (studentCourse != null)
        //                {
        //                    if (IsGradeEligible(studentCourse.Grade, rc.Required_Grade))
        //                        matchedCourses.Add(new { rc.Course_No, rc.Course_Desc, rc.Required_Grade, Student_Grade = studentCourse.Grade });
        //                    else
        //                        missingCourses.Add(new { rc.Course_No, rc.Course_Desc, rc.Required_Grade, Student_Grade = studentCourse.Grade });
        //                }
        //                else
        //                    missingCourses.Add(new { rc.Course_No, rc.Course_Desc, rc.Required_Grade, Student_Grade = "N/A" });
        //            }

        //            if (missingCourses.Any()) continue; // skip if missing courses

        //            bool cgpaOk = !job.min_cgpa.HasValue || latestCgpa >= job.min_cgpa;

        //            // Already applied
        //            bool alreadyApplied = db.JobApplications.Any(a => a.Reg_No == regNo && a.job_id == job.jobintern_id && a.apply_date != null);

        //            string internshipStatus = job.deadline.Date < DateTime.Now.Date ? "closed" : "active";

        //            matchedInternships.Add(new
        //            {
        //                job.jobintern_id,
        //                job.jobintern_title,
        //                job.job_description,
        //                job.job_location,
        //                job.work_mode,
        //                job.employment_type,
        //                job.stipend_amount,
        //                job.deadline,
        //                job.image_url,
        //                job.min_cgpa,
        //                job.Required_Semester,
        //                job.estimated_duration_weeks,
        //                CompanyName = db.Companies.FirstOrDefault(c => c.c_id == job.c_id)?.c_name,
        //                CompanyLogo = db.Companies.FirstOrDefault(c => c.c_id == job.c_id)?.c_logo,
        //                CGPA_OK = cgpaOk,
        //                Semester_OK = true,
        //                Skills_OK = matchedSkills.Any(),
        //                MatchedSkills = matchedSkills,
        //                MissingSkills = requiredSkills.Except(matchedSkills).ToList(),
        //                MatchedCourses = matchedCourses,
        //                MissingCourses = missingCourses,
        //                AlreadyApplied = alreadyApplied,
        //                Status = internshipStatus
        //            });
        //        }

        //        if (!matchedInternships.Any())
        //        {
        //            return Ok(new
        //            {
        //                Status = "Success",
        //                Message = "Sorry, no internships match your skills or grades.",
        //                IsEligible = true, // student eligible
        //                CGPA = latestCgpa,
        //                Semester = semesterInfo.SemesterNumber,
        //                MatchedCount = 0,
        //                Internships = new List<object>()
        //            });
        //        }

        //        return Ok(new
        //        {
        //            Status = "Success",
        //            Message = "Matched internships fetched successfully.",
        //            IsEligible = true,
        //            CGPA = latestCgpa,
        //            Semester = semesterInfo.SemesterNumber,
        //            MatchedCount = matchedInternships.Count,
        //            Internships = matchedInternships
        //        });
        //    }
        //    catch (Exception ex)
        //    {
        //        return Ok(new
        //        {
        //            Status = "Error",
        //            Message = "Error occurred while matching internships.",
        //            IsEligible = false,
        //            Error = ex.Message
        //        });
        //    }
        //}

        [HttpGet]
        [Route("matched-internships/{regNo}")]
        public IHttpActionResult GetMatchedInternships(string regNo)
        {
            try
            {
                // 1️⃣ Get student semester info
                var semesterInfo = db.Database.SqlQuery<StudentSemesterInfo_Result>(
                    "EXEC GetStudentFullSemesterInfo @RegNo = {0}", regNo
                ).FirstOrDefault();

                if (semesterInfo == null)
                    return Ok(new
                    {
                        Status = "Error",
                        Message = "Student not found or semester info unavailable.",
                        IsEligible = false
                    });

                // ✅ Applications overview (for alerts + UI rules)
                bool hasAnyApplication = db.JobApplications.Any(a => a.Reg_No == regNo && a.apply_date != null);

                bool hasOngoingOrCompleted = db.JobApplications.Any(a =>
                    a.Reg_No == regNo &&
                    (a.completion_status == "ongoing" || a.completion_status == "completed")
                );

                // ✅ RISK ALERT (Semester 7/8 & Not Applied)
                bool risk = (semesterInfo.SemesterNumber == 7 || semesterInfo.SemesterNumber == 8) && !hasAnyApplication;

                var riskAlert = new
                {
                    Show = risk,
                    Severity = "high",
                    Title = "Internship Required",
                    Message = "You are in semester 7/8 and have not applied for internship yet. Apply immediately, your degree may be at risk."
                };

                // 2️⃣ Check semester eligibility (5+)
                if (semesterInfo.SemesterNumber < 5)
                    return Ok(new
                    {
                        Status = "Success",
                        Message = "You are not eligible for internships.",
                        IsEligible = false,
                        Semester = semesterInfo.SemesterNumber,
                        HasAnyApplication = hasAnyApplication,
                        HasOngoingOrCompleted = hasOngoingOrCompleted,
                        RiskAlert = riskAlert,
                        MatchedCount = 0,
                        Internships = new List<object>()
                    });

                // 3️⃣ Student courses
                var studentCourses = db.CourseDetails
                    .Where(cd => cd.REG_NO == regNo)
                    .Join(db.CourseNames,
                          cd => cd.Course_no,
                          cn => cn.Course_No,
                          (cd, cn) => new
                          {
                              cd.Course_no,
                              Course_Desc = cn.Course_Desc,
                              Grade = (cd.Grade ?? "").Trim()
                          })
                    .ToList();

                // 4️⃣ Hardcoded semester CGPA (keep as you have for now)
                var semesterNo = "2024FM";
                var latestCgpa = db.Student_Cgpa
                    .Where(c => c.REG_NO == regNo && c.SEMESTER_NO == semesterNo)
                    .Select(c => c.CGPA)
                    .FirstOrDefault();

                // 5️⃣ Skills & Technologies
                var studentSkills = db.Student_Skills
                    .Where(s => s.Reg_No == regNo)
                    .Select(s => s.skill_name.Trim().ToLower())
                    .ToList();

                var studentTechs = db.Student_Technologies
                    .Where(t => t.Reg_No == regNo)
                    .Select(t => t.Technology.tech_name.Trim().ToLower())
                    .ToList();

                // 6️⃣ Active internships
                var internships = db.JobInternships
                    .Where(job => job.status == "active" && job.approval_status == "approved")
                    .ToList();

                var matchedInternships = new List<object>();

                foreach (var job in internships)
                {
                    // Skill matching
                    var requiredSkills = db.JobInternshipSkills
                        .Where(js => js.jobintern_id == job.jobintern_id)
                        .Select(js => js.skill_name.Trim().ToLower())
                        .ToList();

                    var matchedSkills = new List<string>();
                    foreach (var reqSkill in requiredSkills)
                    {
                        var cleanReq = NormalizeSkill(reqSkill);
                        bool isMatched =
                            studentSkills.Any(s => NormalizeSkill(s).Contains(cleanReq) || cleanReq.Contains(NormalizeSkill(s))) ||
                            studentTechs.Any(t => NormalizeSkill(t).Contains(cleanReq) || cleanReq.Contains(NormalizeSkill(t)));

                        if (isMatched) matchedSkills.Add(reqSkill);
                    }

                    if (!matchedSkills.Any()) continue;

                    // Course matching
                    var requiredCourses = db.JobInternshipCourseRequirements
                        .Where(rc => rc.JobIntern_ID == job.jobintern_id)
                        .ToList();

                    var matchedCourses = new List<object>();
                    var missingCourses = new List<object>();

                    foreach (var rc in requiredCourses)
                    {
                        var studentCourse = studentCourses.FirstOrDefault(sc =>
                            (!string.IsNullOrEmpty(rc.Course_No) && sc.Course_no.Trim().ToUpper() == rc.Course_No.Trim().ToUpper()) ||
                            (!string.IsNullOrEmpty(rc.Course_Desc) && sc.Course_Desc.Trim().ToUpper() == rc.Course_Desc.Trim().ToUpper())
                        );

                        if (studentCourse != null)
                        {
                            if (IsGradeEligible(studentCourse.Grade, rc.Required_Grade))
                                matchedCourses.Add(new { rc.Course_No, rc.Course_Desc, rc.Required_Grade, Student_Grade = studentCourse.Grade });
                            else
                                missingCourses.Add(new { rc.Course_No, rc.Course_Desc, rc.Required_Grade, Student_Grade = studentCourse.Grade });
                        }
                        else
                        {
                            missingCourses.Add(new { rc.Course_No, rc.Course_Desc, rc.Required_Grade, Student_Grade = "N/A" });
                        }
                    }

                    if (missingCourses.Any()) continue;

                    bool cgpaOk = !job.min_cgpa.HasValue || latestCgpa >= job.min_cgpa;

                    bool alreadyApplied = db.JobApplications.Any(a =>
                        a.Reg_No == regNo &&
                        a.job_id == job.jobintern_id &&
                        a.apply_date != null
                    );

                    string internshipStatus = job.deadline.Date < DateTime.Now.Date ? "closed" : "active";

                    var comp = db.Companies.FirstOrDefault(c => c.c_id == job.c_id);

                    matchedInternships.Add(new
                    {
                        job.jobintern_id,
                        job.jobintern_title,
                        job.job_description,
                        job.job_location,
                        job.work_mode,
                        job.employment_type,
                        job.stipend_amount,
                        job.deadline,
                        job.image_url,
                        job.min_cgpa,
                        job.Required_Semester,
                        job.estimated_duration_weeks,

                        CompanyName = comp?.c_name,
                        CompanyLogo = comp?.c_logo,

                        CGPA_OK = cgpaOk,
                        Semester_OK = true,
                        Skills_OK = matchedSkills.Any(),

                        MatchedSkills = matchedSkills,
                        MissingSkills = requiredSkills.Except(matchedSkills).ToList(),

                        MatchedCourses = matchedCourses,
                        MissingCourses = missingCourses,

                        AlreadyApplied = alreadyApplied,
                        Status = internshipStatus
                    });
                }

                if (!matchedInternships.Any())
                {
                    return Ok(new
                    {
                        Status = "Success",
                        Message = "Sorry, no internships match your skills or grades.",
                        IsEligible = true,
                        CGPA = latestCgpa,
                        Semester = semesterInfo.SemesterNumber,
                        HasAnyApplication = hasAnyApplication,
                        HasOngoingOrCompleted = hasOngoingOrCompleted,
                        RiskAlert = riskAlert,
                        MatchedCount = 0,
                        Internships = new List<object>()
                    });
                }

                return Ok(new
                {
                    Status = "Success",
                    Message = "Matched internships fetched successfully.",
                    IsEligible = true,
                    CGPA = latestCgpa,
                    Semester = semesterInfo.SemesterNumber,

                    HasAnyApplication = hasAnyApplication,
                    HasOngoingOrCompleted = hasOngoingOrCompleted,
                    RiskAlert = riskAlert,

                    MatchedCount = matchedInternships.Count,
                    Internships = matchedInternships
                });
            }
            catch (Exception ex)
            {
                return Ok(new
                {
                    Status = "Error",
                    Message = "Error occurred while matching internships.",
                    IsEligible = false,
                    Error = ex.Message
                });
            }
        }
        [HttpGet]
        [Route("internship-risk/{regNo}")]
        public IHttpActionResult CheckInternshipRisk(string regNo)
        {
            try
            {
                // 1️⃣ Semester info
                var semesterInfo = db.Database.SqlQuery<StudentSemesterInfo_Result>(
                    "EXEC GetStudentFullSemesterInfo @RegNo = {0}", regNo
                ).FirstOrDefault();

                if (semesterInfo == null)
                    return Ok(new
                    {
                        IsAtRisk = false,
                        Message = "Student not found."
                    });

                int semester = semesterInfo.SemesterNumber;

                // 2️⃣ Only 7th / 8th semester
                if (semester < 7)
                    return Ok(new
                    {
                        IsAtRisk = false,
                        Semester = semester
                    });

                // 3️⃣ Check any application
                bool hasApplied = db.JobApplications
                    .Any(a => a.Reg_No == regNo);

                if (hasApplied)
                    return Ok(new
                    {
                        IsAtRisk = false,
                        Semester = semester
                    });

                // 🚨 AT RISK
                return Ok(new
                {
                    IsAtRisk = true,
                    Semester = semester,
                    Severity = semester == 8 ? "HIGH" : "MEDIUM",
                    Message = "Your degree is nearing completion. Internship not applied yet."
                });
            }
            catch (Exception ex)
            {
                return Ok(new
                {
                    IsAtRisk = false,
                    Error = ex.Message
                });
            }
        }


        [HttpGet]
        [Route("company-internships/{regNo}/{companyId}")]
        public IHttpActionResult GetCompanyInternships(string regNo, int companyId)
        {
            try
            {
                var semesterInfo = db.Database.SqlQuery<StudentSemesterInfo_Result>(
                    "EXEC GetStudentFullSemesterInfo @RegNo = {0}", regNo
                ).FirstOrDefault();

                if (semesterInfo == null)
                    return Ok(new
                    {
                        Status = "Error",
                        Message = "Student not found or semester info unavailable.",
                        IsEligible = false
                    });

                var studentCourses = db.CourseDetails
                    .Where(cd => cd.REG_NO == regNo)
                    .Join(db.CourseNames,
                            cd => cd.Course_no,
                            cn => cn.Course_No,
                            (cd, cn) => new
                            {
                                cd.Course_no,
                                Course_Desc = cn.Course_Desc,
                                Grade = cd.Grade.Trim()
                            })
                    .ToList();

                var semesterNo = "2024FM";
                var latestCgpa = db.Student_Cgpa
                    .Where(c => c.REG_NO == regNo && c.SEMESTER_NO == semesterNo)
                    .Select(c => c.CGPA)
                    .FirstOrDefault();

                var studentSkills = db.Student_Skills
                    .Where(s => s.Reg_No == regNo)
                    .Select(s => s.skill_name.Trim().ToLower())
                    .ToList();

                var studentTechs = db.Student_Technologies
                    .Where(t => t.Reg_No == regNo)
                    .Select(t => t.Technology.tech_name.Trim().ToLower())
                    .ToList();

                var internships = db.JobInternships
                    .Where(job =>
                        job.status == "active" &&
                        job.approval_status == "approved" &&
                        job.c_id == companyId
                    )
                    .ToList();

                var matchedInternships = new List<object>();

                foreach (var job in internships)
                {
                    var requiredSkills = db.JobInternshipSkills
                        .Where(js => js.jobintern_id == job.jobintern_id)
                        .Select(js => js.skill_name.Trim().ToLower())
                        .ToList();

                    var matchedSkills = new List<string>();

                    foreach (var reqSkill in requiredSkills)
                    {
                        var cleanReq = NormalizeSkill(reqSkill);

                        bool isMatched =
                               studentSkills.Any(s => NormalizeSkill(s).Contains(cleanReq) || cleanReq.Contains(NormalizeSkill(s)))
                            || studentTechs.Any(t => NormalizeSkill(t).Contains(cleanReq) || cleanReq.Contains(NormalizeSkill(t)));

                        if (isMatched)
                            matchedSkills.Add(reqSkill);
                    }

                    var missingSkills = requiredSkills.Except(matchedSkills).ToList();

                    if (!matchedSkills.Any())
                        continue;

                    var requiredCourses = db.JobInternshipCourseRequirements
                        .Where(rc => rc.JobIntern_ID == job.jobintern_id)
                        .ToList();

                    var matchedCourses = new List<object>();
                    var missingCourses = new List<object>();

                    foreach (var rc in requiredCourses)
                    {
                        var studentCourse = studentCourses.FirstOrDefault(sc =>
                            (!string.IsNullOrEmpty(rc.Course_No) &&
                                sc.Course_no.Trim().ToUpper() == rc.Course_No.Trim().ToUpper())
                            ||
                            (!string.IsNullOrEmpty(rc.Course_Desc) &&
                                sc.Course_Desc.Trim().ToUpper() == rc.Course_Desc.Trim().ToUpper())
                        );

                        if (studentCourse != null)
                        {
                            if (IsGradeEligible(studentCourse.Grade, rc.Required_Grade))
                            {
                                matchedCourses.Add(new
                                {
                                    rc.Course_No,
                                    rc.Course_Desc,
                                    rc.Required_Grade,
                                    Student_Grade = studentCourse.Grade
                                });
                            }
                            else
                            {
                                missingCourses.Add(new
                                {
                                    rc.Course_No,
                                    rc.Course_Desc,
                                    rc.Required_Grade,
                                    Student_Grade = studentCourse.Grade
                                });
                            }
                        }
                        else
                        {
                            missingCourses.Add(new
                            {
                                rc.Course_No,
                                rc.Course_Desc,
                                rc.Required_Grade,
                                Student_Grade = "N/A"
                            });
                        }
                    }

                    if (missingCourses.Any())
                        continue;

                    bool cgpaOk = !job.min_cgpa.HasValue || latestCgpa >= job.min_cgpa;
                    bool semesterOk = !job.Required_Semester.HasValue || semesterInfo.SemesterNumber == job.Required_Semester;

                    if (!cgpaOk || !semesterOk)
                        continue;

                    bool alreadyApplied = db.JobApplications.Any(a =>
                        a.Reg_No == regNo &&
                        a.job_id == job.jobintern_id
                    );

                    //string internshipStatus = (job.deadline ?? DateTime.MaxValue).Date < DateTime.Now.Date
                    //                          ? "closed"
                    //                          : "active";
                    //string internshipStatus;
                    //DateTime deadline = job.deadline ?? DateTime.MaxValue;

                    //if (deadline.Date < DateTime.Now.Date)
                    //{
                    //    internshipStatus = "closed";
                    //}
                    //else
                    //{
                    //    internshipStatus = "active";
                    //}
                    string internshipStatus;

                    if (job.deadline.Date < DateTime.Now.Date)
                    {
                        internshipStatus = "closed";
                    }
                    else
                    {
                        internshipStatus = "active";
                    }





                    matchedInternships.Add(new
                    {
                        job.jobintern_id,
                        job.jobintern_title,
                        job.job_description,
                        job.job_location,
                        job.work_mode,
                        job.employment_type,
                        job.stipend_amount,
                        job.deadline,
                        job.image_url,
                        job.c_id,
                        job.min_cgpa,
                        job.Required_Semester,
                        job.estimated_duration_weeks,
                        CompanyName = db.Companies.FirstOrDefault(c => c.c_id == job.c_id).c_name,
                        CompanyLogo = db.Companies.FirstOrDefault(c => c.c_id == job.c_id).c_logo,
                        CGPA_OK = cgpaOk,
                        Semester_OK = semesterOk,
                        MatchedSkills = matchedSkills,
                        MissingSkills = missingSkills,
                        MatchedCourses = matchedCourses,
                        MissingCourses = missingCourses,
                        AlreadyApplied = alreadyApplied,
                        Status = internshipStatus
                    });
                }

                return Ok(new
                {
                    Status = "Success",
                    CompanyId = companyId,
                    MatchedCount = matchedInternships.Count,
                    Internships = matchedInternships
                });
            }
            catch (Exception ex)
            {
                return Ok(new
                {
                    Status = "Error",
                    Message = ex.Message
                });
            }
        }

        // Helper: Normalize grade to ABCDF
        private string NormalizeGrade(string grade)
        {
            if (string.IsNullOrEmpty(grade)) return "F";

            grade = grade.Trim().ToUpper();
            if (grade.StartsWith("A")) return "A";
            if (grade.StartsWith("B")) return "B";
            if (grade.StartsWith("C")) return "C";
            if (grade.StartsWith("D")) return "D";
            return "F";
        }


        [HttpGet]
        [Route("course-grade")]
        public IHttpActionResult GetStudentCourseGrade(string regNo, string courseNo = null, string courseDesc = null)
        {
            try
            {
                // Validate student
                var studentExists = db.Students.Any(s => s.Reg_No == regNo);
                if (!studentExists)
                {
                    return Ok(new
                    {
                        Status = "Error",
                        Message = "Student not found.",
                        Grades = new List<object>()
                    });
                }

                // Fetch courses joined with course names
                var studentCourses = db.CourseDetails
                    .Where(cd => cd.REG_NO == regNo)
                    .Join(db.CourseNames,
                          cd => cd.Course_no,
                          cn => cn.Course_No,
                          (cd, cn) => new
                          {
                              cd.Course_no,
                              cn.Course_Desc,
                              cd.Grade
                          })
                    // Optional filters
                    .Where(c => (string.IsNullOrEmpty(courseNo) || c.Course_no == courseNo) &&
                                (string.IsNullOrEmpty(courseDesc) || c.Course_Desc.ToLower().Contains(courseDesc.ToLower())))
                    .ToList();

                return Ok(new
                {
                    Status = "Success",
                    Message = "Grades fetched successfully.",
                    Grades = studentCourses
                });
            }
            catch (Exception ex)
            {
                return Ok(new
                {
                    Status = "Error",
                    Message = "Error occurred while fetching grades.",
                    Error = ex.Message
                });
            }
        }


        //[HttpPost]
        //[Route("internship/apply")]
        //public IHttpActionResult ApplyForInternship([FromBody] InternshipApplicationDTO dto)
        //{
        //    try
        //    {
        //        if (dto == null || string.IsNullOrEmpty(dto.Reg_No))
        //            return Ok(new { Status = "Error", Message = "Invalid data provided." });

        //        // ✅ Check internship
        //        var internship = db.JobInternships.FirstOrDefault(j => j.jobintern_id == dto.jobintern_id);
        //        if (internship == null)
        //            return Ok(new { Status = "Error", Message = "Internship not found." });

        //        // ✅ Check student
        //        var student = db.Students.FirstOrDefault(s => s.Reg_No == dto.Reg_No);
        //        if (student == null)
        //            return Ok(new { Status = "Error", Message = "Student not found." });

        //        // ✅ Check if already applied (only for valid entries)
        //        var existing = db.JobApplications.FirstOrDefault(a =>
        //            a.Reg_No == dto.Reg_No &&
        //            a.job_id == dto.jobintern_id &&
        //            a.apply_date != null
        //        );

        //        if (existing != null)
        //        {
        //            return Ok(new
        //            {
        //                Status = "Error",
        //                Message = "You have already applied for this internship."
        //            });
        //        }

        //        // ✅ Create new application
        //        var application = new JobApplication
        //        {
        //            Reg_No = dto.Reg_No,
        //            job_id = dto.jobintern_id,
        //            apply_date = DateTime.Now,
        //            status = "Pending",
        //            joining_status = null,
        //            completion_status = null,
        //            joining_date = null,
        //            expected_end_date = null,
        //            actual_end_date = null,
        //            company_remarks = null,
        //            student_feedback = null
        //        };

        //        db.JobApplications.Add(application);
        //        db.SaveChanges();

        //        return Ok(new
        //        {
        //            Status = "Success",
        //            Message = "Application submitted successfully!",
        //            ApplicationId = application.app_id
        //        });
        //    }
        //    catch (Exception ex)
        //    {
        //        return Ok(new
        //        {
        //            Status = "Error",
        //            Message = "An error occurred while applying for the internship.",
        //            Error = ex.Message
        //        });
        //    }
        //}

        //ya sbu ma na coment kya tha jis time tiwana gar jaa rh atha 
        //[HttpPost]
        //[Route("internship/apply")]
        //public IHttpActionResult ApplyForInternship([FromBody] InternshipApplicationDTO dto)
        //{
        //    try
        //    {
        //        if (dto == null || string.IsNullOrEmpty(dto.Reg_No))
        //            return Ok(new { Status = "Error", Message = "Invalid data provided." });

        //        var internship = db.JobInternships.FirstOrDefault(j => j.jobintern_id == dto.jobintern_id);
        //        if (internship == null)
        //            return Ok(new { Status = "Error", Message = "Internship not found." });

        //        var student = db.Students.FirstOrDefault(s => s.Reg_No == dto.Reg_No);
        //        if (student == null)
        //            return Ok(new { Status = "Error", Message = "Student not found." });

        //        // Check if student already has ongoing/completed internship
        //        var existingOngoing = db.JobApplications.FirstOrDefault(a =>
        //            a.Reg_No == dto.Reg_No &&
        //            (a.completion_status == "ongoing" || a.completion_status == "completed")
        //        );

        //        if (existingOngoing != null)
        //        {
        //            return Ok(new
        //            {
        //                Status = "Error",
        //                Message = $"You already have an internship with status '{existingOngoing.completion_status}'. You cannot apply for another."
        //            });
        //        }

        //        // Check if already applied for same internship
        //        var alreadyApplied = db.JobApplications.FirstOrDefault(a =>
        //            a.Reg_No == dto.Reg_No && a.job_id == dto.jobintern_id
        //        );

        //        if (alreadyApplied != null)
        //        {
        //            return Ok(new { Status = "Error", Message = "You have already applied for this internship." });
        //        }

        //        var application = new JobApplication
        //        {
        //            Reg_No = dto.Reg_No,
        //            job_id = dto.jobintern_id,
        //            apply_date = DateTime.Now,
        //            status = "pending",          // matches CHECK
        //            joining_status = "pending",  // matches CHECK
        //            completion_status = "not_started", // matches CHECK
        //            joining_date = null,
        //            expected_end_date = null,
        //            actual_end_date = null,
        //            company_remarks = "",
        //            student_feedback = ""
        //        };

        //        db.JobApplications.Add(application);
        //        db.SaveChanges();

        //        return Ok(new
        //        {
        //            Status = "Success",
        //            Message = "Application submitted successfully!",
        //            ApplicationId = application.app_id
        //        });
        //    }
        //    catch (Exception ex)
        //    {
        //        return Ok(new
        //        {
        //            Status = "Error",
        //            Message = "An error occurred while applying for the internship.",
        //            Error = ex.Message,
        //            InnerError = ex.InnerException?.Message
        //        });
        //    }
        //}

        [HttpPost]
        [Route("internship/apply")]
        public IHttpActionResult ApplyForInternship([FromBody] InternshipApplicationDTO dto)
        {
            try
            {
                if (dto == null || string.IsNullOrEmpty(dto.Reg_No))
                    return Ok(new { Status = "Error", Message = "Invalid data provided." });

                var internship = db.JobInternships.FirstOrDefault(j => j.jobintern_id == dto.jobintern_id);
                if (internship == null)
                    return Ok(new { Status = "Error", Message = "Internship not found." });

                var student = db.Students.FirstOrDefault(s => s.Reg_No == dto.Reg_No);
                if (student == null)
                    return Ok(new { Status = "Error", Message = "Student not found." });

                // ✅ SLOT CHECK (block apply if full)
                int requiredTotal = db.JobInternshipSkills
                    .Where(s => s.jobintern_id == dto.jobintern_id)
                    .Select(s => (int?)s.required_count)
                    .Sum() ?? 0;

                int hiredTotal = db.JobApplications
                    .Count(a => a.job_id == dto.jobintern_id && a.status.ToLower() == "selected");

                if (requiredTotal > 0 && hiredTotal >= requiredTotal)
                {
                    return Ok(new
                    {
                        Status = "Error",
                        Code = "SLOTS_FULL",
                        Message = "This internship is full. Applications are closed."
                    });
                }

                // Check if student already has ongoing/completed internship
                var existingOngoing = db.JobApplications.FirstOrDefault(a =>
                    a.Reg_No == dto.Reg_No &&
                    (a.completion_status == "ongoing" || a.completion_status == "completed")
                );

                if (existingOngoing != null)
                {
                    return Ok(new
                    {
                        Status = "Error",
                        Message = $"You already have an internship with status '{existingOngoing.completion_status}'. You cannot apply for another."
                    });
                }

                // Check if already applied for same internship
                var alreadyApplied = db.JobApplications.FirstOrDefault(a =>
                    a.Reg_No == dto.Reg_No && a.job_id == dto.jobintern_id
                );

                if (alreadyApplied != null)
                {
                    return Ok(new { Status = "Error", Message = "You have already applied for this internship." });
                }

                var application = new JobApplication
                {
                    Reg_No = dto.Reg_No,
                    job_id = dto.jobintern_id,
                    apply_date = DateTime.Now,
                    status = "pending",
                    joining_status = "pending",
                    completion_status = "not_started",
                    joining_date = null,
                    expected_end_date = null,
                    actual_end_date = null,
                    company_remarks = "",
                    student_feedback = ""
                };

                db.JobApplications.Add(application);
                db.SaveChanges();

                return Ok(new
                {
                    Status = "Success",
                    Message = "Application submitted successfully!",
                    ApplicationId = application.app_id
                });
            }
            catch (Exception ex)
            {
                return Ok(new
                {
                    Status = "Error",
                    Message = "An error occurred while applying for the internship.",
                    Error = ex.Message,
                    InnerError = ex.InnerException?.Message
                });
            }
        }


        [HttpGet]
        [Route("getAllCompanies")]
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
                        c.c_focalperson,
                        c.c_logo,
                    })
                    .ToList();

                if (companies == null || companies.Count == 0)
                {
                    return Content(HttpStatusCode.NotFound, "No companies found");
                }

                return Ok(companies);
            }
            catch (Exception ex)
            {
                return Content(HttpStatusCode.InternalServerError, ex.Message);
            }
        }



        [HttpGet]
        [Route("getCompaniesWithStudentStatus/{regNo}")]
        public IHttpActionResult GetCompaniesWithStudentStatus(string regNo)
        {
            try
            {
                // 1️⃣ Get all companies
                var companies = db.Companies.ToList();

                // 2️⃣ Get student's job applications
                var studentApplications = db.JobApplications
                                            .Where(ja => ja.Reg_No == regNo)
                                            .Select(ja => new
                                            {
                                                ja.app_id,
                                                ja.job_id,
                                                ja.completion_status
                                            })
                                            .ToList();

                // 3️⃣ Get all job internships mapping company_id
                var allInternships = db.JobInternships
                                       .Select(j => new
                                       {
                                           j.jobintern_id,
                                           j.c_id
                                       })
                                       .ToList();

                // 4️⃣ Map companies with student's status
                var result = new System.Collections.Generic.List<object>();

                foreach (var c in companies)
                {
                    var internship = allInternships
                                     .FirstOrDefault(j => j.c_id == c.c_id &&
                                                          studentApplications.Any(sa => sa.job_id == j.jobintern_id));

                    if (internship != null)
                    {
                        var studentApp = studentApplications.First(sa => sa.job_id == internship.jobintern_id);
                        result.Add(new
                        {
                            c.c_id,
                            c.c_name,
                            c.c_email,
                            c.c_address,
                            c.c_focalperson,
                            c.c_logo,
                            completion_status = studentApp.completion_status,
                            app_id = studentApp.app_id,        // 🔹 Add AppId
                            jobintern_id = internship.jobintern_id // 🔹 Optional but useful
                        });
                    }
                    else
                    {
                        result.Add(new
                        {
                            c.c_id,
                            c.c_name,
                            c.c_email,
                            c.c_address,
                            c.c_focalperson,
                            c.c_logo,
                            completion_status = (string)null,
                            app_id = (int?)null,
                            jobintern_id = (int?)null
                        });
                    }
                }

                return Ok(result);
            }
            catch (Exception ex)
            {
                return Content(HttpStatusCode.InternalServerError, ex.Message);
            }
        }

        [HttpGet]
        [Route("notifications/{regNo}")]
        public IHttpActionResult GetStudentNotifications(string regNo)
        {
            try
            {
                if (string.IsNullOrEmpty(regNo))
                    return BadRequest("Invalid registration number.");

                // Get student
                var student = db.Students.FirstOrDefault(s => s.Reg_No == regNo);
                if (student == null)
                    return Content(HttpStatusCode.NotFound, "Student not found.");

                int userId = student.user_id ?? 0;

                // Build full name safely
                string fullName = $"{student.St_firstname ?? ""} " +
                                  $"{student.St_middlename ?? ""} " +
                                  $"{student.St_lastname ?? ""}".Trim();

                // Get notifications for this student
                var notifications = db.Notifications
                    .Where(n => n.receiver_user_id == userId)
                    .OrderByDescending(n => n.sent_datetime)
                    .Select(n => new
                    {
                        n.notification_id,
                        n.notification_title,
                        n.message,
                        n.sent_datetime,
                        n.notification_status,
                        student_name = fullName
                    })
                    .ToList();

                return Ok(new
                {
                    success = true,
                    notifications
                });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }



        //// ----------------------------
        //// Submit Feedback for Internship
        //// ----------------------------
        //[HttpPost]
        //[Route("submit-feedback")]
        //public IHttpActionResult SubmitFeedback(InternshipFeedbackDTO dto)
        //{
        //    try
        //    {
        //        // Step 1: Check if the student is eligible to provide feedback
        //        var jobApplication = db.JobApplications
        //            .FirstOrDefault(ja => ja.app_id == dto.AppId && ja.Reg_No == dto.StudentRegNo);

        //        if (jobApplication == null)
        //        {
        //            return BadRequest("Job application not found for the given student.");
        //        }

        //        // Step 2: Allow feedback if the student has either:
        //        // - Joined the internship (joining_status = "joined"), or
        //        // - Internship is completed (completion_status = "completed")
        //        if (jobApplication.joining_status != "joined" && jobApplication.completion_status != "completed")
        //        {
        //            return BadRequest("You can only provide feedback if you have joined the internship or if the internship has been completed.");
        //        }

        //        // Step 3: Insert feedback into the InternshipFeedback table
        //        var feedback = new InternshipFeedback
        //        {
        //            app_id = dto.AppId,
        //            jobintern_id = dto.JobInternId,
        //            student_reg_no = dto.StudentRegNo,
        //            question_1_answer = dto.Question1Answer,
        //            question_1_comment = dto.Question1Comment,
        //            question_2_answer = dto.Question2Answer,
        //            question_2_comment = dto.Question2Comment,
        //            question_3_answer = dto.Question3Answer,
        //            question_3_comment = dto.Question3Comment,
        //            overall_feedback = dto.OverallFeedback,
        //            feedback_status = "submitted",  // Initially set to "submitted"
        //            feedback_date = DateTime.Now
        //        };

        //        db.InternshipFeedbacks.Add(feedback);
        //        db.SaveChanges();

        //        // Step 4: Return success response
        //        return Ok(new
        //        {
        //            message = "Feedback submitted successfully!",
        //            feedback_id = feedback.feedback_id
        //        });
        //    }
        //    catch (Exception ex)
        //    {
        //        return InternalServerError(ex);
        //    }
        //}
        //[HttpPost]
        //[Route("submit-feedback")]
        //public IHttpActionResult SubmitFeedback(InternshipFeedbackDTO feedbackDto)
        //{
        //    if (feedbackDto == null)
        //        return BadRequest("Invalid Data");

        //    // find application by app_id and regno
        //    var application = db.JobApplications
        //                         .FirstOrDefault(a => a.app_id == feedbackDto.AppId
        //                                           && a.Reg_No == feedbackDto.StudentRegNo);

        //    if (application == null)
        //        return BadRequest("Student has not applied for this internship");

        //    // check already submitted
        //    var existing = db.InternshipFeedbacks.FirstOrDefault(f => f.app_id == feedbackDto.AppId);

        //    if (existing != null)
        //        return BadRequest("Feedback already submitted");

        //    // Save
        //    var feedback = new InternshipFeedback
        //    {
        //        app_id = feedbackDto.AppId,
        //        student_reg_no = feedbackDto.StudentRegNo,
        //        jobintern_id = application.job_id,
        //        question_1_answer = feedbackDto.Question1Answer,
        //        question_1_comment = feedbackDto.Question1Comment,
        //        question_2_answer = feedbackDto.Question2Answer,
        //        question_2_comment = feedbackDto.Question2Comment,
        //        question_3_answer = feedbackDto.Question3Answer,
        //        question_3_comment = feedbackDto.Question3Comment,
        //        overall_feedback = feedbackDto.OverallFeedback,
        //        feedback_status = "Submitted",
        //        feedback_date = DateTime.Now
        //    };

        //    db.InternshipFeedbacks.Add(feedback);
        //    db.SaveChanges();

        //    return Ok("Feedback submitted successfully");
        //}

        [HttpPost]
        [Route("submit-feedback")]
        public IHttpActionResult SubmitFeedback(InternshipFeedbackDTO feedbackDto)
        {
            // 1️⃣ Null check
            if (feedbackDto == null)
                return BadRequest("Invalid data.");

            // 2️⃣ Verify that this student actually applied for this internship
            var application = db.JobApplications
                                .FirstOrDefault(a => a.app_id == feedbackDto.AppId
                                                  && a.Reg_No == feedbackDto.StudentRegNo);

            if (application == null)
                return BadRequest("Student has not applied for this internship.");

            // 3️⃣ Prevent duplicate feedback (one feedback per application)
            var existingFeedback = db.InternshipFeedbacks
                                     .FirstOrDefault(f => f.app_id == feedbackDto.AppId);

            if (existingFeedback != null)
                return BadRequest("Feedback already submitted for this internship.");

            // 4️⃣ Calculate score based on Yes/No answers
            // Yes = 1, No/Null = 0  → Total score range: 0–3
            int score =
                (feedbackDto.Question1Answer?.Trim().ToLower() == "yes" ? 1 : 0) +
                (feedbackDto.Question2Answer?.Trim().ToLower() == "yes" ? 1 : 0) +
                (feedbackDto.Question3Answer?.Trim().ToLower() == "yes" ? 1 : 0);

            // 5️⃣ Create feedback entity
            var feedback = new InternshipFeedback
            {
                app_id = feedbackDto.AppId,
                jobintern_id = application.job_id,
                student_reg_no = feedbackDto.StudentRegNo,

                question_1_answer = feedbackDto.Question1Answer,
                question_1_comment = feedbackDto.Question1Comment,

                question_2_answer = feedbackDto.Question2Answer,
                question_2_comment = feedbackDto.Question2Comment,

                question_3_answer = feedbackDto.Question3Answer,
                question_3_comment = feedbackDto.Question3Comment,

                overall_feedback = feedbackDto.OverallFeedback,

                score = score,                       // ★ Store calculated score
                feedback_status = "Submitted",
                feedback_date = DateTime.Now
            };

            // 6️⃣ Save to database
            db.InternshipFeedbacks.Add(feedback);
            db.SaveChanges();

            // 7️⃣ Success response
            return Ok(new
            {
                Message = "Feedback submitted successfully.",
                Score = score
            });
        }


        [HttpGet]
        [Route("getJobInternId/{appId}")]
        public IHttpActionResult GetJobInternId(int appId)
        {
            var app = db.JobApplications.FirstOrDefault(a => a.app_id == appId);
            if (app == null)
                return NotFound();

            // Find internship row based on job_id
            var internship = db.JobInternships
                               .FirstOrDefault(j => j.jobintern_id == app.job_id);

            if (internship == null)
                return Ok(new { JobInternId = (int?)null });

            return Ok(new { JobInternId = internship.jobintern_id });
        }


        // GET: api/student/getFeedbackStatus/{regNo}/{jobinternId}
        [HttpGet]
        [Route("getFeedbackStatus/{regNo}/{jobinternId}")]
        public IHttpActionResult GetFeedbackStatus(string regNo, int jobinternId)
        {
            var feedback =
                (from f in db.InternshipFeedbacks
                 where f.student_reg_no == regNo && f.jobintern_id == jobinternId
                 select f).FirstOrDefault();

            if (feedback == null)
                return Ok(new { HasSubmitted = false });

            return Ok(new
            {
                HasSubmitted = true,
                feedback_id = feedback.feedback_id,
                feedback_status = feedback.feedback_status,
                feedback_date = feedback.feedback_date
            });
        }
        //// ===============================
        //// Get student certificate template
        //// ===============================
        //[HttpGet]
        //[Route("template-by-student/{RegNo}")]
        //public IHttpActionResult GetStudentCertificateTemplate(string RegNo)
        //{
        //    try
        //    {
        //        var app = (from ja in db.JobApplications
        //                   join ji in db.JobInternships on ja.job_id equals ji.jobintern_id
        //                   join c in db.Companies on ji.c_id equals c.c_id
        //                   join s in db.Students on ja.Reg_No equals s.Reg_No
        //                   where ja.Reg_No == RegNo && ja.completion_status == "completed"
        //                   select new
        //                   {
        //                       app_id = ja.app_id,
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

        // ===============================
        // Get student certificate template
        // ===============================
        [HttpGet]
        [Route("template-by-student/{RegNo}")]
        public IHttpActionResult GetStudentCertificateTemplate(string RegNo)
        {
            try
            {
                var app = (from ja in db.JobApplications
                           join ji in db.JobInternships on ja.job_id equals ji.jobintern_id
                           join c in db.Companies on ji.c_id equals c.c_id
                           join s in db.Students on ja.Reg_No equals s.Reg_No
                           where ja.Reg_No == RegNo
                                 && ja.completion_status == "completed"
                                 && ja.certificate_issued == true
                           orderby ja.certificate_issue_date descending
                           select new
                           {
                               app_id = ja.app_id,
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

                               // ✅ NEW (same as company template)
                               internship_grade = ja.internship_grade,
                               internship_remarks = ja.internship_remarks
                           }).FirstOrDefault();

                if (app == null)
                    return NotFound();

                return Ok(app);
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        public class SkillDto
        {
            public int Id { get; set; }
            public string SkillName { get; set; }
        }
        public class TechnologyDto
        {
            public int Id { get; set; }
            public string TechName { get; set; }
        }
        [HttpGet]
        [Route("technology/get-all")]
        public IHttpActionResult GetAllTechnologies()
        {
            try
            {
                var techList = db.Technologies
                    .Select(t => new
                    {
                        t.tech_id,
                        t.tech_name
                    })
                    .ToList();

                return Ok(techList);
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }
        [HttpGet]
        [Route("{regNo}/technologies")]
        public IHttpActionResult GetStudentTechnologies(string regNo)
        {
            var list = db.Student_Technologies
                .Where(s => s.Reg_No == regNo)
                .Select(s => new
                {
                    s.id,
                    s.tech_id,
                    s.tech_level,
                    s.Reg_No,
                    TechName = s.Technology.tech_name
                })
                .ToList();

            return Ok(list);
        }
        //[HttpPost]
        //[Route("add-technology")]
        //public IHttpActionResult AddTechnology(Student_Technologies dto)
        //{
        //    if (!ModelState.IsValid)
        //        return BadRequest(ModelState);

        //    db.Student_Technologies.Add(dto);
        //    db.SaveChanges();

        //    return Ok("Technology added successfully");
        //}


        [HttpPost]
        [Route("add-technology")]
        public IHttpActionResult AddTechnology(Student_Technologies dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var exists = db.Student_Technologies.Any(x =>
                x.Reg_No == dto.Reg_No &&
                x.tech_id == dto.tech_id);

            if (exists)
                return BadRequest("Technology already exists for this student.");

            db.Student_Technologies.Add(dto);
            db.SaveChanges();

            return Ok("Technology added successfully");
        }

        [HttpDelete]
        [Route("technology/{id}")]
        public IHttpActionResult DeleteStudentTechnology(int id)
        {
            var entry = db.Student_Technologies.Find(id);

            if (entry == null)
                return NotFound();

            db.Student_Technologies.Remove(entry);
            db.SaveChanges();

            return Ok("Deleted successfully");
        }

        [HttpPut]
        [Route("technology/{id}")]
        public IHttpActionResult UpdateStudentTechnology(int id, Student_Technologies dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var tech = db.Student_Technologies.FirstOrDefault(x => x.id == id);
            if (tech == null)
                return NotFound();

            // prevent duplicate same technology for same student
            var exists = db.Student_Technologies.Any(x =>
                x.Reg_No == tech.Reg_No &&
                x.tech_id == dto.tech_id &&
                x.id != id);

            if (exists)
                return BadRequest("This technology already exists for this student.");

            tech.tech_id = dto.tech_id;
            tech.tech_level = dto.tech_level;

            db.SaveChanges();

            return Ok("Technology updated successfully");
        }


        [HttpGet]
        [Route("api/skills")]
        public IHttpActionResult GetSkills()
        {
            var list = db.Skills
                .Select(s => new
                {
                    s.skill_id,
                    s.skill_name
                })
                .OrderBy(s => s.skill_name)
                .ToList();

            return Ok(list);
        }
        public class StudentSkillDTO
        {
            public string Reg_No { get; set; }
            public int skill_id { get; set; }
            public string skill_level { get; set; }
        }
        [HttpPost]
        [Route("skills/add")]
        public IHttpActionResult AddStudentSkill(StudentSkillDTO dto)
        {
            var exists = db.Student_Skills
                .Any(x => x.Reg_No == dto.Reg_No && x.skill_id == dto.skill_id);

            if (exists)
                return BadRequest("Skill already exists for this student.");

            var entity = new Student_Skills
            {
                Reg_No = dto.Reg_No,
                skill_id = dto.skill_id,
                skill_level = dto.skill_level
            };

            db.Student_Skills.Add(entity);
            db.SaveChanges();

            return Ok("Skill added successfully");
        }
        [HttpGet]
        [Route("{regNo}/skills")]
        public IHttpActionResult GetStudentSkills(string regNo)
        {
            var list = db.Student_Skills
                .Where(x => x.Reg_No == regNo)
                .Select(x => new
                {
                    x.id,
                    x.skill_id,
                    x.Skill.skill_name,
                    x.skill_level
                })
                .ToList();

            return Ok(list);
        }
        [HttpPut]
        [Route("skills/{id}")]
        public IHttpActionResult UpdateStudentSkill(int id, StudentSkillDTO dto)
        {
            var skill = db.Student_Skills.FirstOrDefault(x => x.id == id);
            if (skill == null) return NotFound();

            skill.skill_id = dto.skill_id;
            skill.skill_level = dto.skill_level;

            db.SaveChanges();

            return Ok("Skill updated");
        }

        [HttpDelete]
        [Route("skills/{id}")]
        public IHttpActionResult DeleteStudentSkill(int id)
        {
            var skill = db.Student_Skills.FirstOrDefault(x => x.id == id);
            if (skill == null) return NotFound();

            db.Student_Skills.Remove(skill);
            db.SaveChanges();

            return Ok("Skill deleted");
        }

        [HttpGet]
[Route("internship/slots/{jobinternId}")]
public IHttpActionResult GetInternshipSlots(int jobinternId)
{
    try
    {
        var internship = db.JobInternships.FirstOrDefault(j => j.jobintern_id == jobinternId);
        if (internship == null)
            return Ok(new { Status = "Error", Message = "Internship not found." });

        int requiredTotal = db.JobInternshipSkills
            .Where(s => s.jobintern_id == jobinternId)
            .Select(s => (int?)s.required_count)
            .Sum() ?? 0;

        int hiredTotal = db.JobApplications
            .Count(a => a.job_id == jobinternId && a.status.ToLower() == "selected");

        int remaining = requiredTotal - hiredTotal;
        if (remaining < 0) remaining = 0;

        return Ok(new
        {
            Status = "Success",
            jobintern_id = jobinternId,
            requiredTotal,
            hiredTotal,
            remaining,
            isFull = (remaining == 0)
        });
    }
    catch (Exception ex)
    {
        return Ok(new { Status = "Error", Message = ex.Message });
    }
}


    }
}
