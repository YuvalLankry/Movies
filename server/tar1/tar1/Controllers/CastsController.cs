using Microsoft.AspNetCore.Mvc;
using tar1.BL.Models;

namespace tar1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class CastsController : ControllerBase
    {
        [HttpGet]
        public IActionResult Get()
        {
            List<Cast> allCasts = Cast.Read();

            return Ok(allCasts);
        }

        [HttpPost]
        public IActionResult Post([FromBody] Cast newCast)
        {
            bool inserted = newCast.Insert();

            if (inserted)
                return Created("api/Casts", newCast);

            return Conflict("A cast member with this Id already exists.");
        }
    }
}
