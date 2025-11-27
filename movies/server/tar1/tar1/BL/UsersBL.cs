using tar1.BL.Models;
using tar1.DAL;

namespace tar1.BL
{
    public class UsersBL
    {
        private UsersDAL dal = new UsersDAL();

        public int RegisterUser(User u)
        {
            return dal.RegisterUser(u);
        }

        public User LoginUser(string email, string password)
        {
            return dal.LoginUser(email, password);
        }
    }
}
