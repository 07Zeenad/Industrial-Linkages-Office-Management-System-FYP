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

using System.Data.Entity; // For Include()

namespace ILOMSAppWebApi.Controllers
{
    [RoutePrefix("api/company")]
    public class CompanyController : ApiController
    {
        public ILOMSDBEntities db = new ILOMSDBEntities();

        public CompanyController()
        {
            db.Configuration.ProxyCreationEnabled = false;
            db.Configuration.LazyLoadingEnabled = false;

        }

        // ---------------------------
        // COMPANY HOME DASHBOARD API
        // ---------------------------

        //[HttpGet]
        //[Route("home/{companyId}")]
        //public IHttpActionResult GetCompanyHome(int companyId)
        //{
        //    try
        //    {
        //        // 2️⃣ Get all active internships with their related skills
        //        var internship = (from j in db.JobInternships
        //                          where  j.c_id == companyId
        //                          orderby j.post_date descending
        //                          select new
        //                          {
        //                              j.jobintern_id,
        //                              j.jobintern_title,
        //                              j.job_description,
        //                              j.job_location,
        //                              j.job_type,
        //                              j.work_mode,
        //                              j.stipend_amount,
        //                              j.employment_type,
        //                              j.estimated_duration_weeks,
        //                              j.post_date,
        //                              j.deadline,
        //                              j.status,
        //                              j.image_url,
        //                              j.min_cgpa,

        //                              // 👇 Include related skills from JobInternshipSkill table
        //                              Skills = j.JobInternshipSkills.Select(s => new
        //                              {
        //                                  s.skill_name,
        //                                  s.language_or_framework,
        //                                  s.required_count
        //                              }).ToList()
        //                          }).ToList();


        //        // ✅ GET company logo from Companies table
        //        var c_logo = db.Companies
        //            .Where(c => c.c_id == companyId)
        //            .Select(c => c.c_logo)
        //            .FirstOrDefault();

        //        var dashboard = new
        //        {
        //            c_logo = c_logo,
        //            Internship = internship,
        //        };

        //        return Ok(dashboard);
        //    }
        //    catch (Exception ex)
        //    {
        //        return InternalServerError(ex);
        //    }
        //}

        [HttpGet]
        [Route("home/{companyId}")]
        public IHttpActionResult GetCompanyHome(int companyId)
        {
            try
            {
                // ✅ Fetch company and its internships
                var internships = db.JobInternships
                    .Where(j => j.c_id == companyId)
                    .OrderByDescending(j => j.post_date)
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
                        j.approval_status,
                        j.approval_date,
                        j.deadline,
                        j.post_date,
                        j.image_url,

                        // --- Related Skills ---
                        Skills = j.JobInternshipSkills
                            .Select(s => new
                            {
                                s.skill_name,
                                s.language_or_framework,
                                s.required_count
                            }).ToList(),

                        // --- Related Course Requirements ---
                        CourseRequirements = j.JobInternshipCourseRequirements
                            .Select(r => new
                            {
                                r.Course_No,
                                r.Course_Desc,
                                r.Required_Grade
                            }).ToList(),

                        // --- AD Approval Info (if any) ---
                        ApprovedBy = j.ad_id.HasValue ? db.AssistantDirectors
                            .Where(a => a.ad_id == j.ad_id)
                            .Select(a => a.institute_representative)
                            .FirstOrDefault() : null
                    })
                    .ToList();

                // ✅ Fetch company basic info
                var company = db.Companies
                    .Where(c => c.c_id == companyId)
                    .Select(c => new
                    {
                        c.c_id,
                        c.c_name,
                        c.c_email,
                        c.c_address,
                        c.c_logo,
                    })
                    .FirstOrDefault();

                if (company == null)
                    return Ok(new { Message = "Company not found", Status = "Error" });

                return Ok(new
                {
                    Message = "Company dashboard data retrieved successfully.",
                    Status = "Success",
                    Company = company,
                    Internship = internships
                });
            }
            catch (Exception ex)
            {
                return Ok(new
                {
                    Message = "Error occurred while fetching company data.",
                    Status = "Error",
                    Error = ex.Message
                });
            }
        }


        [HttpPost]
        [Route("changepassword")]
        public IHttpActionResult ChangePassword(CompanyChangePasswordDTO model)
        {
            try
            {
                if (model == null)
                    return BadRequest("Invalid request.");

                if (string.IsNullOrEmpty(model.OldPassword) ||
                    string.IsNullOrEmpty(model.NewPassword) ||
                    string.IsNullOrEmpty(model.ConfirmPassword))
                {
                    return BadRequest("All fields are required.");
                }

                if (model.NewPassword != model.ConfirmPassword)
                    return Content(HttpStatusCode.BadRequest, "New password and confirm password do not match.");

                // 🔹 Find the company
                var company = db.Companies.FirstOrDefault(x => x.c_id == model.CompanyID);
                if (company == null)
                    return NotFound();

                if (company.c_password != model.OldPassword)
                    return Content(HttpStatusCode.BadRequest, "Old password is incorrect.");

                // 🔹 Update company password
                company.c_password = model.NewPassword;

                // 🔹 Also update the linked user password (role = 1)
                var user = db.Users.FirstOrDefault(u => u.login_id == company.c_email && u.role == 1);
                if (user != null)
                {
                    user.login_password = model.NewPassword;
                }

                db.SaveChanges();

                return Ok("Password changed successfully for company and user login.");
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        // ✅ Get company details
        [HttpGet]
        [Route("{companyId}")]
        public IHttpActionResult GetCompany(int companyId)
        {
            var company = db.Companies
                .Where(c => c.c_id == companyId)
                .Select(c => new
                {
                    c.c_id,
                    c.c_name,
                    c.c_email,
                    c.c_focalperson,
                    c.c_address,
                    c.c_logo
                })
                .FirstOrDefault();

            if (company == null)
                return NotFound();

            return Ok(company);
        }

        // ✅ Update company info + optional logo
        [HttpPut]
        [Route("update/{companyId}")]
        public IHttpActionResult UpdateCompany(int companyId)
        {
            try
            {
                var httpRequest = HttpContext.Current.Request;
                var company = db.Companies.FirstOrDefault(c => c.c_id == companyId);

                if (company == null)
                    return NotFound();

                // Update text fields
                company.c_name = httpRequest.Form["c_name"] ?? company.c_name;
                company.c_email = httpRequest.Form["c_email"] ?? company.c_email;
                company.c_address = httpRequest.Form["c_address"] ?? company.c_address;
                company.c_focalperson = httpRequest.Form["c_focal_person"] ?? company.c_focalperson;

                // Optional logo upload
                if (httpRequest.Files.Count > 0)
                {
                    var file = httpRequest.Files[0];
                    string fileName = Guid.NewGuid() + "_" + file.FileName;
                    string folderPath = HttpContext.Current.Server.MapPath("~/Uploads/CompanyLogos/");
                    if (!Directory.Exists(folderPath))
                        Directory.CreateDirectory(folderPath);

                    string fullPath = Path.Combine(folderPath, fileName);
                    file.SaveAs(fullPath);

                    company.c_logo = "/Uploads/CompanyLogos/" + fileName;
                }

                db.SaveChanges();

                return Ok(new
                {
                    message = "Company profile updated successfully.",
                    company.c_logo
                });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        // ✅ Get company technologies
        [HttpGet]
        [Route("technologies/bycompany/{companyId}")]
        public IHttpActionResult GetCompanyTechnologies(int companyId)
        {
            try
            {
                var companyExists = db.Companies.Any(c => c.c_id == companyId);
                if (!companyExists)
                    return Content(HttpStatusCode.NotFound, "Company not found.");

                var techs = (from ct in db.Company_Technologies
                             join t in db.Technologies on ct.tech_id equals t.tech_id
                             where ct.c_id == companyId
                             select new
                             {
                                 ct.tech_id,
                                 //t.tech_id,
                                 t.tech_name,
                                 ct.experience_years
                             }).ToList();

                return Ok(techs);
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        // ✅ Add new technology
        [HttpPost]
        [Route("technologies/add")]
        public IHttpActionResult AddCompanyTechnology([FromBody] CompanyTechnologyDTO dto)
        {
            try
            {
                if (dto == null || string.IsNullOrEmpty(dto.tech_name))
                    return BadRequest("Invalid technology data.");

                // Check if tech exists or create new
                var tech = db.Technologies.FirstOrDefault(t => t.tech_name == dto.tech_name);
                if (tech == null)
                {
                    tech = new Technology { tech_name = dto.tech_name };
                    db.Technologies.Add(tech);
                    db.SaveChanges();
                }

                var companyTech = new Company_Technologies
                {
                    c_id = dto.c_id,
                    tech_id = tech.tech_id,
                    experience_years = dto.experience_years
                };

                db.Company_Technologies.Add(companyTech);
                db.SaveChanges();

                return Ok("Technology added successfully.");
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        // ✅ Update technology
        [HttpPut]
        [Route("technologies/update/{techId}")]
        public IHttpActionResult UpdateCompanyTechnology(int techId, [FromBody] CompanyTechnologyDTO dto)
        {
            try
            {
                var tech = db.Technologies.FirstOrDefault(t => t.tech_id == techId);
                if (tech == null)
                    return NotFound();

                tech.tech_name = dto.tech_name ?? tech.tech_name;

                // Update experience in Company_Technologies
                var companyTech = db.Company_Technologies.FirstOrDefault(ct => ct.tech_id == techId);
                if (companyTech != null)
                {
                    //companyTech.experience_years = dto.experience_years ?? companyTech.experience_years;
                    companyTech.experience_years = dto.experience_years;

                }

                db.SaveChanges();

                return Ok("Technology updated successfully.");
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        // ✅ Delete technology
        [HttpDelete]
        [Route("technologies/delete/{techId}")]
        public IHttpActionResult DeleteCompanyTechnology(int techId)
        {
            try
            {
                var tech = db.Technologies.FirstOrDefault(t => t.tech_id == techId);
                if (tech == null)
                    return NotFound();

                var companyTech = db.Company_Technologies.Where(ct => ct.tech_id == techId).ToList();
                db.Company_Technologies.RemoveRange(companyTech);
                db.Technologies.Remove(tech);

                db.SaveChanges();

                return Ok("Technology deleted successfully.");
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }


        [HttpGet]
        [Route("getassistantdirector")]
        public IHttpActionResult GetAssistantDirector()
        {
            try
            {
                var adList = db.AssistantDirectors.Select(a => new
                {
                    a.ad_id,
                    a.institute_representative
                }).ToList();

                return Ok(adList);
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }


        [HttpPost]
        [Route("post-internship")]
        public IHttpActionResult PostJobInternship(JobInternshipPostDTO dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            try
            {
                var job = new JobInternship
                {
                    c_id = dto.c_id,
                    jobintern_title = dto.jobintern_title,
                    job_description = dto.job_description,
                    job_type = "internship", // fixed
                    job_location = dto.job_location,
                    estimated_duration_weeks = dto.estimated_duration_weeks,
                    min_cgpa = dto.min_cgpa ?? 2.5m,
                    Required_Semester = dto.Required_Semester,
                    deadline = dto.deadline,
                    status = "inactive",
                    approval_status = "pending",
                    post_date = DateTime.Now
                };

                db.JobInternships.Add(job);
                db.SaveChanges();

                // Save Skills
                if (dto.skills != null && dto.skills.Any())
                {
                    foreach (var s in dto.skills)
                    {
                        db.JobInternshipSkills.Add(new JobInternshipSkill
                        {
                            jobintern_id = job.jobintern_id,
                            skill_name = s.skill_name,
                            required_count = s.required_count
                        });
                    }
                }

                // Save Course Requirements
                if (dto.courses != null && dto.courses.Any())
                {
                    foreach (var c in dto.courses)
                    {
                        db.JobInternshipCourseRequirements.Add(new JobInternshipCourseRequirement
                        {
                            JobIntern_ID = job.jobintern_id,
                            Course_No = c.Course_No,
                            Course_Desc = c.Course_Desc,
                            Required_Grade = c.Required_Grade
                        });
                    }
                }

                db.SaveChanges();

                return Ok(new
                {
                    message = "Internship posted successfully and pending approval",
                    job.jobintern_id
                });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        //[HttpPut]
        //[Route("update-internship/{id}")]
        //public IHttpActionResult UpdateJobInternship(int id, JobInternshipPostDTO dto)
        //{
        //    if (!ModelState.IsValid)
        //        return BadRequest(ModelState);

        //    try
        //    {
        //        var job = db.JobInternships.FirstOrDefault(j => j.jobintern_id == id);
        //        if (job == null) return NotFound();

        //        job.jobintern_title = dto.jobintern_title;
        //        job.job_description = dto.job_description;
        //        job.job_location = dto.job_location;
        //        job.estimated_duration_weeks = dto.estimated_duration_weeks;
        //        job.min_cgpa = dto.min_cgpa ?? 2.5m;
        //        job.Required_Semester = dto.Required_Semester;
        //        job.deadline = dto.deadline;

        //        // Remove old skills & add new
        //        var existingSkills = db.JobInternshipSkills.Where(s => s.jobintern_id == id).ToList();
        //        db.JobInternshipSkills.RemoveRange(existingSkills);

        //        if (dto.skills != null && dto.skills.Any())
        //        {
        //            foreach (var s in dto.skills)
        //            {
        //                db.JobInternshipSkills.Add(new JobInternshipSkill
        //                {
        //                    jobintern_id = id,
        //                    skill_name = s.skill_name,
        //                    required_count = s.required_count
        //                });
        //            }
        //        }

        //        // Remove old courses & add new
        //        var existingCourses = db.JobInternshipCourseRequirements.Where(c => c.JobIntern_ID == id).ToList();
        //        db.JobInternshipCourseRequirements.RemoveRange(existingCourses);

        //        if (dto.courses != null && dto.courses.Any())
        //        {
        //            foreach (var c in dto.courses)
        //            {
        //                db.JobInternshipCourseRequirements.Add(new JobInternshipCourseRequirement
        //                {
        //                    JobIntern_ID = id,
        //                    Course_No = c.Course_No,
        //                    Course_Desc = c.Course_Desc,
        //                    Required_Grade = c.Required_Grade
        //                });
        //            }
        //        }

        //        db.SaveChanges();

        //        return Ok(new { message = "Internship updated successfully", job.jobintern_id });
        //    }
        //    catch (Exception ex)
        //    {
        //        return InternalServerError(ex);
        //    }
        //}
        [HttpPut]
        [Route("update-internship/{id}")]
        public IHttpActionResult UpdateJobInternship(int id, JobInternshipPostDTO dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            try
            {
                var job = db.JobInternships.FirstOrDefault(j => j.jobintern_id == id);
                if (job == null) return NotFound();

                // --- Update Main Job Details ---
                job.jobintern_title = dto.jobintern_title;
                job.job_description = dto.job_description;
                job.job_location = dto.job_location;
                job.estimated_duration_weeks = dto.estimated_duration_weeks;
                job.min_cgpa = dto.min_cgpa ?? 2.5m;
                job.Required_Semester = dto.Required_Semester;
                job.deadline = dto.deadline;
                job.job_type = dto.job_type;

                // --- Update Skills ---
                var existingSkills = db.JobInternshipSkills.Where(s => s.jobintern_id == id).ToList();
                db.JobInternshipSkills.RemoveRange(existingSkills);

                if (dto.skills != null && dto.skills.Any())
                {
                    foreach (var s in dto.skills)
                    {
                        db.JobInternshipSkills.Add(new JobInternshipSkill
                        {
                            jobintern_id = id,
                            skill_name = s.skill_name,
                            required_count = s.required_count,
                            language_or_framework = s.language_or_framework
                        });
                    }
                }

                // --- Update Course Requirements ---
                var existingCourses = db.JobInternshipCourseRequirements.Where(c => c.JobIntern_ID == id).ToList();
                db.JobInternshipCourseRequirements.RemoveRange(existingCourses);

                if (dto.courses != null && dto.courses.Any())
                {
                    foreach (var c in dto.courses)
                    {
                        db.JobInternshipCourseRequirements.Add(new JobInternshipCourseRequirement
                        {
                            JobIntern_ID = id,
                            Course_No = c.Course_No,
                            Course_Desc = c.Course_Desc,
                            Required_Grade = c.Required_Grade
                        });
                    }
                }

                db.SaveChanges();
                return Ok(new { message = "Internship fully updated successfully", job.jobintern_id });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        [HttpGet]
        [Route("get-technologies/{companyId}")]
        public IHttpActionResult GetCompanyTechnologiesall(int companyId)
        {
            try
            {
                // Check if company exists
                var company = db.Companies.FirstOrDefault(c => c.c_id == companyId);
                if (company == null)
                    return NotFound();

                // Fetch company technologies
                var techs = db.Company_Technologies
                    .Where(ct => ct.c_id == companyId)
                    .Select(ct => new
                    {
                        tech_id = ct.tech_id,
                        tech_name = ct.Technology.tech_name
                    })
                    .OrderBy(t => t.tech_name)
                    .ToList();

                return Ok(techs);
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }
        [HttpPost]
        [Route("add-technology")]
        public IHttpActionResult AddTechnology([FromBody] AddTechnologyRequest request)
        {
            if (string.IsNullOrEmpty(request.tech_name))
                return BadRequest("Technology name is required");

            try
            {
                // Check if technology exists globally
                var existingTech = db.Technologies.FirstOrDefault(t => t.tech_name.ToLower() == request.tech_name.ToLower());
                if (existingTech == null)
                {
                    existingTech = new Technology { tech_name = request.tech_name };
                    db.Technologies.Add(existingTech);
                    db.SaveChanges();
                }

                // Check if mapping exists for company
                var mappingExists = db.Company_Technologies.Any(ct => ct.c_id == request.c_id && ct.tech_id == existingTech.tech_id);
                if (!mappingExists)
                {
                    db.Company_Technologies.Add(new Company_Technologies
                    {
                        c_id = request.c_id,
                        tech_id = existingTech.tech_id
                    });
                    db.SaveChanges();
                }

                return Ok(new { success = true, tech_id = existingTech.tech_id, tech_name = existingTech.tech_name });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        public class AddTechnologyRequest
        {
            public int c_id { get; set; }
            public string tech_name { get; set; }
        }


        [HttpGet]
        [Route("get-courses")]
        public IHttpActionResult GetCourses()
        {
            try
            {
                // Define major programming subjects only
                var majorSubjects = new[]
                {
            "PROGRAMMING FUNDAMENTALS",
            "OBJECT ORIENTED PROGRAMMING",
            "DATA STRUCTURES",
            "DATA STRUCTURES AND ALGORITHMS",
            "ALGORITHMS",
            "DATABASE SYSTEMS",
            "DISTRIBUTED DATABASE SYSTEMS",
            "OPERATING SYSTEMS",
            "SOFTWARE ENGINEERING",
            "SOFTWARE ENGINEERING I",
            "SOFTWARE ENGINEERING II",
            "WEB ENGINEERING",
            "WEB DEVELOPMENT",
            "ARTIFICIAL INTELLIGENCE",
            "MACHINE LEARNING",
            "DEEP LEARNING",
            "ARTIFICIAL NEURAL NETWORK",
            "MOBILE APPLICATION DEVELOPMENT",
            "COMPUTER NETWORKS",
            "COMPILER CONSTRUCTION",
            "HUMAN COMPUTER INTERACTION"
        };

                // Fetch and filter relevant ones
                var courses = db.CourseNames
                    .Where(c => majorSubjects.Any(m =>
                        c.Course_Desc.ToLower().Contains(m.ToLower())))
                    .Select(c => new
                    {
                        c.Course_No,
                        c.Course_Desc
                    })
                    .ToList();

                // Remove duplicates by Course_Desc (case-insensitive)
                var uniqueCourses = courses
                    .GroupBy(c => c.Course_Desc.Trim().ToLower())
                    .Select(g => g.First()) // keep one entry per unique course
                    .OrderBy(c => c.Course_Desc)
                    .ToList();

                return Ok(uniqueCourses);
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }


        //[HttpPost]
        //[Route("post-internship")]
        //public IHttpActionResult PostJobInternship(JobInternshipPostDTO dto)
        //{
        //    if (!ModelState.IsValid)
        //        return BadRequest(ModelState);

        //    try
        //    {
        //        var job = new JobInternship
        //        {
        //            c_id = dto.c_id,
        //            jf_id = dto.jf_id,
        //            jobintern_title = dto.jobintern_title,
        //            job_description = dto.job_description,
        //            job_type = dto.job_type,
        //            job_location = dto.job_location,
        //            work_mode = dto.work_mode,
        //            stipend_amount = dto.stipend_amount,
        //            employment_type = dto.employment_type,
        //            estimated_duration_weeks = dto.estimated_duration_weeks,
        //            min_cgpa = dto.min_cgpa,
        //            Required_Semester = dto.Required_Semester,
        //            deadline = dto.deadline,
        //            image_url = dto.image_url,
        //            status = "inactive",
        //            approval_status = "pending",
        //            post_date = DateTime.Now
        //        };

        //        db.JobInternships.Add(job);
        //        db.SaveChanges();

        //        // 🧠 Save Skills
        //        if (dto.skills != null && dto.skills.Any())
        //        {
        //            foreach (var s in dto.skills)
        //            {
        //                var skill = new JobInternshipSkill
        //                {
        //                    jobintern_id = job.jobintern_id,
        //                    skill_name = s.skill_name,
        //                    required_count = s.required_count,
        //                    language_or_framework = s.language_or_framework
        //                };
        //                db.JobInternshipSkills.Add(skill);
        //            }
        //        }

        //        // 🎓 Save Course Requirements
        //        if (dto.courses != null && dto.courses.Any())
        //        {
        //            foreach (var c in dto.courses)
        //            {
        //                var course = new JobInternshipCourseRequirement
        //                {
        //                    JobIntern_ID = job.jobintern_id,
        //                    Course_No = c.Course_No,
        //                    Course_Desc = c.Course_Desc,
        //                    Required_Grade = c.Required_Grade
        //                };
        //                db.JobInternshipCourseRequirements.Add(course);
        //            }
        //        }

        //        db.SaveChanges();

        //        return Ok(new
        //        {
        //            message = "Internship posted successfully and pending approval",
        //            job.jobintern_id
        //        });
        //    }
        //    catch (Exception ex)
        //    {
        //        return InternalServerError(ex);
        //    }
        //}

        //[HttpPut]
        //[Route("update-internship/{id}")]
        //public IHttpActionResult UpdateJobInternship(int id, JobInternshipPostDTO dto)
        //{
        //    if (!ModelState.IsValid)
        //        return BadRequest(ModelState);

        //    try
        //    {
        //        var job = db.JobInternships.FirstOrDefault(j => j.jobintern_id == id);
        //        if (job == null)
        //            return NotFound();

        //        // Update fields
        //        job.jobintern_title = dto.jobintern_title;
        //        job.job_description = dto.job_description;
        //        job.job_type = dto.job_type;
        //        job.job_location = dto.job_location;
        //        job.work_mode = dto.work_mode;
        //        job.stipend_amount = dto.stipend_amount;
        //        job.employment_type = dto.employment_type;
        //        job.estimated_duration_weeks = dto.estimated_duration_weeks;
        //        job.min_cgpa = dto.min_cgpa;
        //        job.Required_Semester = dto.Required_Semester;
        //        job.deadline = dto.deadline;
        //        job.image_url = dto.image_url;

        //        // Remove old skills & add new
        //        var existingSkills = db.JobInternshipSkills.Where(s => s.jobintern_id == id).ToList();
        //        db.JobInternshipSkills.RemoveRange(existingSkills);

        //        if (dto.skills != null && dto.skills.Any())
        //        {
        //            foreach (var s in dto.skills)
        //            {
        //                db.JobInternshipSkills.Add(new JobInternshipSkill
        //                {
        //                    jobintern_id = job.jobintern_id,
        //                    skill_name = s.skill_name,
        //                    required_count = s.required_count,
        //                    language_or_framework = s.language_or_framework
        //                });
        //            }
        //        }

        //        // Remove old courses & add new
        //        var existingCourses = db.JobInternshipCourseRequirements.Where(c => c.JobIntern_ID == id).ToList();
        //        db.JobInternshipCourseRequirements.RemoveRange(existingCourses);

        //        if (dto.courses != null && dto.courses.Any())
        //        {
        //            foreach (var c in dto.courses)
        //            {
        //                db.JobInternshipCourseRequirements.Add(new JobInternshipCourseRequirement
        //                {
        //                    JobIntern_ID = job.jobintern_id,
        //                    Course_No = c.Course_No,
        //                    Course_Desc = c.Course_Desc,
        //                    Required_Grade = c.Required_Grade
        //                });
        //            }
        //        }

        //        db.SaveChanges();

        //        return Ok(new
        //        {
        //            message = "Internship updated successfully",
        //            job.jobintern_id
        //        });
        //    }
        //    catch (Exception ex)
        //    {
        //        return InternalServerError(ex);
        //    }
        //}

        [HttpDelete]
        [Route("delete-internship/{id:int}")]
        public IHttpActionResult DeleteInternship(int id)
        {
            try
            {
                var job = db.JobInternships.FirstOrDefault(j => j.jobintern_id == id);
                if (job == null) return NotFound();

                var status = (job.approval_status ?? "").Trim().ToLowerInvariant();

                // ✅ Only pending/rejected deletable
                if (status != "pending" && status != "rejected")
                    return BadRequest("Only pending or rejected internships can be deleted.");

                // ✅ IMPORTANT: delete dependent rows FIRST (FK fix)
                var courseReqs = db.JobInternshipCourseRequirements
                    .Where(x => x.JobIntern_ID == id)
                    .ToList();

                if (courseReqs.Any())
                    db.JobInternshipCourseRequirements.RemoveRange(courseReqs);

                // If you also have skills table, delete it too (most likely you do)
                var skillReqs = db.JobInternshipSkills
                    .Where(x => x.jobintern_id == id)
                    .ToList();

                if (skillReqs.Any())
                    db.JobInternshipSkills.RemoveRange(skillReqs);

                // If you have applicants/scheduled/hired tables, delete them too (uncomment and adjust)
                // var applicants = db.InternshipApplicants.Where(x => x.JobIntern_ID == id).ToList();
                // if (applicants.Any()) db.InternshipApplicants.RemoveRange(applicants);

                db.JobInternships.Remove(job);
                db.SaveChanges();

                return Ok(new { message = "Internship deleted successfully" });
            }
            catch (System.Exception ex)
            {
                // ✅ return readable error
                return Content(HttpStatusCode.InternalServerError, new
                {
                    message = "Delete failed",
                    detail = ex.Message
                });
            }
        }

        [HttpGet]
        [Route("get-by-id/{companyId:int?}")]
        public IHttpActionResult GetCompanyById(int? companyId)
        {
            if (companyId == null)
                return BadRequest("companyId is required.");

            try
            {
                var company = db.Companies
                    .Where(c => c.c_id == companyId)
                    .Select(c => new
                    {
                        c_id = c.c_id,
                        c_name = c.c_name,
                        c_logo = c.c_logo
                    })
                    .FirstOrDefault();

                if (company == null)
                    return NotFound();

                return Ok(company);
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }


        // ---------------------------
        // COMPANY SEE APPLICANTS
        // ---------------------------

        //[HttpGet]
        //[Route("internship/applicants/{jobintern_id}")]
        //public IHttpActionResult GetApplicantsByInternship(int jobintern_id)
        //{
        //    try
        //    {
        //        var internship = db.JobInternships.FirstOrDefault(j => j.jobintern_id == jobintern_id);
        //        if (internship == null)
        //            return NotFound();

        //        // ✅ Step 1: Set latest semester (you can later fetch this dynamically)
        //        var semesterNo = "2024FM";  // Change when new semester starts

        //        // ✅ Step 2: Join JobApplications with Student + Student_Cgpa
        //        var applicants = (from app in db.JobApplications
        //                          join stu in db.Students on app.Reg_No equals stu.Reg_No
        //                          where app.job_id == jobintern_id
        //                          let studentCgpa = (from sc in db.Student_Cgpa
        //                                             where sc.REG_NO == stu.Reg_No && sc.SEMESTER_NO == semesterNo
        //                                             select sc.CGPA).FirstOrDefault()
        //                          select new
        //                          {
        //                              stu.Reg_No,
        //                              FullName = stu.St_firstname + " " + stu.St_middlename + " " + stu.St_lastname,
        //                              stu.s_email,
        //                              stu.Sex,
        //                              stu.Degree_Received,
        //                              stu.Section,
        //                              stu.DOMICILE,
        //                              stu.s_profilepic,
        //                              stu.Year,
        //                              stu.Sess,
        //                              stu.Semester_no,
        //                              app.apply_date,

        //                              CGPA = studentCgpa == null ? "CGPA not found" : studentCgpa.ToString()
        //                          }).ToList();

        //        if (applicants.Count == 0)
        //            return Ok(new { message = "No students have applied yet." });

        //        return Ok(applicants);
        //    }
        //    catch (Exception ex)
        //    {
        //        return InternalServerError(ex);
        //    }
        //}
        //[HttpGet]
        //[Route("internship/applicants/{jobintern_id}")]
        //public IHttpActionResult GetApplicantsByInternship(int jobintern_id)
        //{
        //    try
        //    {
        //        var internship = db.JobInternships.FirstOrDefault(j => j.jobintern_id == jobintern_id);
        //        if (internship == null)
        //            return NotFound();

        //        var fixedSemester = "2024FM"; // CGPA fixed

        //        // Step 1: Get applicants only for this internship
        //        var applications = (from app in db.JobApplications
        //                            where app.job_id == jobintern_id
        //                            join stu in db.Students on app.Reg_No equals stu.Reg_No
        //                            select new
        //                            {
        //                                stu,
        //                                app.apply_date
        //                            }).ToList();

        //        var applicants = new List<object>();

        //        foreach (var item in applications)
        //        {
        //            var student = item.stu;

        //            // Fixed CGPA
        //            var cgpa = db.Student_Cgpa
        //                         .Where(sc => sc.REG_NO == student.Reg_No && sc.SEMESTER_NO == fixedSemester)
        //                         .Select(sc => sc.CGPA)
        //                         .FirstOrDefault();

        //            // Dynamic semester info via stored procedure
        //            var semInfo = db.Database.SqlQuery<StudentSemesterInfo>(
        //                "Exec GetStudentFullSemesterInfo @p0", student.Reg_No
        //            ).FirstOrDefault();

        //            applicants.Add(new
        //            {
        //                student.Reg_No,
        //                FullName = student.St_firstname + " " + student.St_middlename + " " + student.St_lastname,
        //                student.s_email,
        //                student.Sex,
        //                student.Degree_Received,
        //                student.Section,
        //                student.DOMICILE,
        //                student.s_profilepic,
        //                student.Year,
        //                student.Sess,
        //                student.Semester_no,
        //                item.apply_date,
        //                CGPA = cgpa == null ? "CGPA not found" : cgpa.ToString(),
        //                StartSemester = semInfo?.StartSemester,
        //                CurrentSemester = semInfo?.CurrentSemester,
        //                SemesterNumber = semInfo?.SemesterNumber
        //            });
        //        }

        //        // Step 2: Sort descending by semester (senior first)
        //        var sortedApplicants = applicants
        //                               .OrderByDescending(a => ((dynamic)a).SemesterNumber)
        //                               .ToList();

        //        if (sortedApplicants.Count == 0)
        //            return Ok(new { message = "No students have applied yet." });

        //        return Ok(sortedApplicants);
        //    }
        //    catch (Exception ex)
        //    {
        //        return InternalServerError(ex);
        //    }
        //}

        //// Class for stored procedure result
        //public class StudentSemesterInfo
        //{
        //    public string StartSemester { get; set; }
        //    public string CurrentSemester { get; set; }
        //    public int SemesterNumber { get; set; }
        //}
        [HttpGet]
        [Route("internship/applicants/{jobintern_id:int}")]
        public IHttpActionResult GetApplicantsByInternship(int jobintern_id)
        {
            try
            {
                var internship = db.JobInternships.FirstOrDefault(j => j.jobintern_id == jobintern_id);
                if (internship == null)
                    return NotFound();

                string fixedSemester = "2024FM"; // ✅ CGPA fixed semester

                // Step 0: Get list of Reg_No already scheduled for this internship
                var scheduledRegNos = db.Interview_Scheduling
                                        .Where(i => i.ref_id == jobintern_id && i.interview_status != "cancelled")
                                        .Select(i => i.Reg_No)
                                        .ToList();

                // Step 1: Get applications + student basic data, exclude scheduled students
                var applications = (from app in db.JobApplications
                                    join stu in db.Students on app.Reg_No equals stu.Reg_No
                                    where app.job_id == jobintern_id
                                          && !scheduledRegNos.Contains(app.Reg_No) // ✅ exclude scheduled
                                    select new
                                    {
                                        Student = stu,
                                        app.apply_date
                                    }).ToList();

                if (applications.Count == 0)
                    return Ok(new { message = "No students available (all scheduled or no applications)." });

                // Step 2: Build strongly-typed list
                var applicants = new List<ApplicantDto>();

                foreach (var item in applications)
                {
                    var student = item.Student;

                    // CGPA (fixed semester) as decimal
                    decimal cgpaValue = db.Student_Cgpa
                        .Where(sc => sc.REG_NO == student.Reg_No && sc.SEMESTER_NO == fixedSemester)
                        .Select(sc => (decimal?)sc.CGPA)
                        .FirstOrDefault() ?? 0m;

                    // Semester info from SP
                    var semInfo = db.Database.SqlQuery<StudentSemesterInfo>(
                        "Exec GetStudentFullSemesterInfo @p0", student.Reg_No
                    ).FirstOrDefault();

                    int semesterNumber = semInfo?.SemesterNumber ?? 0;

                    applicants.Add(new ApplicantDto
                    {
                        Reg_No = student.Reg_No,
                        FullName = (student.St_firstname + " " + student.St_middlename + " " + student.St_lastname).Replace("  ", " ").Trim(),
                        s_email = student.s_email,
                        Sex = student.Sex,
                        Degree_Received = student.Degree_Received,
                        Section = student.Section,
                        DOMICILE = student.DOMICILE,
                        s_profilepic = student.s_profilepic,
                        Year = student.Year,
                        Sess = student.Sess,
                        Semester_no = student.Semester_no,

                        apply_date = item.apply_date,

                        CGPAValue = cgpaValue,
                        CGPA = cgpaValue > 0 ? cgpaValue.ToString("0.00") : "CGPA not found",

                        StartSemester = semInfo?.StartSemester,
                        CurrentSemester = semInfo?.CurrentSemester,
                        SemesterNumber = semesterNumber
                    });
                }

                // Step 3: Sorting
                var sortedApplicants = applicants
                    .OrderByDescending(a => a.SemesterNumber)
                    .ThenByDescending(a => a.CGPAValue)
                    .ThenByDescending(a => a.apply_date)
                    .ToList();

                return Ok(sortedApplicants);
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }


        // ✅ DTO to return applicants
        public class ApplicantDto
        {
            public string Reg_No { get; set; }
            public string FullName { get; set; }
            public string s_email { get; set; }
            public string Sex { get; set; }
            public string Degree_Received { get; set; }
            public string Section { get; set; }
            public string DOMICILE { get; set; }
            public string s_profilepic { get; set; }
            public string Year { get; set; }
            public string Sess { get; set; }
            public string Semester_no { get; set; }
            public DateTime? apply_date { get; set; }

            public string StartSemester { get; set; }
            public string CurrentSemester { get; set; }
            public int SemesterNumber { get; set; }

            // ✅ for sorting
            public decimal CGPAValue { get; set; }

            // ✅ for UI display
            public string CGPA { get; set; }
        }

        // Class for stored procedure result
        public class StudentSemesterInfo
        {
            public string StartSemester { get; set; }
            public string CurrentSemester { get; set; }
            public int SemesterNumber { get; set; }
        }

        //// DELETE /api/internship/remove-applicant
        [HttpDelete]
        [Route("internship/remove-applicant")]
        public IHttpActionResult RemoveApplicant(int jobintern_id, string regNo)
        {
            try
            {
                // Find the application
                var application = db.JobApplications
                                    .FirstOrDefault(a => a.job_id == jobintern_id && a.Reg_No == regNo);

                if (application == null)
                    return BadRequest();

                // Remove the application
                db.JobApplications.Remove(application);
                db.SaveChanges();

                return Ok(new { message = $"Student {regNo} has been removed from this internship." });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }


        // ---------------------------
        // COMPANY SEE STUDENT CV TEMPLATE
        // ---------------------------


        [HttpGet]
        [Route("portfolio/{regNo}")]
        public IHttpActionResult GetStudentPortfolio(string regNo)
        {
            try
            {
                var student = db.Students.FirstOrDefault(s => s.Reg_No == regNo);
                if (student == null)
                    return NotFound();

                // ✅ Fixed semester to 2024FM
                string semesterNo = "2024FM";

                // ✅ Get CGPA for the given semester
                var cgpa = db.Student_Cgpa
                    .Where(c => c.REG_NO == regNo && c.SEMESTER_NO == semesterNo)
                    .Select(c => c.CGPA)
                    .FirstOrDefault();

                // ✅ Get Projects
                var projects = db.Student_Projects
                    .Where(p => p.Reg_No == regNo)
                    .Select(p => new
                    {
                        p.p_title,
                        p.p_description
                    }).ToList();

                // ✅ Get Skills
                var skills = db.Student_Skills
                    .Where(s => s.Reg_No == regNo)
                    .Select(s => new
                    {
                        s.skill_name,
                        s.skill_level
                    }).ToList();

                // ✅ Get Technologies
                var technologies = (from st in db.Student_Technologies
                                    join t in db.Technologies on st.tech_id equals t.tech_id
                                    where st.Reg_No == regNo
                                    select new
                                    {
                                        t.tech_name,
                                        st.tech_level
                                    }).ToList();

                // ✅ Prepare Final Data Object
                var result = new
                {
                    student.Reg_No,
                    FullName = student.St_firstname + " " + student.St_middlename + " " + student.St_lastname,
                    student.s_email,
                    student.Sex,
                    student.DOMICILE,
                    student.Degree_Received,
                    student.Section,
                    student.Year,
                    student.Sess,
                    student.Semester_no,
                    student.s_profilepic,
                    CGPA = cgpa == null ? "N/A" : cgpa.Value.ToString("0.00"),
                    Projects = projects,
                    Skills = skills,
                    Technologies = technologies
                };

                return Ok(result);
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }


        // ---------------------------
        // INTERVIEW SCHEDULING INDIVIDUAL
        // ---------------------------

        [HttpPost]
        [Route("schedule/interview/individual")]
        public IHttpActionResult ScheduleIndividualInterview(IndividualInterviewRequest request)
        {
            try
            {
                if (request == null)
                    return BadRequest("Invalid request data.");

                if (request.JobInternshipId <= 0 || string.IsNullOrEmpty(request.RegNo) || request.CompanyId <= 0)
                    return BadRequest("Invalid parameters.");

                if (request.Date == null || request.StartTime == null)
                    return BadRequest("Date and time are required.");

                if (string.IsNullOrEmpty(request.Venue))
                    return BadRequest("Venue is required.");

                // ✅ Check if interview already exists for this student & job
                bool alreadyScheduled = db.Interview_Scheduling.Any(i =>
                    i.ref_id == request.JobInternshipId &&
                    i.Reg_No == request.RegNo &&
                    i.c_id == request.CompanyId &&
                    i.interview_type == "job_application");

                if (alreadyScheduled)
                    return Ok("Interview for this student is already scheduled.");

                // 🧠 Calculate End Time (default 15 min after start)
                TimeSpan endTime = request.StartTime.Add(TimeSpan.FromMinutes(15));

                // 🗓️ Create interview record
                var interview = new Interview_Scheduling
                {
                    interview_type = "job_application",
                    ref_id = request.JobInternshipId,
                    Reg_No = request.RegNo,
                    c_id = request.CompanyId,
                    scheduled_by_company_id = request.CompanyId,
                    interview_status = "scheduled",
                    scheduled_date = request.Date,
                    start_time = request.StartTime,
                    end_time = endTime,
                    venue = request.Venue,
                    mode = "onsite",
                    interviewer_name = "Company HR"
                };

                db.Interview_Scheduling.Add(interview);
                db.SaveChanges();

                // 🔍 Get student user_id for notification
                var student = db.Students.FirstOrDefault(s => s.Reg_No == request.RegNo);

                if (student != null)
                {
                    // 🔔 Notification
                    db.Notifications.Add(new Notification
                    {
                        receiver_user_id = student.user_id ?? 0,
                        notification_title = "Interview Scheduled",
                        message = $"Your interview for internship has been scheduled on {request.Date:dd-MMM-yyyy} at {request.StartTime}. Venue: {request.Venue}",
                        notification_category = "interview",
                        ref_id = interview.interview_id,
                        ref_text = "Interview_Scheduling",
                        sent_datetime = DateTime.Now,
                        notification_status = "sent"
                    });

                    db.SaveChanges();
                }

                return Ok("Individual interview scheduled successfully.");
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }



        // ---------------------------
        //// INTERVIEW SCHEDULING BULK
        //// ---------------------------

        //[HttpPost]
        //[Route("schedule/interview/bulk")]
        //public IHttpActionResult ScheduleBulkInterview(BulkInterviewRequest request)
        //{
        //    try
        //    {
        //        if (request == null)
        //            return BadRequest("Invalid request data.");

        //        if (request.JobInternshipId <= 0 || request.CompanyId <= 0)
        //            return BadRequest("Invalid job or company ID.");

        //        if (request.Date == default(DateTime))
        //            return BadRequest("Interview date is required.");

        //        if (string.IsNullOrEmpty(request.Venue))
        //            return BadRequest("Venue is required.");

        //        // ✅ Fetch internship for validation
        //        var internship = db.JobInternships.FirstOrDefault(j => j.jobintern_id == request.JobInternshipId);
        //        if (internship == null)
        //            return BadRequest("Invalid internship reference.");

        //        // 🚫 Rule 1: Interview must be on or after internship deadline
        //        if (request.Date < internship.deadline)
        //        {
        //            return BadRequest($"Interviews can only be scheduled on or after the internship deadline ({internship.deadline:dd-MMM-yyyy}).");
        //        }

        //        // ✅ Default optional values
        //        int shortlistCount = request.ShortlistCount > 0 ? request.ShortlistCount : 50;
        //        int intervalMinutes = request.IntervalMinutes > 0 ? request.IntervalMinutes : 15;
        //        string semesterNo = "2024FM"; // You can make this dynamic later

        //        // 🔍 Get all applicants for this internship
        //        var applicants = (from app in db.JobApplications
        //                          join stu in db.Students on app.Reg_No equals stu.Reg_No
        //                          where app.job_id == request.JobInternshipId
        //                          select new
        //                          {
        //                              app.Reg_No,
        //                              stu.user_id
        //                          }).ToList();

        //        if (applicants.Count == 0)
        //            return Ok("No applicants found for this internship.");

        //        // ✅ Attach CGPA for sorting
        //        var applicantCgpaList = applicants
        //            .Select(a => new
        //            {
        //                a.Reg_No,
        //                a.user_id,
        //                CGPA = db.Student_Cgpa
        //                    .Where(c => c.REG_NO == a.Reg_No && c.SEMESTER_NO == semesterNo)
        //                    .Select(c => c.CGPA)
        //                    .FirstOrDefault()
        //            })
        //            .Where(a => a.CGPA > 0)
        //            .OrderByDescending(a => a.CGPA)
        //            .Take(shortlistCount)
        //            .ToList();

        //        if (applicantCgpaList.Count == 0)
        //            return Ok("No valid CGPA records found for the current semester.");

        //        // ✅ Combine Date + StartTime (fix for 00:00 issue)
        //        // Convert TimeSpan correctly if coming from ISO string
        //        TimeSpan startTimeSpan;
        //        if (TimeSpan.TryParse(request.StartTime.ToString(), out var parsed))
        //            startTimeSpan = parsed;
        //        else
        //            startTimeSpan = TimeSpan.FromHours(9); // fallback 9 AM

        //        DateTime currentStart = request.Date.Date.Add(startTimeSpan);

        //        int createdCount = 0;
        //        int skippedDuplicates = 0;

        //        foreach (var applicant in applicantCgpaList)
        //        {
        //            // 🚫 Skip already scheduled students
        //            bool alreadyScheduled = db.Interview_Scheduling.Any(i =>
        //                i.interview_type == "job_application" &&
        //                i.ref_id == request.JobInternshipId &&
        //                i.Reg_No == applicant.Reg_No &&
        //                i.c_id == request.CompanyId);

        //            if (alreadyScheduled)
        //            {
        //                skippedDuplicates++;
        //                continue;
        //            }

        //            // ✅ Calculate end time
        //            DateTime endDateTime = currentStart.AddMinutes(intervalMinutes);
        //            TimeSpan startTime = currentStart.TimeOfDay;
        //            TimeSpan endTime = endDateTime.TimeOfDay;

        //            // 🗓️ Create interview record with proper TimeSpan
        //            var interview = new Interview_Scheduling
        //            {
        //                interview_type = "job_application",
        //                ref_id = request.JobInternshipId,
        //                Reg_No = applicant.Reg_No,
        //                c_id = request.CompanyId,
        //                scheduled_by_company_id = request.CompanyId,
        //                interview_status = "scheduled",
        //                scheduled_date = currentStart.Date,
        //                start_time = startTime,    // ✅ Proper TimeSpan
        //                end_time = endTime,        // ✅ Proper TimeSpan
        //                venue = request.Venue,
        //                mode = "onsite",
        //                room_no = null,
        //                interviewer_name = "Company HR"
        //            };

        //            db.Interview_Scheduling.Add(interview);
        //            db.SaveChanges();

        //            // 🔔 Send notification
        //            db.Notifications.Add(new Notification
        //            {
        //                receiver_user_id = applicant.user_id ?? 0,
        //                notification_title = "Interview Scheduled",
        //                message = $"Your interview is scheduled on {currentStart:dd-MMM-yyyy} at {currentStart:hh:mm tt}. Venue: {request.Venue}.",
        //                notification_category = "interview",
        //                ref_id = interview.interview_id,
        //                ref_text = "Interview_Scheduling",
        //                sent_datetime = DateTime.Now,
        //                notification_status = "sent"
        //            });

        //            db.SaveChanges();
        //            createdCount++;

        //            // Move to next time slot
        //            currentStart = endDateTime;
        //        }

        //        return Ok($"✅ {createdCount} interviews scheduled successfully.\n⏩ {skippedDuplicates} skipped (already scheduled).");
        //    }
        //    catch (Exception ex)
        //    {
        //        return InternalServerError(ex);
        //    }
        //}


        [HttpPost]
        [Route("schedule/interview/bulk")]
        public IHttpActionResult ScheduleBulkInterview(BulkInterviewRequest request)
        {
            try
            {
                if (request == null) return BadRequest("Invalid request data.");
                if (request.JobInternshipId <= 0 || request.CompanyId <= 0) return BadRequest("Invalid job or company ID.");
                if (request.Date == default(DateTime)) return BadRequest("Interview date is required.");
                if (request.StartTime == default(TimeSpan)) return BadRequest("Start time is required.");
                if (string.IsNullOrWhiteSpace(request.Venue)) return BadRequest("Venue is required.");

                // ✅ Interval validation (company input)
                int intervalMinutes = request.IntervalMinutes > 0 ? request.IntervalMinutes : 15; // default 15
                if (intervalMinutes < 5) intervalMinutes = 5;
                if (intervalMinutes > 30) intervalMinutes = 30;

                int shortlistCount = request.ShortlistCount > 0 ? request.ShortlistCount : 50;

                // ✅ Validate internship
                var internship = db.JobInternships.FirstOrDefault(j => j.jobintern_id == request.JobInternshipId);
                if (internship == null) return BadRequest("Invalid internship reference.");

                // ✅ Rule: Interview on/after deadline
                if (request.Date.Date < internship.deadline.Date)
                {
                    return BadRequest($"Interviews can only be scheduled on or after the internship deadline ({internship.deadline:dd-MMM-yyyy}).");
                }

                string fixedSemester = "2024FM"; // CGPA fixed

                // ✅ Get applicants
                var applications = (from app in db.JobApplications
                                    join stu in db.Students on app.Reg_No equals stu.Reg_No
                                    where app.job_id == request.JobInternshipId
                                    select new
                                    {
                                        app.Reg_No,
                                        stu.user_id,
                                        app.apply_date
                                    }).ToList();

                if (applications.Count == 0)
                    return Ok(new { message = "No applicants found for this internship.", scheduled = new string[0], skipped = new object[0] });

                // ✅ Enrich each applicant with SemesterNumber + CGPA
                var enriched = applications.Select(a =>
                {
                    // semester number via stored procedure
                    var semInfo = db.Database.SqlQuery<StudentSemesterInfo>(
                        "Exec GetStudentFullSemesterInfo @p0", a.Reg_No
                    ).FirstOrDefault();

                    int semNum = semInfo?.SemesterNumber ?? 0;

                    // cgpa fixed
                    decimal cgpa = db.Student_Cgpa
                        .Where(c => c.REG_NO == a.Reg_No && c.SEMESTER_NO == fixedSemester)
                        .Select(c => (decimal?)c.CGPA)
                        .FirstOrDefault() ?? 0m;

                    return new
                    {
                        a.Reg_No,
                        a.user_id,
                        a.apply_date,
                        SemesterNumber = semNum,
                        CGPA = cgpa
                    };
                })
                // ✅ Priority: semester desc then cgpa desc then apply_date desc
                .OrderByDescending(x => x.SemesterNumber)  // 10 -> 5
                .ThenByDescending(x => x.CGPA)
                .ThenByDescending(x => x.apply_date)
                .Take(shortlistCount)
                .ToList();

                if (enriched.Count == 0)
                    return Ok(new { message = "No valid applicants found after priority rules.", scheduled = new string[0], skipped = new object[0] });

                // ✅ Start datetime
                DateTime currentStart = request.Date.Date.Add(request.StartTime);

                var scheduled = new List<object>();
                var skipped = new List<object>();

                foreach (var applicant in enriched)
                {
                    DateTime endDateTime = currentStart.AddMinutes(intervalMinutes);

                    // ✅ 1) Skip if already scheduled for SAME internship/company
                    bool alreadyScheduledSameJob = db.Interview_Scheduling.Any(i =>
                        i.interview_type == "job_application" &&
                        i.ref_id == request.JobInternshipId &&
                        i.Reg_No == applicant.Reg_No &&
                        i.c_id == request.CompanyId);

                    if (alreadyScheduledSameJob)
                    {
                        skipped.Add(new { applicant.Reg_No, reason = "already_scheduled_same_internship" });
                        continue;
                    }

                    // ✅ 2) Skip if overlap on SAME DAY for the student (any interview)
                    bool overlap = db.Interview_Scheduling.Any(i =>
                        i.Reg_No == applicant.Reg_No &&
                        i.scheduled_date == currentStart.Date &&
                        (i.start_time < endDateTime.TimeOfDay && i.end_time > currentStart.TimeOfDay)
                    );

                    if (overlap)
                    {
                        skipped.Add(new { applicant.Reg_No, reason = "time_overlap_same_day" });
                        continue;
                    }

                    // ✅ Create interview
                    var interview = new Interview_Scheduling
                    {
                        interview_type = "job_application",
                        ref_id = request.JobInternshipId,
                        Reg_No = applicant.Reg_No,
                        c_id = request.CompanyId,
                        scheduled_by_company_id = request.CompanyId,
                        interview_status = "scheduled",
                        scheduled_date = currentStart.Date,
                        start_time = currentStart.TimeOfDay,
                        end_time = endDateTime.TimeOfDay,
                        venue = request.Venue,
                        mode = "onsite",
                        room_no = null,
                        interviewer_name = "Company HR"
                    };

                    db.Interview_Scheduling.Add(interview);
                    db.SaveChanges();

                    // ✅ Notification
                    db.Notifications.Add(new Notification
                    {
                        receiver_user_id = applicant.user_id ?? 0,
                        notification_title = "Interview Scheduled",
                        message = $"Your interview is scheduled on {currentStart:dd-MMM-yyyy} at {currentStart:hh:mm tt}. Venue: {request.Venue}.",
                        notification_category = "interview",
                        ref_id = interview.interview_id,
                        ref_text = "Interview_Scheduling",
                        sent_datetime = DateTime.Now,
                        notification_status = "sent"
                    });
                    db.SaveChanges();

                    scheduled.Add(new
                    {
                        applicant.Reg_No,
                        scheduled_date = currentStart.Date.ToString("yyyy-MM-dd"),
                        start_time = currentStart.ToString("HH:mm"),
                        end_time = endDateTime.ToString("HH:mm"),
                        intervalMinutes
                    });

                    // ✅ move to next slot ONLY when scheduled
                    currentStart = endDateTime;
                }

                return Ok(new
                {
                    message = $"✅ {scheduled.Count} scheduled, ⏩ {skipped.Count} skipped",
                    intervalMinutes,
                    scheduled,
                    skipped
                });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }
        //// ---------------------------
        //// GET ALL SCHEDULED INTERVIEWS (With Student Details)
        //// ---------------------------

        //[HttpGet]
        //[Route("interviews/scheduled/{companyId}")]
        //public IHttpActionResult GetScheduledInterviews(int companyId)
        //{
        //    try
        //    {
        //        string semesterNo = "2024FM"; // ✅ For CGPA reference semester

        //        // 🔍 Fetch all scheduled interviews for the company
        //        var interviews = (from i in db.Interview_Scheduling
        //                          join s in db.Students on i.Reg_No equals s.Reg_No
        //                          where i.c_id == companyId && i.interview_status == "completed"
        //                          orderby i.scheduled_date, i.start_time
        //                          select new
        //                          {
        //                              // 🎯 Interview info
        //                              i.interview_id,
        //                              i.interview_type,
        //                              i.ref_id,
        //                              i.scheduled_date,
        //                              i.start_time,
        //                              i.end_time,
        //                              i.mode,
        //                              i.venue,
        //                              i.room_no,
        //                              i.interviewer_name,
        //                              i.interview_status,

        //                              // 🎓 Student Basic Info
        //                              s.Reg_No,
        //                              StudentName = s.St_firstname + " " + (s.St_middlename ?? "") + " " + s.St_lastname,
        //                              s.s_email,
        //                              s.DOMICILE,
        //                              s.Sex,
        //                              s.Sess,
        //                              s.Section,
        //                              s.Degree_Received,
        //                              s.Year,
        //                              s.s_profilepic
        //                          }).ToList();

        //        // 🧠 For each interview, attach CGPA, Skills, and Technologies
        //        var detailedList = interviews.Select(i =>
        //        {
        //            // ✅ Get latest CGPA for this student (fixed semester)
        //            var cgpa = db.Student_Cgpa
        //                .Where(c => c.REG_NO == i.Reg_No && c.SEMESTER_NO == semesterNo)
        //                .Select(c => c.CGPA)
        //                .FirstOrDefault();

        //            // ✅ Get Skills
        //            var skills = db.Student_Skills
        //                .Where(s => s.Reg_No == i.Reg_No)
        //                .Select(s => new
        //                {
        //                    s.skill_name,
        //                    s.skill_level
        //                }).ToList();

        //            // ✅ Get Technologies
        //            var technologies = (from st in db.Student_Technologies
        //                                join t in db.Technologies on st.tech_id equals t.tech_id
        //                                where st.Reg_No == i.Reg_No
        //                                select new
        //                                {
        //                                    t.tech_name,
        //                                    st.tech_level
        //                                }).ToList();

        //            return new
        //            {
        //                // 🎯 Interview Info
        //                i.interview_id,
        //                i.interview_type,
        //                i.ref_id,
        //                i.scheduled_date,
        //                i.start_time,
        //                i.end_time,
        //                i.mode,
        //                i.venue,
        //                i.room_no,
        //                i.interviewer_name,
        //                i.interview_status,

        //                // 👤 Student Info
        //                i.Reg_No,
        //                i.StudentName,
        //                i.s_email,
        //                i.DOMICILE,
        //                i.Sex,
        //                i.Sess,
        //                i.Section,
        //                i.Degree_Received,
        //                i.Year,
        //                i.s_profilepic,

        //                // 📊 Academic + Skills
        //                CGPA = cgpa == null ? "N/A" : cgpa.Value.ToString("0.00"),
        //                Skills = skills,
        //                Technologies = technologies
        //            };
        //        }).ToList();

        //        return Ok(detailedList);
        //    }
        //    catch (Exception ex)
        //    {
        //        return InternalServerError(ex);
        //    }
        //}

        // ---------------------------
        // GET ALL SCHEDULED INTERVIEWS (With Student Details) Including Interview Status
        // ---------------------------

        //[HttpGet]
        //[Route("interviews/scheduled/{companyId}")]
        //public IHttpActionResult GetScheduledInterviews(int companyId)
        //{
        //    try
        //    {
        //        string semesterNo = "2024FM"; // For CGPA reference semester

        //        // 🔍 Fetch ALL scheduled interviews for the company (whether 1 student or multiple)
        //        var interviews = (from i in db.Interview_Scheduling
        //                          join s in db.Students on i.Reg_No equals s.Reg_No
        //                          where i.c_id == companyId &&
        //                                (i.interview_status == "scheduled" || i.interview_status == "completed")
        //                          orderby i.scheduled_date, i.start_time
        //                          select new
        //                          {
        //                              // 🎯 Interview info
        //                              i.interview_id,
        //                              i.interview_type,
        //                              i.ref_id,
        //                              i.scheduled_date,
        //                              i.start_time,
        //                              i.end_time,
        //                              i.mode,
        //                              i.venue,
        //                              i.room_no,
        //                              i.interviewer_name,
        //                              i.interview_status,

        //                              // 🎓 Student Basic Info
        //                              s.Reg_No,
        //                              StudentName = s.St_firstname + " " + (s.St_middlename ?? "") + " " + s.St_lastname,
        //                              s.s_email,
        //                              s.DOMICILE,
        //                              s.Sex,
        //                              s.Sess,
        //                              s.Section,
        //                              s.Degree_Received,
        //                              s.Year,
        //                              s.s_profilepic
        //                          }).ToList();

        //        // 🧠 Attach CGPA, Skills, and Technologies to each interview record
        //        var detailedList = interviews.Select(i =>
        //        {
        //            // ✅ Get the student's latest CGPA for this semester
        //            var cgpa = db.Student_Cgpa
        //                .Where(c => c.REG_NO == i.Reg_No && c.SEMESTER_NO == semesterNo)
        //                .Select(c => c.CGPA)
        //                .FirstOrDefault();

        //            // ✅ Get Skills associated with the student
        //            var skills = db.Student_Skills
        //                .Where(s => s.Reg_No == i.Reg_No)
        //                .Select(s => new
        //                {
        //                    s.skill_name,
        //                    s.skill_level
        //                }).ToList();

        //            // ✅ Get Technologies associated with the student
        //            var technologies = (from st in db.Student_Technologies
        //                                join t in db.Technologies on st.tech_id equals t.tech_id
        //                                where st.Reg_No == i.Reg_No
        //                                select new
        //                                {
        //                                    t.tech_name,
        //                                    st.tech_level
        //                                }).ToList();

        //            return new
        //            {
        //                // 🎯 Interview Info
        //                i.interview_id,
        //                i.interview_type,
        //                i.ref_id,
        //                i.scheduled_date,
        //                i.start_time,
        //                i.end_time,
        //                i.mode,
        //                i.venue,
        //                i.room_no,
        //                i.interviewer_name,
        //                i.interview_status,

        //                // 👤 Student Info
        //                i.Reg_No,
        //                i.StudentName,
        //                i.s_email,
        //                i.DOMICILE,
        //                i.Sex,
        //                i.Sess,
        //                i.Section,
        //                i.Degree_Received,
        //                i.Year,
        //                i.s_profilepic,

        //                // 📊 Academic + Skills
        //                CGPA = cgpa == null ? "N/A" : cgpa.Value.ToString("0.00"),
        //                Skills = skills,
        //                Technologies = technologies
        //            };
        //        }).ToList();

        //        // Return the list of detailed scheduled interviews
        //        return Ok(detailedList);
        //    }
        //    catch (Exception ex)
        //    {
        //        return InternalServerError(ex);
        //    }
        //}

        [HttpGet]
        [Route("interviews/scheduled/{companyId}")]
        public IHttpActionResult GetScheduledInterviews(int companyId)
        {
            try
            {
                string semesterNo = "2024FM"; // For CGPA reference semester

                // 🔍 Fetch ONLY pending interviews for the company
                var interviews = (from i in db.Interview_Scheduling
                                  join s in db.Students on i.Reg_No equals s.Reg_No
                                  where i.c_id == companyId &&
                                        i.interview_status == "scheduled" // ✅ Only pending
                                  orderby i.scheduled_date, i.start_time
                                  select new
                                  {
                                      // 🎯 Interview info
                                      i.interview_id,
                                      i.interview_type,
                                      i.ref_id,
                                      i.scheduled_date,
                                      i.start_time,
                                      i.end_time,
                                      i.mode,
                                      i.venue,
                                      i.room_no,
                                      i.interviewer_name,
                                      i.interview_status,

                                      // 👤 Student Basic Info
                                      s.Reg_No,
                                      StudentName = s.St_firstname + " " + (s.St_middlename ?? "") + " " + s.St_lastname,
                                      s.s_email,
                                      s.DOMICILE,
                                      s.Sex,
                                      s.Sess,
                                      s.Section,
                                      s.Degree_Received,
                                      s.Year,
                                      s.s_profilepic
                                  }).ToList();

                // 🧠 Attach CGPA, Skills, and Technologies
                var detailedList = interviews.Select(i =>
                {
                    var cgpa = db.Student_Cgpa
                        .Where(c => c.REG_NO == i.Reg_No && c.SEMESTER_NO == semesterNo)
                        .Select(c => c.CGPA)
                        .FirstOrDefault();

                    var skills = db.Student_Skills
                        .Where(s => s.Reg_No == i.Reg_No)
                        .Select(s => new
                        {
                            s.skill_name,
                            s.skill_level
                        }).ToList();

                    var technologies = (from st in db.Student_Technologies
                                        join t in db.Technologies on st.tech_id equals t.tech_id
                                        where st.Reg_No == i.Reg_No
                                        select new
                                        {
                                            t.tech_name,
                                            st.tech_level
                                        }).ToList();

                    return new
                    {
                        // 🎯 Interview Info
                        i.interview_id,
                        i.interview_type,
                        i.ref_id,
                        i.scheduled_date,
                        i.start_time,
                        i.end_time,
                        i.mode,
                        i.venue,
                        i.room_no,
                        i.interviewer_name,
                        i.interview_status,

                        // 👤 Student Info
                        i.Reg_No,
                        i.StudentName,
                        i.s_email,
                        i.DOMICILE,
                        i.Sex,
                        i.Sess,
                        i.Section,
                        i.Degree_Received,
                        i.Year,
                        i.s_profilepic,

                        // 📊 Academic + Skills
                        CGPA = cgpa == null ? "N/A" : cgpa.Value.ToString("0.00"),
                        Skills = skills,
                        Technologies = technologies
                    };
                }).ToList();

                return Ok(detailedList);
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }


        // ---------------------------
        // REMOVE INTERVIEW
        // ---------------------------


        [HttpDelete]
        [Route("interview/delete/{interviewId}")]
        public IHttpActionResult DeleteInterview(int interviewId)
        {
            try
            {
                var interview = db.Interview_Scheduling.Find(interviewId);
                if (interview == null)
                    return NotFound();

                db.Interview_Scheduling.Remove(interview);
                db.SaveChanges();

                return Ok("Interview deleted successfully.");
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        // ---------------------------
        // SUBMIT FEEDBACK of Scheduled interview
        // ---------------------------
        [HttpPost]
        [Route("interview/feedback")]
        public IHttpActionResult SubmitInterviewFeedback(HireFeedbackDTO model)
        {
            try
            {
                if (model == null || model.InterviewId <= 0)
                    return BadRequest("Invalid feedback data.");

                var interview = db.Interview_Scheduling.FirstOrDefault(i => i.interview_id == model.InterviewId);
                if (interview == null)
                    return NotFound();

                // ✅ Mark interview as completed
                interview.interview_status = "completed";
                interview.remarks = model.Feedback ?? "";

                // ✅ Handle Job Application (job or internship)
                var jobApp = db.JobApplications.FirstOrDefault(a => a.job_id == interview.ref_id && a.Reg_No == interview.Reg_No);
                if (jobApp != null)
                {
                    if (model.IsHired)
                    {
                        jobApp.status = "selected";
                        jobApp.joining_status = "pending";
                        jobApp.joining_date = model.JoiningDate ?? null; // company-provided date
                        jobApp.company_remarks = model.Feedback ?? "";
                    }
                    else
                    {
                        jobApp.status = "rejected";
                        jobApp.joining_status = "not_joined";
                        jobApp.company_remarks = model.Feedback ?? "";
                    }
                    db.SaveChanges();
                }

                db.SaveChanges();

                // ✅ Send Notification to Student
                var studentUser = db.Users.FirstOrDefault(u => u.login_id == interview.Reg_No);
                if (studentUser != null)
                {
                    string message;

                    if (model.IsHired)
                    {
                        string joiningMsg = model.JoiningDate.HasValue
                            ? $"Your joining date is {model.JoiningDate.Value.ToString("dd MMM yyyy")}."
                            : "You will receive joining date details soon.";

                        message = $"🎉 Congratulations! You have been hired for internship/job (Ref ID: {interview.ref_id}). {joiningMsg}";
                    }
                    else
                    {
                        message = $"Thank you for appearing in the interview. Unfortunately, you were not selected this time.";
                    }

                    var notification = new Notification
                    {
                        receiver_user_id = studentUser.user_id,
                        notification_title = "Interview Result",
                        message = message,
                        notification_category = "interview",
                        ref_id = interview.interview_id,
                        ref_text = "interview_id",
                        notification_status = "sent",
                        sent_datetime = DateTime.Now
                    };

                    db.Notifications.Add(notification);
                    db.SaveChanges();
                }

                return Ok(new
                {
                    success = true,
                    message = model.IsHired
                        ? "Student marked as Hired. Joining date set successfully."
                        : "Student marked as Not Hired."
                });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }
     
        [HttpGet]
        [Route("hiredstudents/{companyId}")]
        public IHttpActionResult GetHiredOrSelectedStudents(int companyId)
        {
            try
            {
                // ✅ Query 1: Get all selected or hired students with job details
                var hiredData = (from ja in db.JobApplications
                                 join ji in db.JobInternships on ja.job_id equals ji.jobintern_id
                                 join s in db.Students on ja.Reg_No equals s.Reg_No
                                 where ji.c_id == companyId &&
                                       (ja.status.ToLower() == "selected")
                                 orderby ji.jobintern_title, s.Reg_No
                                 select new
                                 {
                                     ja.app_id,
                                     ja.status,
                                     ja.joining_date,
                                     ja.joining_status,
                                     ja.completion_status,
                                     ja.expected_end_date,
                                     ja.company_remarks,
                                     ja.student_feedback,
                                     ji.jobintern_id,
                                     ji.jobintern_title,
                                     ji.job_type,
                                     ji.job_location,
                                     ji.work_mode,
                                     ji.employment_type,
                                     ji.deadline,
                                     s.Reg_No,
                                     FullName = s.St_firstname + " " +
                                                (s.St_middlename ?? "") + " " +
                                                s.St_lastname,
                                     s.s_email,
                                     s.s_profilepic
                                 }).ToList();

                // ✅ Query 2: Grouping by JobInternship to separate each job posting
                var groupedData = (from d in hiredData
                                   group d by new
                                   {
                                       d.jobintern_id,
                                       d.jobintern_title,
                                       d.job_type
                                   } into g
                                   select new
                                   {
                                       JobID = g.Key.jobintern_id,
                                       JobTitle = g.Key.jobintern_title,
                                       JobType = g.Key.job_type,
                                       Students = g.ToList()
                                   }).ToList();

                // ✅ If no data found
                if (groupedData.Count == 0)
                {
                    return Ok(new
                    {
                        success = true,
                        message = "No hired or selected students found.",
                        data = new List<object>()
                    });
                }

                // ✅ Success response
                return Ok(new
                {
                    success = true,
                    message = "Hired or selected students retrieved successfully.",
                    data = groupedData
                });
            }
            catch (Exception ex)
            {
                return BadRequest("Error: " + ex.Message);
            }
        }


        [HttpPost]
        [Route("markjoined")]
        public IHttpActionResult MarkStudentAsJoined([FromBody] JoinUpdateRequest request)
        {
            try
            {
                var app = db.JobApplications.FirstOrDefault(j => j.app_id == request.AppId);
                if (app == null) return NotFound();

                // Mark as joined
                app.joining_status = "joined";
                app.joining_date = DateTime.Now;

                // Update completion status to 'ongoing'
                app.completion_status = "ongoing";

                db.SaveChanges();

                return Ok(new { success = true, message = "Student marked as joined and internship started." });
            }
            catch (Exception ex)
            {
                return BadRequest("Error: " + ex.Message);
            }
        }


        // ---------------------------
        // UPDATE INTERVIEW DETAILS
        // ---------------------------


        [HttpPut]
        [Route("interview/update")]
        public IHttpActionResult UpdateInterview(Interview_Scheduling updated)
        {
            try
            {
                var interview = db.Interview_Scheduling.FirstOrDefault(i => i.interview_id == updated.interview_id);
                if (interview == null)
                    return NotFound();

                interview.scheduled_date = updated.scheduled_date;
                interview.start_time = updated.start_time;
                interview.end_time = updated.end_time;
                interview.mode = updated.mode;
                interview.venue = updated.venue;
                interview.room_no = updated.room_no;
                interview.interviewer_name = updated.interviewer_name;

                db.SaveChanges();

                return Ok("Interview updated successfully.");
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        //[HttpPost]
        //[Route("internship/completion")]
        //public IHttpActionResult MarkInternshipCompletion([FromBody] CompletionRequest req)
        //{
        //    try
        //    {
        //        if (req == null || req.AppId <= 0)
        //            return BadRequest("Invalid data");

        //        var app = db.JobApplications
        //                    .Include(j => j.JobInternship) // Ensure related internship is loaded
        //                    .FirstOrDefault(x => x.app_id == req.AppId);

        //        if (app == null)
        //            return NotFound();

        //        // Allowed statuses
        //        var allowed = new[] { "completed", "not_completed" };
        //        if (!allowed.Contains(req.CompletionStatus.ToLower()))
        //            return BadRequest("Invalid completion status");

        //        // Only validate if marking as "Completed"
        //        if (req.CompletionStatus.ToLower() == "completed")
        //        {
        //            if (app.joining_date == null)
        //                return Ok(new { success = false, message = "Joining date not found." });

        //            DateTime joinDate = app.joining_date.Value;
        //            int durationWeeks = app.JobInternship?.estimated_duration_weeks ?? 0;
        //            DateTime expectedEndDate = joinDate.AddDays(durationWeeks * 7);

        //            // Attendance check: only if internship duration completed
        //            if (DateTime.Now < expectedEndDate)
        //                return Ok(new
        //                {
        //                    success = false,
        //                    message = "Internship duration is not completed yet."
        //                });

        //            // Fetch attendance for this application
        //            var attendanceRecords = db.Internship_Attendance_Grade
        //                                      .Where(a => a.app_id == req.AppId)
        //                                      .ToList();

        //            if (attendanceRecords.Count == 0)
        //            {
        //                return Ok(new
        //                {
        //                    success = false,
        //                    message = "No attendance found. Internship cannot be marked complete."
        //                });
        //            }

        //            int totalDays = attendanceRecords.Count;
        //            int presentDays = attendanceRecords.Count(a => a.attendance_status.ToLower() == "present");
        //            int attendancePercentage = (presentDays * 100) / totalDays;

        //            if (attendancePercentage < 70)
        //            {
        //                return Ok(new
        //                {
        //                    success = false,
        //                    message = "Attendance less than 70%. Internship cannot be marked completed.",
        //                    attendance_percentage = attendancePercentage
        //                });
        //            }
        //        }

        //        // Save completion status
        //        app.completion_status = req.CompletionStatus.ToLower();
        //        if (req.CompletionStatus.ToLower() == "completed")
        //            app.actual_end_date = DateTime.Now;

        //        if (!string.IsNullOrEmpty(req.CompanyRemarks))
        //            app.company_remarks = req.CompanyRemarks;

        //        db.SaveChanges();

        //        return Ok(new
        //        {
        //            success = true,
        //            message = "Internship status updated successfully"
        //        });
        //    }
        //    catch (Exception ex)
        //    {
        //        return InternalServerError(ex);
        //    }
        //}
        // old last night change  
        //[HttpPost]
        //[Route("internship/completion")]
        //public IHttpActionResult MarkInternshipCompletion([FromBody] CompletionRequest req)
        //{
        //    try
        //    {
        //        if (req == null || req.AppId <= 0)
        //            return BadRequest("Invalid request");

        //        var app = db.JobApplications
        //                    .Include("JobInternship")
        //                    .FirstOrDefault(x => x.app_id == req.AppId);

        //        if (app == null)
        //            return NotFound();

        //        // Always update remarks
        //        if (!string.IsNullOrWhiteSpace(req.CompanyRemarks))
        //            app.company_remarks = req.CompanyRemarks;

        //        var newStatus = req.CompletionStatus?.ToLower();
        //        var allowed = new[] { "completed", "not_completed" };

        //        if (!string.IsNullOrEmpty(newStatus) && !allowed.Contains(newStatus))
        //            return BadRequest("Invalid completion status");

        //        // Lock once final
        //        if (app.completion_status == "completed" || app.completion_status == "not_completed")
        //        {
        //            db.SaveChanges();
        //            return Ok(new { success = true, message = "Remarks updated. Status is locked." });
        //        }

        //        if (newStatus == "completed")
        //        {
        //            // 1️⃣ Joining date check
        //            if (app.joining_date == null)
        //                return Ok(new { success = false, message = "Joining date missing." });

        //            int durationWeeks = app.JobInternship?.estimated_duration_weeks ?? 0;
        //            if (durationWeeks <= 0)
        //                return Ok(new { success = false, message = "Internship duration not defined." });

        //            DateTime expectedEndDate = app.joining_date.Value.AddDays(durationWeeks * 7);

        //            // 2️⃣ Duration check
        //            if (DateTime.Now.Date < expectedEndDate.Date)
        //                return Ok(new
        //                {
        //                    success = false,
        //                    message = "Internship duration not completed yet.",
        //                    expected_end_date = expectedEndDate
        //                });

        //            // 3️⃣ Attendance calculation
        //            var attendance = db.Internship_Attendance_Grade
        //                               .Where(a => a.app_id == req.AppId)
        //                               .ToList();

        //            int totalExpectedDays =
        //                (expectedEndDate.Date - app.joining_date.Value.Date).Days + 1;

        //            int presentDays =
        //                attendance.Count(a => a.attendance_status.ToLower() == "present");

        //            if (totalExpectedDays <= 0)
        //                return Ok(new { success = false, message = "Invalid attendance duration." });

        //            int percentage = (presentDays * 100) / totalExpectedDays;

        //            if (percentage < 70)
        //            {
        //                return Ok(new
        //                {
        //                    success = false,
        //                    message = "Attendance below 70%. Internship cannot be completed.",
        //                    attendance_percentage = percentage
        //                });
        //            }

        //            // ✅ All checks passed
        //            app.completion_status = "completed";
        //            app.actual_end_date = DateTime.Now;
        //        }
        //        else if (newStatus == "not_completed")
        //        {
        //            app.completion_status = "not_completed";
        //        }

        //        db.SaveChanges();

        //        return Ok(new
        //        {
        //            success = true,
        //            message = "Internship status updated successfully."
        //        });
        //    }
        //    catch (Exception ex)
        //    {
        //        return InternalServerError(ex);
        //    }
        //}


        [HttpPost]
        [Route("internship/completion")]
        public IHttpActionResult MarkInternshipCompletion([FromBody] CompletionRequest req)
        {
            try
            {
                if (req == null || req.AppId <= 0)
                    return BadRequest("Invalid request");

                var app = db.JobApplications
                            .Include("JobInternship")
                            .FirstOrDefault(x => x.app_id == req.AppId);

                if (app == null)
                    return NotFound();

                // Optional: always update company remarks
                if (!string.IsNullOrWhiteSpace(req.CompanyRemarks))
                    app.company_remarks = req.CompanyRemarks;

                var newStatus = req.CompletionStatus?.Trim().ToLower();
                var allowed = new[] { "completed", "not_completed" };

                if (string.IsNullOrWhiteSpace(newStatus) || !allowed.Contains(newStatus))
                    return BadRequest("Invalid completion status");

                // Grade + Remarks required (feedback time)
                if (string.IsNullOrWhiteSpace(req.InternshipGrade))
                    return BadRequest("Internship grade is required.");

                if (string.IsNullOrWhiteSpace(req.Remarks))
                    return BadRequest("Remarks are required.");

                // Joining date + duration must exist
                if (app.joining_date == null)
                    return Ok(new { success = false, message = "Joining date missing." });

                int durationWeeks = app.JobInternship?.estimated_duration_weeks ?? 0;
                if (durationWeeks <= 0)
                    return Ok(new { success = false, message = "Internship duration not defined." });

                DateTime expectedEndDate = app.joining_date.Value.AddDays(durationWeeks * 7);

                // Duration gate ONLY
                if (DateTime.Now.Date < expectedEndDate.Date)
                {
                    return Ok(new
                    {
                        success = false,
                        message = "Internship duration not completed yet.",
                        expected_end_date = expectedEndDate
                    });
                }

                // Lock once final (but allow grade/remarks set only if not already set)
                if (app.completion_status == "completed" || app.completion_status == "not_completed")
                {
                    db.SaveChanges();
                    return Ok(new { success = true, message = "Remarks updated. Status is locked." });
                }

                // ✅ Save completion + feedback in JobApplication (NO new table)
                app.completion_status = newStatus;
                app.actual_end_date = DateTime.Now;

                app.internship_grade = req.InternshipGrade.Trim();
                app.internship_remarks = req.Remarks.Trim();

                db.SaveChanges();

                return Ok(new
                {
                    success = true,
                    message = "Internship completion submitted with grade & remarks.",
                    expected_end_date = expectedEndDate
                });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }


        [HttpGet]
        [Route("internship/{jobId}/joinedstudents")]
        public IHttpActionResult GetJoinedStudents(int jobId)
        {
            try
            {
                var students = db.JobApplications
                    .Where(j => j.job_id == jobId)
                    .Select(j => new
                    {
                        app_id = j.app_id,
                        St_firstname = j.Student.St_firstname,
                        St_lastname = j.Student.St_lastname,
                        s_email = j.Student.s_email,
                        joining_status = j.joining_status,
                        completion_status = j.completion_status,
                        jobintern_title = j.JobInternship.jobintern_title,
                        joining_date = j.joining_date,
                        estimated_duration_weeks = j.JobInternship.estimated_duration_weeks,
                        // Only joined and not completed students can mark attendance
                        canMarkAttendance = j.joining_status == "joined" && j.completion_status != "completed"
                    })
                    .ToList();

                return Ok(new { Students = students });
            }
            catch (Exception ex)
            {
                return BadRequest("Error: " + ex.Message);
            }
        }

        public class MasterTagDto
        {
            public string name { get; set; }
            public string type { get; set; } // "skill" | "tech" | "both"
            public int? skill_id { get; set; }
            public int? tech_id { get; set; }
        }

        public class AddMasterTagRequest
        {
            public int c_id { get; set; }          // company id (optional)
            public string name { get; set; }       // "React"
            public string type { get; set; }       // "skill" or "tech"
        }
        [HttpGet]
        [Route("master/skills-tech")]
        public IHttpActionResult GetMasterSkillsAndTech()
        {
            try
            {
                var skills = db.Skills
                    .Select(s => new { name = s.skill_name, skill_id = (int?)s.skill_id, tech_id = (int?)null, type = "skill" });

                var techs = db.Technologies
                    .Select(t => new { name = t.tech_name, skill_id = (int?)null, tech_id = (int?)t.tech_id, type = "tech" });

                var combined = skills.Union(techs).ToList();

                // ✅ DEDUPE by name: if exists in both -> type="both"
                var result = combined
                    .GroupBy(x => x.name.ToLower())
                    .Select(g => new MasterTagDto
                    {
                        name = g.FirstOrDefault().name,
                        skill_id = g.Max(x => x.skill_id),
                        tech_id = g.Max(x => x.tech_id),
                        type = (g.Any(x => x.type == "skill") && g.Any(x => x.type == "tech"))
                                ? "both"
                                : g.First().type
                    })
                    .OrderBy(x => x.name)
                    .ToList();

                return Ok(result);
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }
        [HttpPost]
        [Route("master/skills-tech/add")]
        public IHttpActionResult AddMasterSkillOrTech([FromBody] AddMasterTagRequest request)
        {
            if (request == null || string.IsNullOrWhiteSpace(request.name))
                return BadRequest("Name is required.");

            var clean = request.name.Trim();
            var type = (request.type ?? "").Trim().ToLower();

            try
            {
                Skill skill = null;
                Technology tech = null;

                // ✅ SKILL FLOW
                if (type == "skill")
                {
                    // 1) Upsert in Skills
                    skill = db.Skills.FirstOrDefault(s => s.skill_name.ToLower() == clean.ToLower());
                    if (skill == null)
                    {
                        skill = new Skill { skill_name = clean };
                        db.Skills.Add(skill);
                        db.SaveChanges();
                    }

                    // 2) Ensure it also exists in Technologies so company dropdown always has it
                    tech = db.Technologies.FirstOrDefault(t => t.tech_name.ToLower() == clean.ToLower());
                    if (tech == null)
                    {
                        tech = new Technology { tech_name = clean };
                        db.Technologies.Add(tech);
                        db.SaveChanges();
                    }
                }
                else
                {
                    // ✅ TECH FLOW (default)
                    tech = db.Technologies.FirstOrDefault(t => t.tech_name.ToLower() == clean.ToLower());
                    if (tech == null)
                    {
                        tech = new Technology { tech_name = clean };
                        db.Technologies.Add(tech);
                        db.SaveChanges();
                    }

                    // OPTIONAL: if you want tech to also become skill master, enable this block
                    // skill = db.Skills.FirstOrDefault(s => s.skill_name.ToLower() == clean.ToLower());
                    // if (skill == null)
                    // {
                    //     skill = new Skill { skill_name = clean };
                    //     db.Skills.Add(skill);
                    //     db.SaveChanges();
                    // }
                }

                // ✅ Map tech to company
                if (request.c_id > 0 && tech != null)
                {
                    var alreadyMapped = db.Company_Technologies
                        .Any(ct => ct.c_id == request.c_id && ct.tech_id == tech.tech_id);

                    if (!alreadyMapped)
                    {
                        db.Company_Technologies.Add(new Company_Technologies
                        {
                            c_id = request.c_id,
                            tech_id = tech.tech_id,
                            experience_years = 0
                        });
                        db.SaveChanges();
                    }
                }

                // ✅ Determine final response type
                var finalType =
                    (skill != null && tech != null) ? "both" :
                    (skill != null) ? "skill" : "tech";

                return Ok(new
                {
                    success = true,
                    name = clean,
                    type = finalType,
                    skill_id = (int?)skill?.skill_id,
                    tech_id = (int?)tech?.tech_id
                });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }


    }
}
