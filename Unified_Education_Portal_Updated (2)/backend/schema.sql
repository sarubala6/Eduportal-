-- Database setup SQL script for EduPortal Microservices
-- Initialize all 4 logical microservice databases

CREATE DATABASE IF NOT EXISTS eduportal_auth;
CREATE DATABASE IF NOT EXISTS eduportal_student;
CREATE DATABASE IF NOT EXISTS eduportal_faculty;
CREATE DATABASE IF NOT EXISTS eduportal_academic;

-- ==================== AUTH SERVICE TABLES ====================
USE eduportal_auth;

CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    dept VARCHAR(100),
    status VARCHAR(50) DEFAULT 'Active',
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    token VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    expiry_date TIMESTAMP NOT NULL
);

CREATE TABLE IF NOT EXISTS user_preferences (
    user_id VARCHAR(50) PRIMARY KEY,
    email_alerts BOOLEAN DEFAULT TRUE,
    push_notifications BOOLEAN DEFAULT TRUE,
    theme VARCHAR(20) DEFAULT 'light',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Pre-populate Auth Users
INSERT INTO users (id, name, email, password, role, dept, status, last_login) VALUES
('U001', 'Arjun Sharma', 'arjun.sharma@edu.in', '$2a$10$pLw.W5uJ3K0n3m1e7r6e.OeYv6W7gW7tXgDkP0M0qK9v8e7t6a5b2', 'Student', 'CSE', 'Active', NOW()),
('U002', 'Dr. Sunita Reddy', 'sunita.reddy@edu.in', '$2a$10$pLw.W5uJ3K0n3m1e7r6e.OeYv6W7gW7tXgDkP0M0qK9v8e7t6a5b2', 'Faculty', 'CSE', 'Active', NOW()),
('U003', 'Admin User', 'admin@edu.in', '$2a$10$pLw.W5uJ3K0n3m1e7r6e.OeYv6W7gW7tXgDkP0M0qK9v8e7t6a5b2', 'Admin', 'Administration', 'Active', NOW())
ON DUPLICATE KEY UPDATE id=id;


-- ==================== STUDENT SERVICE TABLES ====================
USE eduportal_student;

CREATE TABLE IF NOT EXISTS students (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    dept VARCHAR(100) NOT NULL,
    year VARCHAR(50) NOT NULL,
    gpa VARCHAR(10) NOT NULL,
    attendance VARCHAR(10) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL,
    dob VARCHAR(50) NOT NULL,
    address TEXT NOT NULL,
    faculty_id VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS student_assignments (
    id VARCHAR(50) PRIMARY KEY,
    subject VARCHAR(100) NOT NULL,
    title VARCHAR(255) NOT NULL,
    due_date VARCHAR(100) NOT NULL,
    status VARCHAR(50) NOT NULL,
    marks VARCHAR(50) NOT NULL,
    student_id VARCHAR(50) NOT NULL,
    file_path VARCHAR(255),
    feedback TEXT
);

CREATE TABLE IF NOT EXISTS assignment_submissions (
    id VARCHAR(50) PRIMARY KEY,
    assignment_id VARCHAR(50) NOT NULL,
    student_id VARCHAR(50) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Submitted',
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    marks VARCHAR(50),
    feedback TEXT
);

CREATE TABLE IF NOT EXISTS results (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id VARCHAR(50) NOT NULL,
    subject VARCHAR(100) NOT NULL,
    internal VARCHAR(50),
    external VARCHAR(50),
    total VARCHAR(50),
    grade VARCHAR(10),
    status VARCHAR(50),
    credits INT,
    semester VARCHAR(50) DEFAULT 'Semester 5'
);

CREATE TABLE IF NOT EXISTS attendance_subjects (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    student_id VARCHAR(50) NOT NULL,
    subject VARCHAR(100) NOT NULL,
    attended INT,
    total INT,
    percentage DOUBLE
);

CREATE TABLE IF NOT EXISTS attendance_records (
    id VARCHAR(50) PRIMARY KEY,
    student_id VARCHAR(50) NOT NULL,
    faculty_id VARCHAR(50) NOT NULL,
    class_id VARCHAR(50) NOT NULL,
    course_id VARCHAR(50) NOT NULL,
    date VARCHAR(50) NOT NULL,
    status VARCHAR(20) NOT NULL, -- PRESENT / ABSENT / LATE
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS student_resumes (
    id VARCHAR(50) PRIMARY KEY,
    student_id VARCHAR(50) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(255) NOT NULL,
    uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Prepopulate Student records
INSERT INTO students (id, name, email, dept, year, gpa, attendance, phone, status, dob, address, faculty_id) VALUES
('U001', 'Arjun Sharma', 'arjun.sharma@edu.in', 'Computer Science', '3rd Year', '8.7', '89%', '+91 98765 43210', 'Active', 'Mar 12, 2003', '24, Anna Nagar, Chennai', 'U002')
ON DUPLICATE KEY UPDATE id=id;

INSERT INTO student_assignments (id, subject, title, due_date, status, marks, student_id, file_path) VALUES
('A001', 'Database Systems', 'SQL Query Optimization & Indexing', 'Jul 16, 2026', 'Pending', '—', 'U001', NULL),
('A002', 'Operating Systems', 'Process Scheduling Simulator', 'Jul 20, 2026', 'Pending', '—', 'U001', NULL),
('A003', 'Computer Networks', 'TCP/IP Socket Programming', 'Jul 25, 2026', 'Pending', '—', 'U001', NULL)
ON DUPLICATE KEY UPDATE id=id;

INSERT INTO results (student_id, subject, internal, external, total, grade, status, credits, semester) VALUES
('U001', 'Data Structures & Algorithms', '28', '64', '92', 'A+', 'Pass', 4, 'Semester 4'),
('U001', 'Object Oriented Programming', '26', '62', '88', 'A', 'Pass', 4, 'Semester 4'),
('U001', 'Discrete Mathematics', '24', '60', '84', 'A', 'Pass', 3, 'Semester 4')
ON DUPLICATE KEY UPDATE id=id;

INSERT INTO attendance_subjects (student_id, subject, attended, total, percentage) VALUES
('U001', 'Database Systems', 38, 42, 90.4),
('U001', 'Operating Systems', 35, 40, 87.5),
('U001', 'Computer Networks', 33, 38, 86.8),
('U001', 'Software Engineering', 36, 38, 94.7),
('U001', 'Design & Analysis of Algorithms', 34, 40, 85.0)
ON DUPLICATE KEY UPDATE id=id;


-- ==================== FACULTY SERVICE TABLES ====================
USE eduportal_faculty;

CREATE TABLE IF NOT EXISTS faculty (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    dept VARCHAR(100) NOT NULL,
    designation VARCHAR(100) NOT NULL,
    subjects VARCHAR(255) NOT NULL,
    experience VARCHAR(50) NOT NULL,
    phone VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL,
    joined VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS class_periods (
    id VARCHAR(50) PRIMARY KEY,
    label VARCHAR(100) NOT NULL,
    subject VARCHAR(100) NOT NULL,
    batch VARCHAR(50) NOT NULL,
    faculty_id VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS faculty_assignments (
    id VARCHAR(50) PRIMARY KEY,
    subject VARCHAR(100) NOT NULL,
    title VARCHAR(255) NOT NULL,
    assigned VARCHAR(50) NOT NULL,
    due VARCHAR(50) NOT NULL,
    submitted VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL,
    faculty_id VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS marks_entries (
    id VARCHAR(50) PRIMARY KEY,
    exam_id VARCHAR(50) NOT NULL,
    course_id VARCHAR(50) NOT NULL,
    student_id VARCHAR(50) NOT NULL,
    internal_marks INT DEFAULT 0,
    external_marks INT DEFAULT 0,
    total_marks INT DEFAULT 0,
    max_marks INT DEFAULT 100,
    grade VARCHAR(10),
    grade_point DOUBLE DEFAULT 0.0,
    status VARCHAR(20) DEFAULT 'Pass',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO faculty (id, name, email, dept, designation, subjects, experience, phone, status, joined) VALUES
('U002', 'Dr. Sunita Reddy', 'sunita.reddy@edu.in', 'Computer Science', 'Professor', 'Data Structures, Algorithms', '15 yrs', '+91 98765 11111', 'Active', 'Aug 2010')
ON DUPLICATE KEY UPDATE id=id;

INSERT INTO class_periods (id, label, subject, batch, faculty_id) VALUES
('p1', 'Period 1 — 9:00–10:00 AM', 'Database Systems', 'CS-3A', 'U002'),
('p2', 'Period 2 — 10:00–11:00 AM', 'Operating Systems', 'CS-3A', 'U002'),
('p3', 'Period 3 — 11:00 AM–1:00 PM', 'Computer Networks Lab', 'CS-3B', 'U002')
ON DUPLICATE KEY UPDATE id=id;

INSERT INTO faculty_assignments (id, subject, title, assigned, due, submitted, status, faculty_id) VALUES
('FA001', 'Database Systems', 'SQL Query Optimization', 'Jun 25, 2026', 'Jul 16, 2026', '1/60', 'Active', 'U002'),
('FA002', 'Operating Systems', 'Process Scheduling Simulator', 'Jun 15, 2026', 'Jul 20, 2026', '0/60', 'Active', 'U002')
ON DUPLICATE KEY UPDATE id=id;


-- ==================== ACADEMIC SERVICE TABLES ====================
USE eduportal_academic;

CREATE TABLE IF NOT EXISTS departments (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    code VARCHAR(50) NOT NULL,
    hod VARCHAR(100) NOT NULL,
    faculty INT NOT NULL,
    students INT NOT NULL,
    courses INT NOT NULL,
    established INT NOT NULL
);

CREATE TABLE IF NOT EXISTS courses (
    id VARCHAR(50) PRIMARY KEY,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    dept VARCHAR(50) NOT NULL,
    credits INT NOT NULL,
    faculty VARCHAR(100) NOT NULL,
    students INT NOT NULL,
    semester VARCHAR(50) NOT NULL,
    type VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS exams (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    subject VARCHAR(100) NOT NULL,
    course_id VARCHAR(50),
    department_id VARCHAR(50),
    semester VARCHAR(50) NOT NULL,
    exam_date VARCHAR(50) NOT NULL,
    start_time VARCHAR(50) NOT NULL,
    room VARCHAR(50) NOT NULL,
    exam_type VARCHAR(50) NOT NULL DEFAULT 'Mid-Term',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS scholarships (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    provider VARCHAR(100) NOT NULL,
    amount VARCHAR(50) NOT NULL,
    deadline VARCHAR(50) NOT NULL,
    eligibility VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL,
    applied BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS internships (
    id VARCHAR(50) PRIMARY KEY,
    company VARCHAR(100) NOT NULL,
    role VARCHAR(100) NOT NULL,
    duration VARCHAR(50) NOT NULL,
    stipend VARCHAR(50) NOT NULL,
    location VARCHAR(100) NOT NULL,
    deadline VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL,
    applied BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS placements (
    id VARCHAR(50) PRIMARY KEY,
    company VARCHAR(100) NOT NULL,
    role VARCHAR(100) NOT NULL,
    package_amt VARCHAR(50) NOT NULL,
    date VARCHAR(50) NOT NULL,
    eligibility VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL
);

CREATE TABLE IF NOT EXISTS complaints (
    id VARCHAR(50) PRIMARY KEY,
    subject VARCHAR(255) NOT NULL,
    category VARCHAR(100) NOT NULL,
    date VARCHAR(50) NOT NULL,
    priority VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL, -- OPEN / IN_PROGRESS / RESOLVED / REJECTED
    response_eta VARCHAR(50) NOT NULL,
    assigned_to VARCHAR(100) NOT NULL,
    student_id VARCHAR(50) NOT NULL,
    description TEXT,
    admin_response TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS notifications (
    id VARCHAR(50) PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'General',
    target_role VARCHAR(50) NOT NULL,
    target_user VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS notification_recipients (
    id VARCHAR(50) PRIMARY KEY,
    notification_id VARCHAR(50) NOT NULL,
    user_id VARCHAR(50) NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP NULL
);

CREATE TABLE IF NOT EXISTS applications (
    id VARCHAR(50) PRIMARY KEY,
    type VARCHAR(50) NOT NULL, -- SCHOLARSHIP / INTERNSHIP / PLACEMENT
    entity_id VARCHAR(50) NOT NULL,
    student_id VARCHAR(50) NOT NULL,
    resume_url VARCHAR(255),
    fields_json TEXT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING', -- PENDING / UNDER_REVIEW / APPROVED / REJECTED
    applied_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    remarks TEXT
);

INSERT INTO departments (id, name, code, hod, faculty, students, courses, established) VALUES
('D001', 'Computer Science & Engineering', 'CSE', 'Dr. Sunita Reddy', 24, 480, 42, 2005),
('D002', 'Electronics & Communication', 'ECE', 'Prof. Ramesh Kumar', 18, 360, 38, 2005),
('D003', 'Mechanical Engineering', 'ME', 'Prof. Anil Joshi', 20, 320, 40, 2004)
ON DUPLICATE KEY UPDATE id=id;

INSERT INTO courses (id, code, name, dept, credits, faculty, students, semester, type) VALUES
('CS301', 'CS301', 'Database Management Systems', 'CSE', 4, 'Dr. Sunita Reddy', 120, 'Semester 5', 'Core'),
('CS302', 'CS302', 'Operating Systems', 'CSE', 4, 'Prof. Ravi Shankar', 115, 'Semester 5', 'Core'),
('CS303', 'CS303', 'Computer Networks', 'CSE', 3, 'Dr. Meera Nair', 118, 'Semester 5', 'Core')
ON DUPLICATE KEY UPDATE id=id;

INSERT INTO exams (id, title, subject, course_id, department_id, semester, exam_date, start_time, room, exam_type) VALUES
('EX001', 'Mid-Term Exam', 'Database Management Systems', 'CS301', 'D001', 'Semester 5', 'Jul 15, 2026', '10:00 AM - 01:00 PM', 'Hall B3', 'Mid-Term'),
('EX002', 'Mid-Term Exam', 'Operating Systems', 'CS302', 'D001', 'Semester 5', 'Jul 18, 2026', '02:00 PM - 05:00 PM', 'Hall A1', 'Mid-Term'),
('EX003', 'Mid-Term Exam', 'Computer Networks', 'CS303', 'D001', 'Semester 5', 'Jul 22, 2026', '10:00 AM - 01:00 PM', 'Hall B1', 'Mid-Term')
ON DUPLICATE KEY UPDATE id=id;

INSERT INTO scholarships (id, name, provider, amount, deadline, eligibility, status, applied) VALUES
('SCH001', 'Merit Excellence Award', 'University', '₹50,000', 'Jul 31, 2026', 'CGPA >= 8.5', 'Open', FALSE),
('SCH002', 'National Science Fellowship', 'DST', '₹1,00,000', 'Aug 15, 2026', 'CGPA >= 8.5', 'Open', FALSE)
ON DUPLICATE KEY UPDATE id=id;

INSERT INTO internships (id, company, role, duration, stipend, location, deadline, status, applied) VALUES
('INT001', 'Google India', 'Software Engineering Intern', '6 months', '₹1,20,000/mo', 'Bangalore', 'Jul 30, 2026', 'Open', FALSE),
('INT002', 'Microsoft India', 'Cloud & AI Intern', '3 months', '₹1,00,000/mo', 'Hyderabad', 'Aug 15, 2026', 'Open', FALSE)
ON DUPLICATE KEY UPDATE id=id;

INSERT INTO placements (id, company, role, package_amt, date, eligibility, status) VALUES
('P001', 'Google India', 'Software Engineer', '₹45.0 LPA', 'Aug 10, 2026', 'CGPA >= 8.0', 'Upcoming'),
('P002', 'Atlassian', 'Product Engineer', '₹28.5 LPA', 'Aug 15, 2026', 'CGPA >= 7.5', 'Upcoming')
ON DUPLICATE KEY UPDATE id=id;

INSERT INTO complaints (id, subject, category, date, priority, status, response_eta, assigned_to, student_id, description) VALUES
('GRV001', 'Lab Equipment Malfunction', 'Infrastructure', 'Jun 25, 2026', 'High', 'Under Review', 'Jul 03, 2026', 'Infrastructure Team', 'U001', 'Oscilloscope unit 4 malfunctioning.')
ON DUPLICATE KEY UPDATE id=id;

INSERT INTO notifications (id, title, message, type, target_role, target_user, created_at) VALUES
('NTF001', 'Welcome to EduPortal', 'Your official account is successfully set up and active.', 'System', 'student', 'U001', NOW()),
('NTF002', 'Mid-Term Exam Schedule Released', 'The mid-term exams for Semester 5 will begin from July 15th.', 'Exam', 'student', 'U001', NOW())
ON DUPLICATE KEY UPDATE id=id;

INSERT INTO notification_recipients (id, notification_id, user_id, is_read) VALUES
('NR001', 'NTF001', 'U001', FALSE),
('NR002', 'NTF002', 'U001', FALSE)
ON DUPLICATE KEY UPDATE id=id;
