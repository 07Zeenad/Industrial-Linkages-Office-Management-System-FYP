using System;
using System.Collections.Generic;

public class JobInternshipPostDTO
{
    public int c_id { get; set; }  // Company ID
    public string jobintern_title { get; set; }
    public string job_description { get; set; }
    public string job_type { get; set; } = "internship"; // fixed
    public string job_location { get; set; }
    public int? estimated_duration_weeks { get; set; }
    public decimal? min_cgpa { get; set; }
    public int? Required_Semester { get; set; }
    public DateTime deadline { get; set; }

    public List<JobInternshipSkillDTO> skills { get; set; } = new List<JobInternshipSkillDTO>();
    public List<CourseRequirementDTO> courses { get; set; } = new List<CourseRequirementDTO>();
}

public class JobInternshipSkillDTO
{
    public string skill_name { get; set; }
    public int required_count { get; set; }
    public string language_or_framework { get; set; }
}

public class CourseRequirementDTO
{
    public string Course_No { get; set; }
    public string Course_Desc { get; set; }
    public string Required_Grade { get; set; }
}


//public class JobInternshipPostDTO
//{
//    public int c_id { get; set; }
//    public int? jf_id { get; set; }
//    public string jobintern_title { get; set; }
//    public string job_description { get; set; }
//    public string job_type { get; set; } // internship/job
//    public string job_location { get; set; }
//    public string work_mode { get; set; }
//    public decimal? stipend_amount { get; set; }
//    public string employment_type { get; set; }
//    public int? estimated_duration_weeks { get; set; }
//    public decimal? min_cgpa { get; set; }
//    public int? Required_Semester { get; set; }
//    public DateTime deadline { get; set; }
//    public string image_url { get; set; }

//    public List<JobInternshipSkillDTO> skills { get; set; } = new List<JobInternshipSkillDTO>();
//    public List<CourseRequirementDTO> courses { get; set; } = new List<CourseRequirementDTO>();
//}

//public class JobInternshipSkillDTO
//{
//    public string skill_name { get; set; }
//    public int required_count { get; set; }
//    public string language_or_framework { get; set; }
//}

//public class CourseRequirementDTO
//{
//    public string Course_No { get; set; }
//    public string Course_Desc { get; set; }
//    public string Required_Grade { get; set; }
//}
