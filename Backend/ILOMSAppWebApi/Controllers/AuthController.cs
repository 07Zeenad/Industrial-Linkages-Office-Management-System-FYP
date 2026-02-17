//using ILOMSAppWebApi.Models;
//using ILOMSAppWebApi.Models.DTOs;
//using MailKit.Net.Smtp;
//using MailKit.Security;
//using MimeKit;
//using SendGrid;
//using SendGrid.Helpers.Mail;
//using System;
//using System.Configuration;
//using System.IO;
//using System.Linq;
//using System.Net.Http;
//using System.Net.Mail;
//using System.Threading.Tasks;
//using System.Web;
//using System.Web.Http;


//namespace ILOMSAppWebApi.Controllers
//{
//    [RoutePrefix("api/auth")]
//    public class AuthController : ApiController
//    {
//        public ILOMSDBEntities db = new ILOMSDBEntities();

//        // --------------------- Company Signup ---------------------
//        [HttpPost]
//        [Route("companysignup")]
//        public IHttpActionResult CompanySignup()
//        {
//            try
//            {
//                var httpRequest = HttpContext.Current.Request;

//                string email = httpRequest.Form["Email"];
//                string password = httpRequest.Form["Password"];
//                string name = httpRequest.Form["Name"];
//                string focalPerson = httpRequest.Form["FocalPerson"];
//                string address = httpRequest.Form["Address"];

//                if (string.IsNullOrEmpty(email) || string.IsNullOrEmpty(password) || string.IsNullOrEmpty(name))
//                    return BadRequest("Email, Password, and Company Name are required.");

//                if (db.Users.Any(u => u.login_id == email))
//                    return BadRequest("Email already exists.");

//                // Handle optional logo upload
//                string logoPath = null;
//                if (httpRequest.Files.Count > 0)
//                {
//                    var file = httpRequest.Files[0];
//                    string fileName = Guid.NewGuid() + "_" + file.FileName;
//                    string folderPath = HttpContext.Current.Server.MapPath("~/Uploads/CompanyLogos/");
//                    if (!Directory.Exists(folderPath))
//                        Directory.CreateDirectory(folderPath);

//                    string fullPath = Path.Combine(folderPath, fileName);
//                    file.SaveAs(fullPath);
//                    logoPath = "/Uploads/CompanyLogos/" + fileName;
//                }

//                // Create User
//                var user = new User
//                {
//                    login_id = email,
//                    login_password = password,
//                    role = 1 // Company
//                };
//                db.Users.Add(user);
//                db.SaveChanges();

//                // Create Company
//                var company = new Company
//                {
//                    user_id = user.user_id,
//                    c_name = name,
//                    c_email = email,
//                    c_password = password,
//                    c_focalperson = focalPerson,
//                    c_address = address,
//                    c_logo = logoPath
//                };
//                db.Companies.Add(company);
//                db.SaveChanges();

//                return Ok("Company signup successful.");
//            }
//            catch (Exception ex)
//            {
//                return InternalServerError(ex);
//            }
//        }

//        // ------------------ SEND OTP EMAIL ------------------
//        private async Task SendOtpEmailAsync(string toEmail, string otp)
//        {
//            var smtpUser = ConfigurationManager.AppSettings["GMAIL_USER"];
//            var smtpAppPassword = ConfigurationManager.AppSettings["GMAIL_APP_PW"];

//            if (string.IsNullOrWhiteSpace(smtpUser) || string.IsNullOrWhiteSpace(smtpAppPassword))
//                throw new InvalidOperationException("SMTP credentials not configured.");

//            var message = new MimeMessage();
//            message.From.Add(new MailboxAddress("ILOMS App", smtpUser));
//            message.To.Add(MailboxAddress.Parse(toEmail));
//            message.Subject = "Your OTP Code";
//            message.Body = new TextPart("html")
//            {
//                Text = $"<strong>Your OTP is: {otp}</strong><br/>It expires in 5 minutes."
//            };

//            using (var smtp = new MailKit.Net.Smtp.SmtpClient())
//            {
//                await smtp.ConnectAsync("smtp.gmail.com", 587, SecureSocketOptions.StartTls);
//                await smtp.AuthenticateAsync(smtpUser, smtpAppPassword);
//                await smtp.SendAsync(message);
//                await smtp.DisconnectAsync(true);
//            }
//        }

//        // ------------------ LOGIN API ------------------
//        [HttpPost]
//        [Route("login")]
//        public async Task<IHttpActionResult> Login([FromBody] LoginRequest request)
//        {
//            if (request == null)
//                return BadRequest("Invalid request.");

//            // ----------------- OTP LOGIN -----------------
//            if (!string.IsNullOrEmpty(request.OTP))
//            {
//                var otpEntry = db.User_OTPs.FirstOrDefault(o =>
//                    o.otp_code == request.OTP &&
//                    o.expires_at > DateTime.Now &&
//                    (o.is_used == null || o.is_used == false)
//                );

//                if (otpEntry == null)
//                    return BadRequest("Invalid or expired OTP");

//                otpEntry.is_used = true;
//                db.SaveChanges();

//                var otpUser = db.Users.FirstOrDefault(u => u.user_id == otpEntry.user_id);
//                if (otpUser == null)
//                    return BadRequest("User not found for OTP.");

//                otpUser.is_otp_verified = true;
//                db.SaveChanges();

//                switch (otpUser.role)
//                {
//                    case 0: // Student
//                        var student = db.Students.FirstOrDefault(s => s.user_id == otpUser.user_id);
//                        return Ok(new
//                        {
//                            message = "Login successful",
//                            role = otpUser.role,
//                            user_id = otpUser.user_id,
//                            Reg_No = student?.Reg_No,
//                            Name = $"{student?.St_firstname} {student?.St_lastname}",
//                            Email = student?.s_email,
//                            ProfilePic = student?.s_profilepic
//                        });

//                    case 1: // Company
//                        var company = db.Companies.FirstOrDefault(c => c.user_id == otpUser.user_id);
//                        return Ok(new
//                        {
//                            message = "Login successful",
//                            role = otpUser.role,
//                            user_id = otpUser.user_id,
//                            c_id = company?.c_id,
//                            c_name = company?.c_name,
//                            c_email = company?.c_email,
//                            c_logo = company?.c_logo
//                        });

//                    default:
//                        return BadRequest("OTP not required for this role.");
//                }
//            }

//            // ----------------- CREDENTIAL LOGIN -----------------
//            if (string.IsNullOrEmpty(request.LoginId) || string.IsNullOrEmpty(request.LoginPassword))
//                return BadRequest("LoginId and Password are required.");

//            User user = null;

//            // Check Student login by Reg_No
//            var stu = db.Students.FirstOrDefault(s =>
//                s.Reg_No == request.LoginId && s.s_password == request.LoginPassword);

//            if (stu != null)
//                user = db.Users.FirstOrDefault(u => u.user_id == stu.user_id);
//            else
//                user = db.Users.FirstOrDefault(u =>
//                    u.login_id == request.LoginId && u.login_password == request.LoginPassword);

//            if (user == null)
//                return BadRequest("Invalid credentials.");

//            // ---------- DIRECT LOGIN for AD & ADMIN ----------
//            if (user.role == 2)
//            {
//                var adUser = db.AssistantDirectors.FirstOrDefault(a => a.user_id == user.user_id);
//                return Ok(new
//                {
//                    message = "Login successful",
//                    role = user.role,
//                    user_id = user.user_id,
//                    ad_id = adUser?.ad_id,
//                    Name = adUser?.name,
//                    Email = adUser?.email
//                });
//            }

//            if (user.role == 3)
//            {
//                var adminUser = db.Admins.FirstOrDefault(a => a.user_id == user.user_id);
//                return Ok(new
//                {
//                    message = "Login successful",
//                    role = user.role,
//                    user_id = user.user_id,
//                    admin_id = adminUser?.admin_id,
//                    Name = adminUser?.name,
//                    Email = adminUser?.email
//                });
//            }

//            // ---------- If OTP Already Verified (Students/Companies) ----------
//            if (user.is_otp_verified == true)
//            {
//                switch (user.role)
//                {
//                    case 0:
//                        if (stu == null)
//                            stu = db.Students.FirstOrDefault(s => s.user_id == user.user_id);

//                        return Ok(new
//                        {
//                            message = "Login successful",
//                            role = user.role,
//                            user_id = user.user_id,
//                            Reg_No = stu?.Reg_No,
//                            Name = $"{stu?.St_firstname} {stu?.St_lastname}",
//                            Email = stu?.s_email,
//                            ProfilePic = stu?.s_profilepic
//                        });

//                    case 1:
//                        var comp = db.Companies.FirstOrDefault(c => c.user_id == user.user_id);
//                        return Ok(new
//                        {
//                            message = "Login successful",
//                            role = user.role,
//                            user_id = user.user_id,
//                            c_id = comp?.c_id,
//                            c_name = comp?.c_name,
//                            c_email = comp?.c_email,
//                            c_logo = comp?.c_logo
//                        });
//                }
//            }

//            // ---------- SEND OTP for Students & Companies ----------
//            if (user.role == 0 || user.role == 1)
//            {
//                string otpCode = new Random().Next(100000, 999999).ToString();

//                db.User_OTPs.Add(new User_OTPs
//                {
//                    user_id = user.user_id,
//                    otp_code = otpCode,
//                    created_at = DateTime.Now,
//                    expires_at = DateTime.Now.AddMinutes(5)
//                });
//                db.SaveChanges();

//                string emailToSend = null;
//                switch (user.role)
//                {
//                    case 0:
//                        if (stu == null)
//                            stu = db.Students.FirstOrDefault(s => s.user_id == user.user_id);
//                        emailToSend = stu?.s_email;
//                        break;
//                    case 1:
//                        var compObj = db.Companies.FirstOrDefault(c => c.user_id == user.user_id);
//                        emailToSend = compObj?.c_email;
//                        break;
//                }

//                if (string.IsNullOrEmpty(emailToSend) || !emailToSend.Contains("@"))
//                    return BadRequest("Email address is missing or invalid.");

//                await SendOtpEmailAsync(emailToSend, otpCode);

//                return Ok(new
//                {
//                    message = "OTP sent to your email",
//                    role = user.role,
//                    Email = emailToSend
//                });
//            }

//            // If none matched
//            return BadRequest("Unknown role or invalid login flow.");
//        }

//    }
//}


using ILOMSAppWebApi.Models;
using ILOMSAppWebApi.Models.DTOs;
using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;
using System;
using System.Configuration;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using System.Web;
using System.Web.Http;

namespace ILOMSAppWebApi.Controllers
{
    [RoutePrefix("api/auth")]
    public class AuthController : ApiController
    {
        public ILOMSDBEntities db = new ILOMSDBEntities();

        // ===================== DTOs (AD Approve) =====================
        public class ApproveCompanyRequest
        {
            public int ad_user_id { get; set; } // AD user_id
        }

        // ===================== Helpers =====================
        private object PendingApprovalResponse(int role, int userId)
        {
            return new
            {
                message = "Your account is pending approval. MOU is not signed yet.",
                status = "PendingApproval",
                role = role,
                user_id = userId,
                isApproved = false,
                mouSigned = false
            };
        }

        // --------------------- Company Signup ---------------------
        [HttpPost]
        [Route("companysignup")]
        public IHttpActionResult CompanySignup()
        {
            try
            {
                var httpRequest = HttpContext.Current.Request;

                string email = httpRequest.Form["Email"];
                string password = httpRequest.Form["Password"];
                string name = httpRequest.Form["Name"];
                string focalPerson = httpRequest.Form["FocalPerson"];
                string address = httpRequest.Form["Address"];

                if (string.IsNullOrEmpty(email) || string.IsNullOrEmpty(password) || string.IsNullOrEmpty(name))
                    return BadRequest("Email, Password, and Company Name are required.");

                if (db.Users.Any(u => u.login_id == email))
                    return BadRequest("Email already exists.");

                // Handle optional logo upload
                string logoPath = null;
                if (httpRequest.Files.Count > 0)
                {
                    var file = httpRequest.Files[0];
                    string fileName = Guid.NewGuid() + "_" + file.FileName;
                    string folderPath = HttpContext.Current.Server.MapPath("~/Uploads/CompanyLogos/");
                    if (!Directory.Exists(folderPath))
                        Directory.CreateDirectory(folderPath);

                    string fullPath = Path.Combine(folderPath, fileName);
                    file.SaveAs(fullPath);
                    logoPath = "/Uploads/CompanyLogos/" + fileName;
                }

                // Create User
                var user = new User
                {
                    login_id = email,
                    login_password = password,
                    role = 1 // Company
                };
                db.Users.Add(user);
                db.SaveChanges();

                // Create Company (✅ NEW: approval fields)
                var company = new Company
                {
                    user_id = user.user_id,
                    c_name = name,
                    c_email = email,
                    c_password = password,
                    c_focalperson = focalPerson,
                    c_address = address,
                    c_logo = logoPath,

                    // ✅ approval gate (Approved = MOU signed)
                    is_approved = false,
                    approved_at = null,
                    approved_by_user_id = null
                };
                db.Companies.Add(company);
                db.SaveChanges();

                return Ok(new
                {
                    message = "Company signup successful. Waiting for approval.",
                    status = "PendingApproval",
                    user_id = user.user_id,
                    c_id = company.c_id,
                    isApproved = false,
                    mouSigned = false
                });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        // ------------------ SEND OTP EMAIL ------------------
        private async Task SendOtpEmailAsync(string toEmail, string otp)
        {
            var smtpUser = ConfigurationManager.AppSettings["GMAIL_USER"];
            var smtpAppPassword = ConfigurationManager.AppSettings["GMAIL_APP_PW"];

            if (string.IsNullOrWhiteSpace(smtpUser) || string.IsNullOrWhiteSpace(smtpAppPassword))
                throw new InvalidOperationException("SMTP credentials not configured.");

            var message = new MimeMessage();
            message.From.Add(new MailboxAddress("ILOMS App", smtpUser));
            message.To.Add(MailboxAddress.Parse(toEmail));
            message.Subject = "Your OTP Code";
            message.Body = new TextPart("html")
            {
                Text = $"<strong>Your OTP is: {otp}</strong><br/>It expires in 5 minutes."
            };

            using (var smtp = new MailKit.Net.Smtp.SmtpClient())
            {
                await smtp.ConnectAsync("smtp.gmail.com", 587, SecureSocketOptions.StartTls);
                await smtp.AuthenticateAsync(smtpUser, smtpAppPassword);
                await smtp.SendAsync(message);
                await smtp.DisconnectAsync(true);
            }
        }

        // ===================== AD APIs (INSIDE SAME CONTROLLER) =====================

        // ✅ Pending companies list for AD
        [HttpGet]
        [Route("ad/companies/pending")]
        public IHttpActionResult GetPendingCompanies()
        {
            try
            {
                var list = db.Companies
                    .Where(c => c.is_approved == false)
                    .Select(c => new
                    {
                        c.c_id,
                        c.c_name,
                        c.c_email,
                        c.c_address,
                        c.c_focalperson,
                        c.c_logo,
                        c.user_id
                    })
                    .ToList();

                return Ok(new { success = true, data = list });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        // ✅ Approve company (Approved = MOU signed)
        [HttpPost]
        [Route("ad/companies/{companyId:int}/approve")]
        public IHttpActionResult ApproveCompany(int companyId, [FromBody] ApproveCompanyRequest req)
        {
            try
            {
                var company = db.Companies.FirstOrDefault(c => c.c_id == companyId);
                if (company == null)
                    return NotFound();

                company.is_approved = true;
                company.mou_expirydate = DateTime.MaxValue;// ✅ MOU SIGNED
                company.approved_at = DateTime.Now;
                company.approved_by_user_id = req != null ? (int?)req.ad_user_id : null;

                db.SaveChanges();

                return Ok(new
                {
                    success = true,
                    message = "Company approved. MOU considered signed.",
                    c_id = company.c_id,
                    isApproved = true,
                    mouSigned = true
                });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

        // ------------------ LOGIN API ------------------
        [HttpPost]
        [Route("login")]
        public async Task<IHttpActionResult> Login([FromBody] LoginRequest request)
        {
            if (request == null)
                return BadRequest("Invalid request.");

            // ----------------- OTP LOGIN -----------------
            if (!string.IsNullOrEmpty(request.OTP))
            {
                var otpEntry = db.User_OTPs.FirstOrDefault(o =>
                    o.otp_code == request.OTP &&
                    o.expires_at > DateTime.Now &&
                    (o.is_used == null || o.is_used == false)
                );

                if (otpEntry == null)
                    return BadRequest("Invalid or expired OTP");

                otpEntry.is_used = true;
                db.SaveChanges();

                var otpUser = db.Users.FirstOrDefault(u => u.user_id == otpEntry.user_id);
                if (otpUser == null)
                    return BadRequest("User not found for OTP.");

                otpUser.is_otp_verified = true;
                db.SaveChanges();

                switch (otpUser.role)
                {
                    case 0: // Student
                        var student = db.Students.FirstOrDefault(s => s.user_id == otpUser.user_id);
                        return Ok(new
                        {
                            message = "Login successful",
                            status = "Success",
                            role = otpUser.role,
                            user_id = otpUser.user_id,
                            Reg_No = student?.Reg_No,
                            Name = $"{student?.St_firstname} {student?.St_lastname}",
                            Email = student?.s_email,
                            ProfilePic = student?.s_profilepic
                        });

                    case 1: // Company
                        var company = db.Companies.FirstOrDefault(c => c.user_id == otpUser.user_id);
                        if (company == null)
                            return BadRequest("Company not found.");

                        // ✅ BLOCK if not approved
                        if (company.is_approved == false)
                            return Ok(PendingApprovalResponse(otpUser.role, otpUser.user_id));

                        return Ok(new
                        {
                            message = "Login successful",
                            status = "Success",
                            role = otpUser.role,
                            user_id = otpUser.user_id,
                            c_id = company.c_id,
                            c_name = company.c_name,
                            c_email = company.c_email,
                            c_logo = company.c_logo,
                            isApproved = true,
                            mouSigned = true
                        });

                    default:
                        return BadRequest("OTP not required for this role.");
                }
            }

            // ----------------- CREDENTIAL LOGIN -----------------
            if (string.IsNullOrEmpty(request.LoginId) || string.IsNullOrEmpty(request.LoginPassword))
                return BadRequest("LoginId and Password are required.");

            User user = null;

            // Check Student login by Reg_No
            var stu = db.Students.FirstOrDefault(s =>
                s.Reg_No == request.LoginId && s.s_password == request.LoginPassword);

            if (stu != null)
                user = db.Users.FirstOrDefault(u => u.user_id == stu.user_id);
            else
                user = db.Users.FirstOrDefault(u =>
                    u.login_id == request.LoginId && u.login_password == request.LoginPassword);

            if (user == null)
                return BadRequest("Invalid credentials.");

            // ---------- DIRECT LOGIN for AD & ADMIN ----------
            if (user.role == 2)
            {
                var adUser = db.AssistantDirectors.FirstOrDefault(a => a.user_id == user.user_id);
                return Ok(new
                {
                    message = "Login successful",
                    status = "Success",
                    role = user.role,
                    user_id = user.user_id,
                    ad_id = adUser?.ad_id,
                    Name = adUser?.name,
                    Email = adUser?.email
                });
            }

            if (user.role == 3)
            {
                var adminUser = db.Admins.FirstOrDefault(a => a.user_id == user.user_id);
                return Ok(new
                {
                    message = "Login successful",
                    status = "Success",
                    role = user.role,
                    user_id = user.user_id,
                    admin_id = adminUser?.admin_id,
                    Name = adminUser?.name,
                    Email = adminUser?.email
                });
            }

            // ---------- Company approval gate BEFORE anything else ----------
            // ✅ If company is not approved, DO NOT send OTP, DO NOT login.
            if (user.role == 1)
            {
                var compGate = db.Companies.FirstOrDefault(c => c.user_id == user.user_id);
                if (compGate == null)
                    return BadRequest("Company not found.");

                if (compGate.is_approved == false)
                    return Ok(PendingApprovalResponse(user.role, user.user_id));
            }

            // ---------- If OTP Already Verified (Students/Companies) ----------
            if (user.is_otp_verified == true)
            {
                switch (user.role)
                {
                    case 0:
                        if (stu == null)
                            stu = db.Students.FirstOrDefault(s => s.user_id == user.user_id);

                        return Ok(new
                        {
                            message = "Login successful",
                            status = "Success",
                            role = user.role,
                            user_id = user.user_id,
                            Reg_No = stu?.Reg_No,
                            Name = $"{stu?.St_firstname} {stu?.St_lastname}",
                            Email = stu?.s_email,
                            ProfilePic = stu?.s_profilepic
                        });

                    case 1:
                        var comp = db.Companies.FirstOrDefault(c => c.user_id == user.user_id);
                        if (comp == null)
                            return BadRequest("Company not found.");

                        // ✅ BLOCK if not approved (double safety)
                        if (comp.is_approved == false)
                            return Ok(PendingApprovalResponse(user.role, user.user_id));

                        return Ok(new
                        {
                            message = "Login successful",
                            status = "Success",
                            role = user.role,
                            user_id = user.user_id,
                            c_id = comp.c_id,
                            c_name = comp.c_name,
                            c_email = comp.c_email,
                            c_logo = comp.c_logo,
                            isApproved = true,
                            mouSigned = true
                        });
                }
            }

            // ---------- SEND OTP for Students & Companies ----------
            if (user.role == 0 || user.role == 1)
            {
                // ✅ company already passed approval gate above

                string otpCode = new Random().Next(100000, 999999).ToString();

                db.User_OTPs.Add(new User_OTPs
                {
                    user_id = user.user_id,
                    otp_code = otpCode,
                    created_at = DateTime.Now,
                    expires_at = DateTime.Now.AddMinutes(5)
                });
                db.SaveChanges();

                string emailToSend = null;
                switch (user.role)
                {
                    case 0:
                        if (stu == null)
                            stu = db.Students.FirstOrDefault(s => s.user_id == user.user_id);
                        emailToSend = stu?.s_email;
                        break;

                    case 1:
                        var compObj = db.Companies.FirstOrDefault(c => c.user_id == user.user_id);
                        emailToSend = compObj?.c_email;
                        break;
                }

                if (string.IsNullOrEmpty(emailToSend) || !emailToSend.Contains("@"))
                    return BadRequest("Email address is missing or invalid.");

                await SendOtpEmailAsync(emailToSend, otpCode);

                return Ok(new
                {
                    message = "OTP sent to your email",
                    status = "OtpSent",
                    role = user.role,
                    Email = emailToSend
                });
            }

            // If none matched
            return BadRequest("Unknown role or invalid login flow.");
        }

        [HttpGet]
        [Route("ad/companies/approved")]
        public IHttpActionResult GetApprovedCompanies()
        {
            try
            {
                var list = db.Companies
                    .Where(c => c.is_approved == true)
                    .Select(c => new
                    {
                        c.c_id,
                        c.c_name,
                        c.c_email,
                        c.c_address,
                        c.c_focalperson,
                        c.c_logo,
                        c.user_id
                    })
                    .ToList();

                return Ok(new { success = true, data = list });
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

    }
}
