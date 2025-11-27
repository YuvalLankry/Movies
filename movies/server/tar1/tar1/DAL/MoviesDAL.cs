using Microsoft.Data.SqlClient;
using tar1.BL.Models;

namespace tar1.DAL
{
    public class MoviesDAL : DBservice
    {
        public List<Movie> GetAllMovies()
        {
            SqlConnection con = null;

            try
            {
                con = Connect();

                SqlCommand cmd = CreateCommandWithStoredProcedure("sp_GetAllMovies", con, null);

                SqlDataReader reader = cmd.ExecuteReader();

                List<Movie> list = new List<Movie>();

                while (reader.Read())
                {
                    list.Add(new Movie()
                    {
                        Id = (int)reader["Id"],
                        Title = reader["Title"].ToString(),
                        Rating = Convert.ToDouble(reader["Rating"]),
                        Income = Convert.ToDouble(reader["Income"]),
                        ReleaseYear = (int)reader["ReleaseYear"],
                        Duration = (int)reader["Duration"],
                        Language = reader["Language"].ToString(),
                        Description = reader["Description"].ToString(),
                        Genre = reader["Genre"].ToString(),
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


        public bool InsertMovie(Movie m)
        {
            SqlConnection con = null;

            try
            {
                con = Connect();

                var param = new Dictionary<string, object>()
                {
                    { "@Title", m.Title },
                    { "@Rating", m.Rating },
                    { "@Income", m.Income },
                    { "@ReleaseYear", m.ReleaseYear },
                    { "@Duration", m.Duration },
                    { "@Language", m.Language },
                    { "@Description", m.Description },
                    { "@Genre", m.Genre },
                    { "@PhotoUrl", m.PhotoUrl }
                };

                SqlCommand cmd = CreateCommandWithStoredProcedure("sp_InsertMovie", con, param);

                int affected = cmd.ExecuteNonQuery();

                return affected > 0;
            }
            finally
            {
                if (con != null)
                    con.Close();
            }
        }
    }
}
