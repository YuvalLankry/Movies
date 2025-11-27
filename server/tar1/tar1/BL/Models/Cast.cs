using System;
using System.Collections.Generic;
using System.Linq;

namespace tar1.BL.Models
{
    public class Cast
    {
        public int Id { get; set; }

        public string Name { get; set; }

        public string Role { get; set; }

        public DateTime DateOfBirth { get; set; }

        
        public string Country { get; set; }

       
        public static List<Cast> CastsList = new List<Cast>();

        public bool Insert()
        {
            bool exists = CastsList.Any(c => c.Id == Id);

            if (exists)
                return false;

            CastsList.Add(this);
            return true;
        }

        public static List<Cast> Read()
        {
            return CastsList;
        }

    }
}
