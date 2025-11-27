using Microsoft.Data.SqlClient;
using tar1.BL.Models;

namespace tar1.DAL
{
    public class CastDAL : DBservice
    {
        public List<Cast> GetAllCast()
        {
            SqlConnection con = null;

            try
            {
                con = Connect();

                SqlCommand cmd = CreateCommandWithStoredProcedure("sp_GetAllCast", con, null);

                SqlDataReader reader = cmd.ExecuteReader();

                List<Cast> list = new List<Cast>();

                while (reader.Read())
                {
                    list.Add(new Cast()
                    {
                        Id = Convert.ToInt32(reader["Id"]),
                        Name = reader["Name"].ToString(),
                        Role = reader["Role"].ToString(),
                        DateOfBirth = Convert.ToDateTime(reader["DateOfBirth"]),
                        Country = reader["Country"].ToString(),
                        PhotoUrl = reader["PhotoUrl"].ToString()
                    });
                }

                return list;
            }
            finally
            {
                if (con != null)
                    con.Close();
            }
        }
    }
}
