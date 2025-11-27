using Microsoft.AspNetCore.Mvc;
using tar1.BL;
using tar1.BL.Models;

namespace tar1.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class UsersController : ControllerBase
    {
        private UsersBL bl = new UsersBL();

        [HttpPost("register")]
        public IActionResult Register([FromBody] User user)
        {
            try
            {
                int newId = bl.RegisterUser(user);
                return Ok(new { UserId = newId });
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }

        [HttpPost("login")]
        public IActionResult Login([FromBody] User user)
        {
            try
            {
                var logged = bl.LoginUser(user.Email, user.Password);

                if (logged == null)
                    return Unauthorized("Incorrect email or password");

                return Ok(logged);
            }
            catch (Exception ex)
            {
                return BadRequest(ex.Message);
            }
        }
    }
}
