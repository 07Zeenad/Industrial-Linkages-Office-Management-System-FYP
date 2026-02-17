Industrial Linkages Office Management System (FYP)

A centralized Web and Mobile Based Internship Management System developed to automate and streamline internship coordination between universities, students, and companies.

This project was developed as a Final Year Project (FYP) for BS Computer Science.

📌 Problem Statement

Many universities handle internships manually. This leads to:

No proper coordination between students, companies, and institute

Companies unable to find verified and skilled candidates

Students not getting internships according to interest and eligibility

Assistant Director (Admin) facing difficulty managing data manually

No centralized tracking of internship progress, attendance, grading, and feedback

🎯 Proposed Solution

A centralized system with role-based access:

Student Portal

Company Portal

Assistant Director (Admin) Portal

The system automates internship posting, approval, eligibility filtering, interview tracking, attendance management, grading, certification, and feedback.

🏗 System Architecture

Database: SQL Server
Backend API: ASP.NET (C#) with Entity Framework (Database-First Approach)
Architecture Type: Web API based centralized system

Frontend Implementations (Group Project)

React Native (Mobile App) – Developed by me

React.js (Web App)

Flutter (Mobile App)

iOS (Mobile App)

Each frontend consumes the same centralized ASP.NET Web API.

🔐 System Roles & Functional Modules
1️⃣ Company Role
Authentication

Company signup

First-time login OTP verification via SMTP email service

Profile management (update skills, password, etc.)

Internship Management

Post internship with:

Internship basic information

Required courses

Required grades (e.g., OOP – Grade A)

Required skills

CGPA criteria

Semester criteria

Internship duration

Required number of interns per skill

Internship remains inactive until approved by Assistant Director

Once approved → visible only to eligible students

Application & Hiring Flow

View applicant list

Schedule interviews

Provide interview feedback (Hire / Not Hire)

Set joining date

Mark student as “Joined” (internship starts)

Mark daily attendance (Present / Absent / Leave)

Completion

Mark internship completed

Provide:

Completion certificate

Final feedback

Internship grade (A, B, etc.)

2️⃣ Student Role
Pre-Registration Model

Students are pre-registered by university database import:

Course records

Grades

CGPA

Semester

Academic data

No public signup.

Authentication

First-time login OTP email verification

Secure login system

Eligibility Logic

Only Semester 5 and above eligible

Semester 9–10 included (for freeze cases)

System automatically filters internships based on:

Skills

CGPA

Course grade requirements

Semester

Internship active status

Student Functionalities

View all companies

View internships by company

Apply to eligible internships

One student → One internship at a time

Profile management (skills, projects, password)

View notifications

View interview feedback

View completion certificate

Feedback System

After completion:

Student gives feedback (one-time submission)

Predefined evaluation questions

Star rating calculated based on feedback

3️⃣ Assistant Director (Admin Role)

Created manually via SQL insert (no signup).

Responsibilities

Approve / Reject internship postings

Verify company MOU (Memorandum of Understanding)

Manage pending internships

Monitor system activity

Track student applications

View filtered eligible students

Send risk alerts to Semester 7–8 students who haven't applied

View company ratings

Monitor internship status

📊 Core Features

OTP Email Verification (SMTP)

Role-Based Access Control

Internship Eligibility Filtering

Automated Internship Approval Workflow

Interview Scheduling & Feedback

Attendance Tracking

Internship Grading System

Completion Certificate Generation

Star Rating Calculation

Risk Alert System for Senior Students

🗄 Database Design

SQL Server

Database-First approach using Entity Framework

Normalized relational schema

Role-based relational mapping

Internship status tracking

📱 My Contribution

Developed the React Native Mobile Application

Integrated with ASP.NET Web API

Implemented authentication & OTP verification

Built internship browsing & application flow

Developed student dashboard and profile management

Implemented feedback and certificate viewing module

🚀 How to Run the Project
Backend

Open solution in Visual Studio

Configure SQL Server connection string in appsettings.json

Run database (ensure schema exists)

Start Web API

Frontend

React Native: npm install → npx react-native run-android

Other frontends follow respective platform setup

📂 Project Structure
Industrial-Linkages-Office-Management-System(FYP)/
│
├── Backend/
├── Frontend/
├── Database/
└── README.md

📌 Academic Information

Final Year Project
BS Computer Science
Internship Management Automation System
Developed for University-Level Deployment

🔥 System Impact

Eliminates manual internship tracking

Ensures verified and eligible candidate matching

Improves transparency between students and companies

Provides centralized internship lifecycle management

Reduces administrative workload