using System.Collections.Generic;

namespace ILOMSAppWebApi.Models.DTOs
{
    public class StudentPortfolioUpdateDTO
    {
        public string RegNo { get; set; }
        public List<SkillDTO> Skills { get; set; } = new List<SkillDTO>();
        public List<ProjectDTO> Projects { get; set; } = new List<ProjectDTO>();
        public List<TechnologyDTO> Technologies { get; set; } = new List<TechnologyDTO>();

    }

    public class SkillDTO
    {
        public int? Id { get; set; }
        public string SkillName { get; set; }
        public string SkillLevel { get; set; }
    }

    public class ProjectDTO
    {
        public int? Id { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }
    }

    public class TechnologyDTO
    {
        public int? Id { get; set; }
        public string TechName { get; set; }
        public string ExperienceLevel { get; set; }
    }
}
