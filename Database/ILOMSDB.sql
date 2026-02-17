create database ILOMSDB

use ILOMSDB

select * from Students
CREATE TABLE Users (
    user_id INT IDENTITY(1,1) PRIMARY KEY,
    login_id VARCHAR(100) NOT NULL UNIQUE,        
    login_password VARCHAR(255) NOT NULL,          
    role INT CHECK (role IN (0, 1, 2, 3)) NOT NULL,   -- 0 = Student, 1 = Company, 2 = Assistant Director, 3 = Admin

    is_active BIT DEFAULT 1,                         -- 1 = Active, 0 = Blocked/Inactive
    created_at DATETIME DEFAULT GETDATE(),           -- Auto set on creation
);

select * from Users

ALTER TABLE Users ADD is_otp_verified BIT NULL;


SELECT * FROM Students WHERE Reg_No = '2022-ARID-0138'


-------------
SELECT * INTO ILOMSDB.dbo.Students
FROM Biit_Db_Students.dbo.STMTR
WHERE 1 = 0;  -- This copies only the structure (columns), no data

select * from Students
INSERT INTO ILOMSDB.dbo.Students
SELECT * FROM Biit_Db_Students.dbo.STMTR;

---------------------
ALTER TABLE ILOMSDB.dbo.Students
ADD cgpa DECIMAL(3,2) NULL;

------------------

update Company set c_email = 'muhammadzeenad@gmail.com' where c_id = 1

select * from Company
update Users set login_id = 'muhammadzeenad@gmail.com' where user_id = 11346

-----------------

drop table Student_Cgpa
-- Step 1: Drop old USER_ID column if wrong type
ALTER TABLE Students
DROP COLUMN USER_ID;

-- Step 2: Add new user_id as proper INT FK
ALTER TABLE Students
ADD user_id INT NULL;

ALTER TABLE Students
ADD 
    s_password VARCHAR(255) NULL; 
ALTER TABLE Students
ADD 
    s_profilepic varchar(255);
---------------------


-- Step 1: Declare variables
DECLARE @RegNo VARCHAR(50), @UserId INT;

-- Step 2: Cursor to loop through all students
DECLARE student_cursor CURSOR FOR
SELECT Reg_No FROM Students;

OPEN student_cursor;

FETCH NEXT FROM student_cursor INTO @RegNo;

WHILE @@FETCH_STATUS = 0
BEGIN
    -- Step 3: Insert into Users table
    INSERT INTO Users (login_id, login_password, role)
    VALUES (@RegNo, '1234', 0);   -- static password and student role

    -- Step 4: Get newly generated user_id
    SET @UserId = SCOPE_IDENTITY();

    -- Step 5: Update Students table: set user_id and s_password
    UPDATE Students
    SET 
        user_id = @UserId,
        s_password = '1234'
    WHERE Reg_No = @RegNo;

    FETCH NEXT FROM student_cursor INTO @RegNo;
END;

-- Step 6: Cleanup
CLOSE student_cursor;
DEALLOCATE student_cursor;

select * from Students
select * from Student_Cgpa
select * from Users
select * from AssistantDirector

---------------------------------------
CREATE TABLE Admin (
    admin_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,       -- FK to Users
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    a_password VARCHAR(255) NOT NULL,  -- For display/logical use only

    CONSTRAINT fk_admin_user FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
);
-- Add new columns
ALTER TABLE Admin
ADD 
    institute_name VARCHAR(200) NULL,
    institute_address VARCHAR(300) NULL;


CREATE TABLE AssistantDirector (
    ad_id INT IDENTITY(1,1) PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,       -- FK to Users
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    ad_password VARCHAR(255) NOT NULL, -- For display/logical use only

    CONSTRAINT fk_ad_user FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
);
-- Add new columns
ALTER TABLE AssistantDirector
ADD
    institute_name VARCHAR(200) NULL,
    institute_address VARCHAR(300) NULL,
    institute_representative VARCHAR(150) NULL,
    institute_designation VARCHAR(150) NULL;


    select * from Admin
    select * from AssistantDirector
    UPDATE Admin
SET 
    institute_name = 'Barani Institute of Information Technology',
    institute_address = '106-A/1 Murree Road, Block A Satellite Town, Rawalpindi'
WHERE admin_id = 1;

    UPDATE Admin
SET 
   
    institute_address = '106-A/1 Murree Road,Satellite Town,Rwp'
WHERE admin_id = 1;

UPDATE AssistantDirector
SET
    institute_name = 'Barani Institute of Information Technology',
    institute_address = '106-A/1 Murree Road, Block A Satellite Town, Rawalpindi',
    institute_representative = 'Muhammad Nauman Iqbal',
    institute_designation = 'Assistant Director Industrial Linkages'
WHERE ad_id = 2;

------------
DECLARE @UserId INT;
INSERT INTO Users (login_id, login_password, role)
VALUES ('noman@iloms.com', '1234', 2);   -- role = 2 for Assistant Director


-- Step 2: Get the generated user_id
SET @UserId = SCOPE_IDENTITY();


-- Step 3: Insert into AssistantDirector table
INSERT INTO AssistantDirector (user_id, name, email, ad_password)
VALUES (@UserId, 'Noman', 'noman@iloms.com', '1234');

---------------------------


DECLARE @UserId INT;

-- Step 1: Insert into Users table
INSERT INTO Users (login_id, login_password, role)
VALUES ('admin@iloms.com', '1234', 3);  -- role 3 = Admin

-- Step 2: Get newly generated user_id
SET @UserId = SCOPE_IDENTITY();

-- Step 3: Insert into Admin table
INSERT INTO Admin (user_id, name, email, a_password)
VALUES (@UserId, 'BiitAdmin', 'admin@iloms.com', '1234');

----------------------------

create table Company(
c_id int identity(1,1) primary key,
user_id int not null unique,
c_name varchar(200) not null,
c_email varchar(100) not null unique,
c_address varchar(50),
c_logo varchar(255),
c_focalperson varchar(200),
c_password varchar(255) not null,
constraint fk_company_user foreign key (user_id) references Users(user_id)
);

create table Technologies (
tech_id int identity(1,1) primary key,
tech_name varchar(100) not null unique
);


INSERT INTO Technologies (tech_name) VALUES 
('Frontend'),
('Backend'),
('Fullstack'),
('Mobile App'),
('DevOps'),
('AI / ML');

-- Make Reg_No a primary key (if not already)
ALTER TABLE Students
ADD CONSTRAINT pk_students_regno PRIMARY KEY (Reg_No);

create table Student_Technologies (
id int identity(1,1) primary key,
Reg_No varchar(14) not null,
tech_id int not null,
tech_level varchar(20) check (tech_level in ('Beginner', 'Intermediate', 'Expert')) null,
constraint fk_student foreign key (Reg_No) references  Students(Reg_No) on delete cascade,
constraint fk_tech foreign key(tech_id) references Technologies(tech_id),
constraint unique_student_tech unique (Reg_No, tech_id)
);


select * from Company
create table Company_Technologies (
id int identity(1,1) primary key,
c_id int not null,
tech_id int not null,
experience_years int null check (experience_years between 0 and 50),
constraint fk_company foreign key (c_id) references Company(c_id) on delete cascade,
constraint fk_tech_company foreign key (tech_id) references Technologies(tech_id),
constraint unique_company_tech unique (c_id, tech_id)
);

CREATE TABLE JobFair (
    jf_id INT IDENTITY(1,1) PRIMARY KEY,
    ad_id INT NOT NULL,   -- Assistant Director now manages job fairs

    jf_title VARCHAR(200) NOT NULL,
    jf_venue VARCHAR(200) NOT NULL,
    jf_date DATE NOT NULL,
    jf_description TEXT NULL,
    jf_image VARCHAR(500) NULL,

    status VARCHAR(20) CHECK(status IN ('upcoming', 'ongoing', 'completed')) DEFAULT 'upcoming',
    created_at DATETIME DEFAULT GETDATE(),

    CONSTRAINT fk_jobfair_ad FOREIGN KEY(ad_id) REFERENCES AssistantDirector(ad_id) ON DELETE CASCADE
);

drop table JobFair

drop table JobInternships
CREATE TABLE JobInternships (
    jobintern_id INT IDENTITY(1,1) PRIMARY KEY,

    c_id INT NOT NULL,           -- Company who posted
    jf_id INT NULL,              -- Job fair (optional)

    jobintern_title VARCHAR(100) NOT NULL,
    job_description VARCHAR(1000),

    job_type VARCHAR(20) CHECK(job_type IN ('job', 'internship')) NOT NULL,
    job_location VARCHAR(100),
    work_mode VARCHAR(20) CHECK(work_mode IN ('onsite', 'remote', 'hybrid')),

    stipend_amount DECIMAL(10,2) NULL,   -- NULL = unpaid
    employment_type VARCHAR(20) CHECK(employment_type IN ('full-time', 'part-time')) NULL,
    estimated_duration_weeks INT NULL,

    min_cgpa DECIMAL(3,2) DEFAULT 0,     -- Minimum CGPA eligibility

    post_date DATE DEFAULT GETDATE(),
    deadline DATE NOT NULL,
    status VARCHAR(20) CHECK(status IN ('active', 'closed')) DEFAULT 'active',

    image_url VARCHAR(500) NULL,          -- Image for UI

    FOREIGN KEY (c_id) REFERENCES Company(c_id) ON DELETE CASCADE,
    FOREIGN KEY (jf_id) REFERENCES JobFair(jf_id) ON DELETE SET NULL
);
CREATE TABLE JobInternshipSkills (
    jobintern_skill_id INT IDENTITY(1,1) PRIMARY KEY,
    jobintern_id INT NOT NULL,            -- Reference to JobInternships
    skill_name VARCHAR(50) NOT NULL,      -- e.g., Flutter, React, Python
    required_count INT NOT NULL,          -- How many people needed
    language_or_framework VARCHAR(50) NULL, -- Optional, e.g., Dart, JavaScript

    FOREIGN KEY (jobintern_id) REFERENCES JobInternships(jobintern_id) ON DELETE CASCADE
);

----
ALTER TABLE JobInternships
ADD Required_Course_Name NVARCHAR(100) NULL,   -- e.g. "WEB TECHNOLOGY", "OOP"
    Required_Grade NVARCHAR(5) NULL,           -- e.g. "A", "B+"
    Required_Semester INT NULL;                -- optional filter


ALTER TABLE JobInternships
ADD ad_id INT NULL,                     -- which AD reviewed it
    approval_status VARCHAR(20) 
        CHECK(approval_status IN ('pending', 'approved', 'rejected')) 
        DEFAULT 'pending',
    approval_date DATETIME NULL,
    rejection_reason VARCHAR(500) NULL,
    FOREIGN KEY (ad_id) REFERENCES AssistantDirector(ad_id);

ALTER TABLE JobInternships
ADD CONSTRAINT DF_JobInternships_approval_status DEFAULT 'pending' FOR approval_status;


SELECT 
    t.name AS TableName,
    c.name AS ColumnName,
    dc.name AS DefaultConstraintName,
    dc.definition AS DefaultValue
FROM sys.default_constraints dc
INNER JOIN sys.columns c ON dc.parent_column_id = c.column_id AND dc.parent_object_id = c.object_id
INNER JOIN sys.tables t ON t.object_id = dc.parent_object_id
WHERE t.name = 'JobInternships';

ALTER TABLE JobInternships 
DROP CONSTRAINT DF__JobIntern__statu__345EC57D;
ALTER TABLE JobInternships
ADD CONSTRAINT DF_JobInternships_status DEFAULT 'inactive' FOR status;
UPDATE JobInternships
SET status = 'inactive'
WHERE approval_status = 'pending';



ALTER TABLE JobInternships
ADD CONSTRAINT DF_JobInternships_status DEFAULT 'inactive' FOR status;

-- Update your existing record to match this logic
UPDATE JobInternships
SET approval_status = 'pending',
    status = 'inactive'
WHERE jobintern_id = 4;


ALTER TABLE JobInternships
DROP CONSTRAINT DF__JobIntern__appro__0C1BC9F9;

ALTER TABLE JobInternships
ADD CONSTRAINT DF_JobInternships_approval_status DEFAULT 'pending' FOR approval_status;


--
select * from CourseDetails
select * from CourseName
--
CREATE TABLE JobInternshipCourses (
    id INT IDENTITY(1,1) PRIMARY KEY,
    jobintern_id INT NOT NULL FOREIGN KEY REFERENCES JobInternships(jobintern_id) ON DELETE CASCADE,
    Required_Course_Name NVARCHAR(100) NOT NULL,
    Required_Grade NVARCHAR(10) NOT NULL,
);

ALTER TABLE JobInternships
ADD Required_Semester INT NULL;

ALTER TABLE JobInternships
DROP COLUMN Required_Grade,
DROP COLUMN Required_Grade

CREATE TABLE JobInternshipCourseRequirements (
    RequirementID INT IDENTITY(1,1) PRIMARY KEY,
    JobIntern_ID INT NOT NULL,
    Course_No NVARCHAR(50) NULL,        -- from CourseName table (e.g., CS-566)
    Course_Desc NVARCHAR(200) NULL,     -- optional, can store course name (e.g., Web Technology)
    Required_Grade NVARCHAR(10) NULL,   -- e.g., A, B+
  
    CONSTRAINT FK_JobInternshipCourseRequirements_JobInternships
        FOREIGN KEY (JobIntern_ID) REFERENCES JobInternships(jobintern_id)
);

--

select * from JobInternships
create table Seminars(
seminar_id int identity(1,1) primary key,
admin_id int not null,
title varchar(100) not null,
description varchar(500),
venue varchar(200) null,
seminar_date date null,
start_time time null,
end_time time null,
host_name varchar(100) not null,
host_email varchar(50) null,
invitation_status varchar(50) check ( invitation_status in('invited', 'accepted', 'rejected', 'pending')) default'pending',
status varchar(20) check (status in('upcoming', 'completed', 'cancelled')) default 'upcoming',
    seminar_image VARCHAR(500) NULL,
    created_at DATETIME DEFAULT GETDATE(),
constraint fk_seminar_admin foreign key(admin_id) references Admin(admin_id) on delete cascade 
);

create table  Student_Skills(
id int identity(1,1) primary key,
Reg_No varchar(14) not null,
skill_name varchar(100) not null,
skill_level varchar(20) check (skill_level in ('Beginner', 'Intermediate', 'Expert')) null,
constraint fk_student_skills foreign key(Reg_No) references Students(Reg_No) on delete cascade,
constraint unique_student_skill unique(Reg_No,skill_name)
);

create table Student_Projects(
id int identity(1,1) primary key,
Reg_No varchar(14) not null,
p_title varchar(50) not null,
p_description varchar(500),
constraint fk_student_project foreign key(Reg_No) references Students(Reg_No) on delete cascade,
constraint unique_project_title unique(Reg_No,p_title)
);

select * from AssistantDirector

CREATE TABLE Mou (
    mou_id INT IDENTITY(1,1) PRIMARY KEY,

    -- Parties involved
    c_id INT NOT NULL,                     -- Company ID
    ad_id INT NOT NULL,                    -- Assistant Director ID

    initiator_role INT 
        CHECK (initiator_role IN (1, 2)) NOT NULL,  
        -- 1 = Company initiated
        -- 2 = Assistant Director initiated

    -- Institute Info (Fixed when AD sends MOU, auto-fill from AD table)
    institute_name VARCHAR(200) NULL,
    institute_address VARCHAR(300) NULL,
    institute_representative VARCHAR(150) NULL,
    institute_designation VARCHAR(150) NULL,

    -- Company Info (Fixed when Company sends MOU, auto-fill from Company table)
    company_name VARCHAR(200) NULL,
    company_address VARCHAR(300) NULL,
    company_representative VARCHAR(150) NULL,

    -- Core Details
    mou_title VARCHAR(200) NOT NULL,
    mou_purpose VARCHAR(1000) NULL,
    mou_description VARCHAR(MAX) NULL,

    -- Dates
    sent_date DATETIME DEFAULT GETDATE(),
    response_date DATETIME NULL,
    validity_start DATETIME NULL,
    validity_end DATETIME NULL,

    -- Status (signed instead of approved)
    mou_status VARCHAR(20)
        CHECK (mou_status IN ('pending', 'signed', 'rejected'))
        DEFAULT 'pending',

    -- Foreign Keys
    CONSTRAINT fk_mou_company 
        FOREIGN KEY (c_id) REFERENCES Company(c_id) ON DELETE CASCADE,
    CONSTRAINT fk_mou_ad 
        FOREIGN KEY (ad_id) REFERENCES AssistantDirector(ad_id) ON DELETE CASCADE
);


CREATE TABLE JobFair_Invitations (
    jfi_id INT IDENTITY(1,1) PRIMARY KEY,

    jf_id INT NOT NULL,     -- Job Fair
    c_id INT NOT NULL,      -- Invited Company
    ad_id INT NOT NULL,     -- Assistant Director who sends invitation

    invitation_date DATE DEFAULT GETDATE(),
    response_date DATE NULL,

    response VARCHAR(20) 
        CHECK(response IN ('pending', 'approved', 'rejected')) 
        DEFAULT 'pending',

    -- Foreign Keys
    CONSTRAINT fk_invitation_jobfair FOREIGN KEY(jf_id) REFERENCES JobFair(jf_id) ON DELETE CASCADE,
    CONSTRAINT fk_invitation_company FOREIGN KEY(c_id) REFERENCES Company(c_id) ON DELETE CASCADE,
    CONSTRAINT fk_invitation_ad FOREIGN KEY(ad_id) REFERENCES AssistantDirector(ad_id) ON DELETE NO ACTION,

    CONSTRAINT unique_jobfair_company UNIQUE(jf_id, c_id)
);
=
CREATE TABLE JobFair_Applications (
    jfapp_id INT IDENTITY(1,1) PRIMARY KEY,

    jf_id INT NOT NULL,                          -- Job Fair
    Reg_No VARCHAR(14) NOT NULL,                 -- Student ARID No

    apply_date DATE DEFAULT GETDATE(),           -- When student applied

    approval_status VARCHAR(20) 
        CHECK (approval_status IN ('pending', 'approved', 'rejected')) 
        DEFAULT 'pending',

    remarks VARCHAR(255) NULL,                   -- Optional AD remarks

    approved_by_ad_id INT NULL,                  -- AD who approved/rejected
    status_changed_at DATETIME NULL,             -- When status was last changed

    updated_by_user_id INT NULL,                 -- Optional: track updater from Users

    -- Foreign Keys
    CONSTRAINT fk_jfapp_jobfair FOREIGN KEY (jf_id) REFERENCES JobFair(jf_id) ON DELETE CASCADE,
    CONSTRAINT fk_jfapp_student FOREIGN KEY (Reg_No) REFERENCES Students(Reg_No) ON DELETE CASCADE,
    CONSTRAINT fk_jfapp_ad FOREIGN KEY (approved_by_ad_id) REFERENCES AssistantDirector(ad_id),
    CONSTRAINT fk_jfapp_user FOREIGN KEY (updated_by_user_id) REFERENCES Users(user_id),

    -- Prevent duplicate applications
    CONSTRAINT uq_jfapp_student UNIQUE (jf_id, Reg_No)
);

CREATE TABLE Companies_JobFair (
    cj_id INT IDENTITY(1,1) PRIMARY KEY,

    jf_id INT NOT NULL,                   -- Job Fair
    c_id INT NOT NULL,                    -- Company

    participation_status VARCHAR(20) 
        CHECK (participation_status IN ('confirmed', 'cancelled')) 
        DEFAULT 'confirmed',

    approved_by_ad_id INT NULL,          -- Assistant Director approval
    approval_date DATETIME NULL,         -- When approved

    -- Foreign Keys
    CONSTRAINT fk_companiesjf_jobfair FOREIGN KEY (jf_id) REFERENCES JobFair(jf_id) ON DELETE CASCADE,
    CONSTRAINT fk_companiesjf_company FOREIGN KEY (c_id) REFERENCES Company(c_id) ON DELETE CASCADE,
    CONSTRAINT fk_companiesjf_ad FOREIGN KEY (approved_by_ad_id) REFERENCES AssistantDirector(ad_id),

    CONSTRAINT unique_company_jf UNIQUE (jf_id, c_id)
);


CREATE TABLE Student_JobFairs (
    sj_id INT IDENTITY(1,1) PRIMARY KEY,

    jf_id INT NOT NULL,                   -- Job Fair
    Reg_No VARCHAR(14) NOT NULL,          -- Student Registration Number

    participation_status VARCHAR(20) 
        CHECK (participation_status IN ('attended', 'absent')) 
        DEFAULT 'attended',

    approved_by_ad_id INT NULL,          -- Assistant Director approval
    approval_date DATETIME NULL,         -- When approved

    -- Foreign Keys
    CONSTRAINT fk_studentjf_jobfair FOREIGN KEY (jf_id) REFERENCES JobFair(jf_id) ON DELETE CASCADE,
    CONSTRAINT fk_studentjf_student FOREIGN KEY (Reg_No) REFERENCES Students(Reg_No) ON DELETE CASCADE,
    CONSTRAINT fk_studentjf_ad FOREIGN KEY (approved_by_ad_id) REFERENCES AssistantDirector(ad_id),

    CONSTRAINT unique_student_jf UNIQUE (jf_id, Reg_No)
);

--------------------------------
--- CGPA WORK ---
--------------------------------


SELECT * INTO ILOMSDB.dbo.Student_Cgpa
FROM Biit_Db_Students.dbo.Accgpa
WHERE 1 = 0;  -- This copies only the structure (columns), no data

select * from Student_Cgpa
INSERT INTO ILOMSDB.dbo.Student_Cgpa
SELECT * FROM Biit_Db_Students.dbo.Accgpa;


ALTER TABLE ILOMSDB.dbo.Student_Cgpa
ADD CONSTRAINT FK_StudentCgpa_Students
FOREIGN KEY (REG_NO)
REFERENCES ILOMSDB.dbo.Students(Reg_No)
ON DELETE CASCADE
ON UPDATE CASCADE;

SELECT 
    f.name AS ForeignKey,
    OBJECT_NAME(f.parent_object_id) AS TableName,
    COL_NAME(fc.parent_object_id, fc.parent_column_id) AS ColumnName,
    OBJECT_NAME (f.referenced_object_id) AS ReferenceTable,
    COL_NAME(fc.referenced_object_id, fc.referenced_column_id) AS ReferenceColumn
FROM sys.foreign_keys AS f
INNER JOIN sys.foreign_key_columns AS fc 
    ON f.object_id = fc.constraint_object_id
WHERE OBJECT_NAME(f.parent_object_id) = 'Student_Cgpa';





--------------------------------

CREATE TABLE JobApplications (
    app_id INT IDENTITY(1,1) PRIMARY KEY,

    job_id INT NOT NULL,                      -- FK to JobInternships
    Reg_No VARCHAR(14) NOT NULL,              -- Student ARID No

    apply_date DATE DEFAULT GETDATE(),        -- When student applied

    status VARCHAR(20) 
        CHECK (status IN ('pending', 'shortlisted', 'rejected', 'selected')) 
        DEFAULT 'pending',

    joining_status VARCHAR(20) 
        CHECK (joining_status IN ('pending', 'joined', 'not_joined')) 
        DEFAULT 'pending',

    completion_status VARCHAR(20) 
        CHECK (completion_status IN ('not_started', 'ongoing', 'completed')) 
        DEFAULT 'not_started',

    joining_date DATE NULL,                   -- When student joined (if joined)
    expected_end_date DATE NULL,              -- Internship/job planned end
    actual_end_date DATE NULL,                -- Actual end date

    company_remarks VARCHAR(500) NULL,        -- Feedback from company
    student_feedback VARCHAR(500) NULL,       -- Feedback from student

    -- Foreign Keys
    CONSTRAINT fk_jobapp_job FOREIGN KEY (job_id) REFERENCES JobInternships(jobintern_id) ON DELETE CASCADE,
    CONSTRAINT fk_jobapp_student FOREIGN KEY (Reg_no) REFERENCES Students(Reg_No) ON DELETE CASCADE,

    -- Prevent duplicate application for same job
    CONSTRAINT unique_student_app UNIQUE (job_id, Reg_no)
);

CREATE TABLE Interview_Scheduling (
    interview_id INT IDENTITY(1,1) PRIMARY KEY,

    interview_type VARCHAR(20) 
        CHECK (interview_type IN ('jobfair', 'job_application')) NOT NULL,

    ref_id INT NOT NULL,                          -- Reference to application (job fair or job app)
    Reg_No VARCHAR(14) NOT NULL,                  -- Student

    c_id INT NOT NULL,                            -- Company conducting interview

    mode VARCHAR(20) 
        CHECK (mode IN ('onsite', 'online')) DEFAULT 'onsite',    -- New

    venue VARCHAR(100) NULL,                      -- Room/location or online link
    room_no VARCHAR(50) NULL,                     -- Optional for BIIT rooms

    scheduled_date DATE NULL,
    start_time TIME NULL,
    end_time TIME NULL,

    interview_status VARCHAR(20) 
        CHECK (interview_status IN ('scheduled', 'completed', 'cancelled')) DEFAULT 'scheduled',

    interviewer_name VARCHAR(100) NULL,
    remarks VARCHAR(255) NULL,

    scheduled_by_ad_id INT NULL,                  -- If scheduled by Assistant Director (Job Fair)
    scheduled_by_company_id INT NULL,             -- If scheduled by Company (Job Application)

    -- Foreign Keys
    CONSTRAINT fk_interview_student FOREIGN KEY (Reg_No) REFERENCES Students(Reg_No) ON DELETE CASCADE,
    CONSTRAINT fk_interview_company FOREIGN KEY (c_id) REFERENCES Company(c_id) ON DELETE CASCADE,
    CONSTRAINT fk_interview_ad FOREIGN KEY (scheduled_by_ad_id) REFERENCES AssistantDirector(ad_id),
    CONSTRAINT fk_interview_company_admin FOREIGN KEY (scheduled_by_company_id) REFERENCES Company(c_id)
);


CREATE TABLE Notifications (
    notification_id INT IDENTITY(1,1) PRIMARY KEY,

    receiver_user_id INT NOT NULL,                  -- Who receives (Student, Company, etc.)
    notification_title VARCHAR(100) NOT NULL,       -- Title (e.g. “Interview Scheduled”)
    message VARCHAR(1000) NOT NULL,                 -- Full message text

    notification_category VARCHAR(50) 
        CHECK (notification_category IN (
            'job_application', 
            'internship_application', 
            'interview', 
            'job_fair', 
            'seminar', 
            'mou', 
            'general'
        )) NOT NULL,

    ref_id INT NULL,                                -- For linking (job_id, interview_id, etc.)
    ref_text VARCHAR(50) NULL,                      -- Optional label (e.g., 'job_id', 'interview_id')

    sent_datetime DATETIME DEFAULT GETDATE(),
    
    notification_status VARCHAR(20) 
        CHECK (notification_status IN ('sent', 'pending', 'failed')) 
        DEFAULT 'sent',

    -- FK to Users table
    CONSTRAINT fk_receiver_user FOREIGN KEY (receiver_user_id) REFERENCES Users(user_id) ON DELETE CASCADE
);

CREATE TABLE User_OTPs (
    otp_id INT IDENTITY(1,1) PRIMARY KEY,

    user_id INT NOT NULL,                -- FK to Users table
    otp_code INT NOT NULL,               -- 4–6 digit numeric OTP only

    is_used BIT DEFAULT 0,               -- 0 = unused, 1 = used
    created_at DATETIME DEFAULT GETDATE(),
    expires_at DATETIME NOT NULL,        -- OTP expiration (e.g., 5–10 min)

    CONSTRAINT fk_otp_user FOREIGN KEY (user_id) REFERENCES Users(user_id) ON DELETE CASCADE
);


ALTER TABLE User_OTPs
ALTER COLUMN otp_code VARCHAR(6) NOT NULL;

ALTER TABLE User_OTPs
ADD CONSTRAINT DF_UserOTPs_IsUsed DEFAULT 0 FOR is_used;

-- Optionally, update existing nulls to 0
UPDATE User_OTPs SET is_used = 0 WHERE is_used IS NULL;

ALTER TABLE User_OTPs
ADD CONSTRAINT DF_UserOTPs_ExpiresAt DEFAULT DATEADD(MINUTE, 5, GETDATE()) FOR expires_at;


SELECT name AS ConstraintName
FROM sys.default_constraints
WHERE parent_object_id = OBJECT_ID('User_OTPs')
  AND parent_column_id = (
        SELECT column_id 
        FROM sys.columns
        WHERE object_id = OBJECT_ID('User_OTPs')
          AND name = 'is_used'
  );

  ALTER TABLE User_OTPs
DROP CONSTRAINT DF__User_OTPs__is_us__04AFB25B;

ALTER TABLE User_OTPs
ADD CONSTRAINT DF_UserOTPs_IsUsed DEFAULT 0 FOR is_used;

select * from Students
UPDATE Students
SET s_email = 'zeenadfareed123@gmail.com'
WHERE Reg_No = '2022-ARID-0138';

select * from User_OTPs

select * from Company
select * from Users

select * from JobInternships


select * from Students
select * from Admin
select * from AssistantDirector
update AssistantDirector set email = 'sirnoman@iloms.com' where ad_id = 2
update Users set login_id = 'sirnoman@iloms.com' where user_id = 11343
select * from JobFair

select * from JobFair_Invitations

SELECT * FROM JobInternships
WHERE c_id = 1 AND status = 'active'
ORDER BY post_date DESC;



select * from JobFair_Applications
select * from Student_JobFairs

SELECT * FROM JobFair j
INNER JOIN JobFair_Invitations i ON j.jf_id = i.jf_id
WHERE i.c_id = 1
  AND j.status = 'upcoming'
  AND j.jf_date >= GETDATE()

  select * from 


 update Students set s_email = 'tayyubashfaq474@gmail.com' where Reg_No= '2022-ARID-0138'


 -------------------------------
 select * from Technologies
 delete from Technologies

 -- Dummy Technologies Add
INSERT INTO Technologies (tech_name) VALUES ('Web Development');
INSERT INTO Technologies (tech_name) VALUES ('Mobile Development');
INSERT INTO Technologies (tech_name) VALUES ('AI & ML');

-- Dummy linking to company c_id = 1

INSERT INTO Company_Technologies (c_id, tech_id, experience_years)
VALUES 
(4, 8, 2),  -- Web Development, 2 years experience
(4, 9, 1)  -- Mobile Development, 1 year

SELECT c.c_name, t.tech_name, ct.experience_years
FROM Company_Technologies ct
JOIN Technologies t ON ct.tech_id = t.tech_id
JOIN Company c ON ct.c_id = c.c_id
WHERE ct.c_id = 1;

update Company set c_email = 'zeenadfareed123@gmail.com' where c_id = 4
update Users set login_id = 'zeenadfareed123@gmail.com' where user_id = 11349

update Company set c_email = 'tayyubashfaq00@gmail.com' where c_id = 3
update Users set login_id = 'tayyubashfaq00@gmail.com' where user_id = 11348

update Students set s_email = 'sardarshamii08@gmail.com' where Reg_No = '2022-ARID-0079'
update Users set login_id = '2022-ARID-0144' where user_id = 9202

select * from Company
select * from Technologies
select * from Company_Technologies
select * from Users
select * from Admin
select * from User_OTPs
select * from Students

SELECT user_id, login_id, login_password, is_otp_verified, role 
FROM Users
WHERE role = 1;

select * from JobInternships
select * from JobInternshipSkills
delete from JobInternships

select * from Company_Technologies

select * from Users
select * from JobFair_Invitations
select * from Students
select * from Admin
select * from AssistantDirector
select * from User_OTPs


SELECT * FROM Mou

    UPDATE Mou
SET 
   
    institute_address = '106-A/1 Murree Road,Satellite Town,Rwp'
WHERE mou_id = 1;

delete from Mou where mou_id = 3

------------------------

ALTER TABLE dbo.Student_Cgpa
DROP CONSTRAINT PK__Student___3213E83F0C240355;

-- Remove the id column if it exists
ALTER TABLE Student_Cgpa
DROP COLUMN id;

select * from Student_Cgpa

-- Set Reg_No as primary key
ALTER TABLE dbo.Student_Cgpa
ADD CONSTRAINT PK_Student_Cgpa PRIMARY KEY (REG_NO, SECTION, SEMESTER_NO);


--------------------
ALTER TABLE Student_Cgpa
ADD id INT IDENTITY(1,1) PRIMARY KEY;

select Reg_No , CGPA from Student_Cgpa where SEMESTER_NO = '2024FM' and REG_NO = '2022-ARID-0138'
select * from Company
select * from JobInternships
select * from JobInternshipSkills

select * from Student_Cgpa where Reg_No = '2022-ARID-0138'

select * from JobApplications

---------------------

select Reg_No , CGPA from Student_Cgpa where REG_NO = '2022-ARID-0105' and SEMESTER_NO = '2025SM'




select Reg_No , CGPA , SEMESTER_NO from Student_Cgpa where REG_NO = '2022-ARID-0174' 



select * from Students where Reg_No = '2022-Arid-0174'

select * from JobInternships
select * from JobApplications

select * from Company
select * from Students
UPDATE Students
SET s_profilepic = '/Uploads/StudentsProfilePic/hussain.png'
WHERE Reg_No = '2022-ARID-0165';

UPDATE Students
SET s_email = 'aliraza123@gmail.com'
WHERE Reg_No = '2022-ARID-0105';

-----
INSERT INTO Student_Skills (Reg_No, skill_name, skill_level)
VALUES 
('2022-ARID-0138', 'AI', 'Intermediate'),
('2022-ARID-0105', 'Problem Solving', 'Expert'),
('2022-ARID-0105', 'Leadership', 'Intermediate');


INSERT INTO Student_Projects (Reg_No, p_title, p_description)
VALUES
('2022-ARID-0105', 'Smart Attendance System', 'A system using facial recognition to mark attendance automatically.');

-- assuming your Technology table already has tech_id values like 1=Web Dev, 2=Mobile, 3=AI, etc.
INSERT INTO Student_Technologies (Reg_No, tech_id, tech_level)
VALUES
('2022-ARID-0144', 8, 'Intermediate'),
('2022-ARID-0144', 7, 'Beginner');

select * from Technologies

select * from Students

-----
select * from JobInternships
select * from JobInternshipSkills
select * from Interview_Scheduling
select * from Notifications
SELECT CONVERT(VARCHAR(5), start_time, 108) AS StartTime FROM Interview_Scheduling


delete from Interview_Scheduling where interview_id = 12
delete from Notifications where notification_id = 12


--------------------------
--- grade course table
--------------------------

SELECT * INTO ILOMSDB.dbo.CourseDetails
FROM Biit_Db_Students.dbo.Crsdtl
WHERE 1 = 0;  -- This copies only the structure (columns), no data

select * from CourseDetails where REG_NO = '2022-ARID-0138'
INSERT INTO ILOMSDB.dbo.CourseDetails
SELECT * FROM Biit_Db_Students.dbo.Crsdtl;
-----

SELECT * INTO ILOMSDB.dbo.CourseName
FROM Biit_Db_Students.dbo.CrsmtrShorts
WHERE 1 = 0;  -- This copies only the structure (columns), no data

select * from CourseDetails where REG_NO = '2022-ARID-0138' and Course_no = 'CS-636' 
select * from CourseName where  Course_no = 'CS-636' 
INSERT INTO ILOMSDB.dbo.CourseName
SELECT * FROM Biit_Db_Students.dbo.CrsmtrShorts;

select * from Students


SELECT s.REG_NO,s.DISCIPLINE,c.Course_Desc,c.Title,s.Grade
FROM CourseDetails s
INNER JOIN CourseName c
    ON s.Course_no = c.Course_No
WHERE s.Course_no = 'CS-636'

---

ALTER TABLE CourseName
ADD CONSTRAINT PK_CourseName PRIMARY KEY (Course_No);
ALTER TABLE CourseDetails
ADD CONSTRAINT PK_CourseDetails PRIMARY KEY (Course_no, REG_NO, ATTEMPT_NO, DT);

SELECT 
    SUM(CASE WHEN Course_no IS NULL THEN 1 ELSE 0 END) AS Null_Course_no,
    SUM(CASE WHEN REG_NO IS NULL THEN 1 ELSE 0 END) AS Null_REG_NO,
    SUM(CASE WHEN ATTEMPT_NO IS NULL THEN 1 ELSE 0 END) AS Null_ATTEMPT_NO,
    SUM(CASE WHEN DT IS NULL THEN 1 ELSE 0 END) AS Null_DT
FROM CourseDetails;

ALTER TABLE CourseDetails
ALTER COLUMN DT DATETIME NOT NULL;

ALTER TABLE CourseDetails
ADD CONSTRAINT PK_CourseDetails PRIMARY KEY (Course_no, REG_NO, ATTEMPT_NO, DT);


UPDATE CourseDetails
SET DT = GETDATE()
WHERE DT IS NULL;


SELECT 
    Course_no, REG_NO, ATTEMPT_NO, 
    COUNT(*) AS DuplicateCount
FROM 
    CourseDetails
GROUP BY 
    Course_no, REG_NO, ATTEMPT_NO
HAVING 
    COUNT(*) > 1;

ALTER TABLE CourseDetails
ADD CourseDetailID INT IDENTITY(1,1) NOT NULL;
ALTER TABLE CourseDetails
ADD CONSTRAINT PK_CourseDetails PRIMARY KEY (CourseDetailID);

ALTER TABLE CourseDetails
ADD CONSTRAINT FK_CourseDetails_CourseName
FOREIGN KEY (Course_no)
REFERENCES CourseName(Course_No);

ALTER TABLE CourseDetails
ADD CONSTRAINT FK_CourseDetails_Students
FOREIGN KEY (REG_NO)
REFERENCES Students(Reg_No);


---
ALTER TABLE CourseName
ADD CONSTRAINT PK_CourseName PRIMARY KEY (Course_No);

 ALTER TABLE CourseDetails
ADD CONSTRAINT FK_CourseDetails_CourseName
FOREIGN KEY (Course_no)
REFERENCES CourseName(Course_No);

SELECT DISTINCT Course_no
FROM CourseDetails
WHERE Course_no NOT IN (SELECT Course_No FROM CourseName)
AND Course_no IS NOT NULL;


---------------------------



select * from JobInternships
select * from JobInternshipSkills
select * from JobApplications
select * from Interview_Scheduling
select * from Notifications

select * from AssistantDirector

update Students set s_email = 'muhammadzeenad@gmail.com' where Reg_No = '2025-ARID-0270'

select * from Company
select * from Students where Reg_No = '2022-ARID-0138'

select * from Students where Reg_No = '2025-ARID-0270'

select * from Students where St_firstname = 'Faiq'
select s.REG_NO,s.Grade,s.Course_no,Course_Desc,st.St_firstname, st.St_middlename , st.St_lastname  from CourseDetails s join CourseName c on s.Course_no = c.Course_No
join Students st on s.REG_NO = st.Reg_No
where s.REG_NO = '2022-ARID-0073' and s.Grade = 'A'
select * from CourseName

EXEC GetStudentFullSemesterInfo '2022-ARID-0138';

select * from AssistantDirector


UPDATE JobInternships
SET approval_status = 'pending'
WHERE approval_status IS NULL;

select * from JobInternships
update JobInternships set status = 'inactive' 
select * from JobInternshipSkills
select * from JobInternshipCourseRequirements
SELECT COUNT(DISTINCT Course_no) FROM CourseDetails;

select * from CourseDetails
select * from CourseName

ALTER TABLE JobInternships
DROP CONSTRAINT CK__JobIntern__statu__336AA144;

SELECT name, definition 
FROM sys.check_constraints 
WHERE parent_object_id = OBJECT_ID('JobInternships');

ALTER TABLE JobInternships
ADD CONSTRAINT CK__JobIntern__statu__336AA144
CHECK ([status] IN ('closed', 'active', 'inactive'));



---------------
----- New Changes -----------
---------------

CREATE TABLE Internship_Attendance_Grade (
    attendance_id INT IDENTITY(1,1) PRIMARY KEY,

    app_id INT NOT NULL,                         -- FK to JobApplications
    attendance_date DATE NOT NULL,               -- Date of attendance
    attendance_status VARCHAR(20) 
        CHECK (attendance_status IN ('present', 'absent', 'leave')) 
        DEFAULT 'present',

    week_no INT NULL,                            -- Optional: week number for weekly reports
    month_no INT NULL,                           -- Optional: month number for monthly reports

    grade VARCHAR(5) NULL,                       -- Final grade or evaluation (A, B, C, etc.)
    remarks VARCHAR(500) NULL,                   -- Company remarks

    updated_at DATETIME DEFAULT GETDATE(),

    -- Foreign Key
    CONSTRAINT fk_attendance_app FOREIGN KEY (app_id) REFERENCES JobApplications(app_id) ON DELETE CASCADE
);



