using Microsoft.AspNetCore.Mvc;
using tar1.BL.Models;

namespace tar1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class MoviesController : ControllerBase
    {
        [HttpGet]
        public IActionResult Get()
        {

            List<Movie> allMovies = Movie.Read();

            return Ok(allMovies);
        }

        [HttpPost]
        public IActionResult Post([FromBody] Movie movie)
        {

            bool inserted = movie.Insert();

            if (inserted)
                return Created("api/Movies", movie);
            else
                return Conflict("A movie with this Id already exists.");
        }

        [HttpGet("rating/{minRating}")]
        public IActionResult GetByRating(double minRating)
        {
            var result = Movie.ReadByRating(minRating);
            return Ok(result);
        }

        [HttpGet("duration")]
        public IActionResult GetByDuration([FromQuery] int max)
        {
            var result = Movie.ReadByDuration(max);
            return Ok(result);
        }


    }
}
