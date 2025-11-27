using tar1.BL.Models;
using tar1.DAL;

namespace tar1.BL
{
    public class CastBL
    {
        public List<Cast> GetAllCast()
        {
            CastDAL dal = new CastDAL();
            return dal.GetAllCast();
        }
    }
}
