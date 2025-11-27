using Microsoft.AspNetCore.Mvc;
using tar1.BL;

namespace tar1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CastController : ControllerBase
    {
        private CastBL bl = new CastBL();

        [HttpGet]
        public IActionResult Get()
        {
            try
            {
                return Ok(bl.GetAllCast());
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }
    }
}
