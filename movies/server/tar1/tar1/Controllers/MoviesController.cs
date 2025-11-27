using Microsoft.AspNetCore.Mvc;
using tar1.BL;
using tar1.BL.Models;

namespace tar1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class MoviesController : ControllerBase
    {
        private MoviesBL bl = new MoviesBL();

        [HttpGet]
        public IActionResult Get()
        {
            try
            {
                return Ok(bl.GetAllMovies());
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPost]
        public IActionResult Post([FromBody] Movie movie)
        {
            try
            {
                bool inserted = bl.InsertMovie(movie);
                return inserted ? Ok("Movie inserted") : BadRequest("Insert failed");
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }
    }
}
