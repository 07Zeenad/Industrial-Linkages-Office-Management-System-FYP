using ILOMSAppWebApi.Models;
using System;
using System.IO;
using System.Linq;
using System.Net;
using System.Net.Http;
using System.Web;
using System.Web.Http;

namespace ILOMSAppWebApi.Controllers
{
    [RoutePrefix("api/admin")]
    public class AdminController : ApiController
    {
        private readonly ILOMSDBEntities db = new ILOMSDBEntities();

        // ✅ Existing: Get all admins
        [Route("get")]
        [HttpGet]
        public IHttpActionResult GetAllAdmins()
        {
            try
            {
                var admins = db.Admins.Select(a => new
                {
                    a.user_id,
                    a.name,
                    a.email
                }).ToList();

                return Ok(admins);
            }
            catch (Exception ex)
            {
                return InternalServerError(ex);
            }
        }

    }
}


