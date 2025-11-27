using Microsoft.Data.SqlClient;
using tar1.BL.Models;

namespace tar1.DAL
{
    public class UsersDAL : DBservice
    {
        public int RegisterUser(User u)
        {
            SqlConnection con = null;

            try
            {
                con = Connect();

                var param = new Dictionary<string, object>()
                {
                    { "@UserName", u.UserName },
                    { "@Email", u.Email },
                    { "@Password", u.Password }
                };

                SqlCommand cmd = CreateCommandWithStoredProcedure("RegisterUser", con, param);

                // הפעלה
                SqlDataReader reader = cmd.ExecuteReader();

                if (reader.Read())
                {
                    return Convert.ToInt32(reader["NewUserId"]);
                }

                return -1;
            }
            catch
            {
                throw;
            }
            finally
            {
                if (con != null)
                    con.Close();
            }
        }



        public User LoginUser(string email, string password)
        {
            SqlConnection con = null;

            try
            {
                con = Connect();

                var param = new Dictionary<string, object>()
                {
                    { "@Email", email },
                    { "@Password", password }
                };

                SqlCommand cmd = CreateCommandWithStoredProcedure("LoginUser", con, param);

                SqlDataReader reader = cmd.ExecuteReader();

                if (reader.Read())
                {
                    return new User()
                    {
                        Id = Convert.ToInt32(reader["Id"]),
                        UserName = reader["UserName"].ToString(),
                        Email = reader["Email"].ToString()
                    };
                }

                return null;
            }
            catch
            {
                throw;
            }
            finally
            {
                if (con != null)
                    con.Close();
            }
        }
    }
}
