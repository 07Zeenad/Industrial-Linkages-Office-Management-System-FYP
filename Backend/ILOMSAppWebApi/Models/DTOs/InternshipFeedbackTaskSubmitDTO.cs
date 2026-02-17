namespace ILOMSAppWebApi.Models.DTOs
{
    public class InternshipFeedbackTaskSubmitDTO
    {
        public int AppId { get; set; }
        public string StudentRegNo { get; set; }

        // Likert responses (must be one of the 5)
        public string Q1Response { get; set; }
        public string Q2Response { get; set; }
        public string Q3Response { get; set; }

        public string OverallComment { get; set; }
    }

    public class CompanyRatingResultDTO
    {
        public int CompanyId { get; set; }
        public string CompanyName { get; set; }
        public string CompanyLogo { get; set; }

        public double StarRating { get; set; }     // 1.0 to 5.0
        public int TotalReviews { get; set; }      // count of feedback rows
    }
}
