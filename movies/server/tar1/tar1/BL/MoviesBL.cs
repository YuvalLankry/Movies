using tar1.BL.Models;
using tar1.DAL;
using System.Collections.Generic;

namespace tar1.BL
{
    public class MoviesBL
    {
        private MoviesDAL dal = new MoviesDAL();

        public List<Movie> GetAllMovies()
        {
            return dal.GetAllMovies();
        }

        public bool InsertMovie(Movie m)
        {
            return dal.InsertMovie(m);
        }
    }
}
