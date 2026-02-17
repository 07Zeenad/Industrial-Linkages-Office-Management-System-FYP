CREATE TABLE InternshipFeedback
(
    feedback_id INT IDENTITY(1,1) PRIMARY KEY,      -- Unique feedback ID
    app_id INT NOT NULL,                             -- Job Application ID (Links student with internship)
    jobintern_id INT NOT NULL,                       -- Internship ID (Links to JobInternship table)
    student_reg_no NVARCHAR(50) NOT NULL,            -- Student's registration number
    question_1_answer NVARCHAR(50),                  -- 'Yes', 'No' or other responses (Answer to question 1)
    question_1_comment NVARCHAR(1000) NULL,          -- Optional Comment for question 1 (free text)
    question_2_answer NVARCHAR(50),                  -- 'Yes', 'No' or other responses (Answer to question 2)
    question_2_comment NVARCHAR(1000) NULL,          -- Optional Comment for question 2 (free text)
    question_3_answer NVARCHAR(50),                  -- 'Yes', 'No' or other responses (Answer to question 3)
    question_3_comment NVARCHAR(1000) NULL,          -- Optional Comment for question 3 (free text)
    overall_feedback NVARCHAR(2000),                 -- General feedback from the student (long text)
    feedback_status NVARCHAR(50) DEFAULT 'pending',  -- Feedback status: 'pending', 'submitted', 'viewed'
    feedback_date DATETIME DEFAULT GETDATE(),        -- Date when feedback was submitted
    FOREIGN KEY (app_id) REFERENCES JobApplications(app_id),  -- Links to JobApplication table
    FOREIGN KEY (jobintern_id) REFERENCES JobInternships(jobintern_id) -- Links to JobInternship table
);


ALTER TABLE InternshipFeedback
ADD score INT;

UPDATE InternshipFeedback
SET score = 
    (CASE WHEN question_1_answer = 'Yes' THEN 1 ELSE 0 END) +
    (CASE WHEN question_2_answer = 'Yes' THEN 1 ELSE 0 END) +
    (CASE WHEN question_3_answer = 'Yes' THEN 1 ELSE 0 END);

select * from InternshipFeedback


--------------------------------

ALTER TABLE JobApplications
DROP CONSTRAINT [CK__JobApplic__compl__3EDC53F0]

ALTER TABLE JobApplications
ADD CONSTRAINT CK_JobApplications_CompletionStatus
CHECK (completion_status IN ('not_started', 'ongoing', 'completed', 'not_completed'));

ALTER TABLE JobApplications
ADD certificate_issued BIT NOT NULL DEFAULT 0,
    certificate_issue_date DATETIME NULL;



-----------------------------------------------------------------------------------------------


CREATE TABLE InternshipFeedbackTask
(
    feedback_id INT IDENTITY(1,1) PRIMARY KEY,

    app_id INT NOT NULL,
    jobintern_id INT NOT NULL,
    student_reg_no NVARCHAR(50) NOT NULL,

    -- Likert responses (text)
    q1_response NVARCHAR(30) NOT NULL,
    q2_response NVARCHAR(30) NOT NULL,
    q3_response NVARCHAR(30) NOT NULL,

    -- Derived numeric scores (1–5)
    q1_score INT NOT NULL,
    q2_score INT NOT NULL,
    q3_score INT NOT NULL,

    overall_comment NVARCHAR(2000) NULL,
    created_at DATETIME DEFAULT GETDATE(),

    CONSTRAINT CK_Likert_Q1 CHECK (q1_response IN
        ('Strongly Agree','Agree','Neutral','Disagree','Strongly Disagree')),
    CONSTRAINT CK_Likert_Q2 CHECK (q2_response IN
        ('Strongly Agree','Agree','Neutral','Disagree','Strongly Disagree')),
    CONSTRAINT CK_Likert_Q3 CHECK (q3_response IN
        ('Strongly Agree','Agree','Neutral','Disagree','Strongly Disagree')),

    CONSTRAINT CK_Likert_Score_Q1 CHECK (q1_score BETWEEN 1 AND 5),
    CONSTRAINT CK_Likert_Score_Q2 CHECK (q2_score BETWEEN 1 AND 5),
    CONSTRAINT CK_Likert_Score_Q3 CHECK (q3_score BETWEEN 1 AND 5),

    CONSTRAINT UQ_Likert_App UNIQUE(app_id),

    FOREIGN KEY (app_id) REFERENCES JobApplications(app_id),
    FOREIGN KEY (jobintern_id) REFERENCES JobInternships(jobintern_id)
);

------------------------------




CREATE TABLE InternshipStarFeedback (
   Id INT IDENTITY PRIMARY KEY,
   AppId INT NOT NULL,
   JobInternId INT NOT NULL,
   StudentRegNo VARCHAR(50) NOT NULL,
   StarRating INT NOT NULL,
   Comment NVARCHAR(MAX),
   CreatedOn DATETIME NOT NULL DEFAULT GETDATE()
);

CREATE TABLE [dbo].[CompanyStudentFeedback] (
    FeedbackId INT IDENTITY(1,1) PRIMARY KEY,
    AppId INT NOT NULL,                 -- FK to JobApplication.app_id
    JobInternId INT NOT NULL,           -- FK to JobInternship.jobintern_id
    StudentRegNo VARCHAR(14) NOT NULL, -- Match Student.Reg_No
    CompanyId INT NOT NULL,             -- FK to Company.c_id
    CompletionStatus NVARCHAR(20) NULL, -- ongoing / completed

    -- Ratings / feedback
    TaskPerformance NVARCHAR(MAX) NULL,     -- Description of tasks done
    ProfessionalismRating INT NULL CHECK (ProfessionalismRating BETWEEN 1 AND 5),
    CommunicationRating INT NULL CHECK (CommunicationRating BETWEEN 1 AND 5),
    PunctualityRating INT NULL CHECK (PunctualityRating BETWEEN 1 AND 5),
    TeamworkRating INT NULL CHECK (TeamworkRating BETWEEN 1 AND 5),
    InitiativeRating INT NULL CHECK (InitiativeRating BETWEEN 1 AND 5),

    Strengths NVARCHAR(MAX) NULL,           -- What student did well
    WeakAreas NVARCHAR(MAX) NULL,           -- Areas to improve
    OverallRemarks NVARCHAR(MAX) NULL,      -- Overall comment
    FeedbackDate DATETIME NOT NULL DEFAULT GETDATE(),

    -- Foreign keys
    CONSTRAINT FK_CompanyFeedback_Company FOREIGN KEY (CompanyId)
        REFERENCES Company(c_id),
    CONSTRAINT FK_CompanyFeedback_JobApplication FOREIGN KEY (AppId)
        REFERENCES JobApplications(app_id),
    CONSTRAINT FK_CompanyFeedback_JobInternship FOREIGN KEY (JobInternId)
        REFERENCES JobInternships(jobintern_id),
    CONSTRAINT FK_CompanyFeedback_Student FOREIGN KEY (StudentRegNo)
        REFERENCES Students(Reg_No)
);



-------------------------------------------------

ALTER TABLE JobApplications
ADD internship_grade NVARCHAR(10) NULL,
    internship_remarks NVARCHAR(MAX) NULL;


    CREATE TABLE Skill (
    skill_id INT IDENTITY(1,1) PRIMARY KEY,
    skill_name VARCHAR(100) NOT NULL UNIQUE
);

INSERT INTO Skill (skill_name) VALUES
('Communication'),
('Leadership'),
('Teamwork'),
('Problem Solving'),
('Time Management'),
('React'),
('ASP.NET'),
('Flutter'),
('Java'),
('SQL'),
('Project Management');

ALTER TABLE Student_Skills
ADD skill_id INT NULL;

UPDATE Student_Skills
SET skill_id = s.skill_id
FROM Skill s
WHERE s.skill_name = Student_Skills.skill_name;


ALTER TABLE Student_Skills
ADD CONSTRAINT FK_Student_Skills_Skill
FOREIGN KEY (skill_id) REFERENCES Skill(skill_id);

ALTER TABLE Student_Skills DROP COLUMN skill_name;

-------

ALTER TABLE Company
ADD is_approved BIT NOT NULL CONSTRAINT DF_Company_is_approved DEFAULT(0),
    approved_at DATETIME NULL,
    approved_by_user_id INT NULL;



    select * from Company

    select * from CompanyStudentFeedback

    delete from CompanyStudentFeedback



    ---------------------------


    ALTER TABLE Company
add
    mou_expirydate DATETIME NULL;

    select * from Company 

