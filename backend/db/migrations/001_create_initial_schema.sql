-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create tables with proper relationships
CREATE TABLE IF NOT EXISTS Class (
    class_id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    section VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Subject (
    subject_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Exam (
    exam_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    date DATE NOT NULL,
    type VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Student (
    student_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    class_id INT REFERENCES Class(class_id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Teacher (
    teacher_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    subject_id INT REFERENCES Subject(subject_id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Parent (
    parent_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    contact VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS StudentParent (
    student_id INT REFERENCES Student(student_id) ON DELETE CASCADE,
    parent_id INT REFERENCES Parent(parent_id) ON DELETE CASCADE,
    relationship VARCHAR(50),
    PRIMARY KEY (student_id, parent_id)
);

CREATE TABLE IF NOT EXISTS Marks (
    mark_id SERIAL PRIMARY KEY,
    student_id INT NOT NULL REFERENCES Student(student_id) ON DELETE CASCADE,
    exam_id INT NOT NULL REFERENCES Exam(exam_id) ON DELETE CASCADE,
    subject_id INT NOT NULL REFERENCES Subject(subject_id) ON DELETE CASCADE,
    marks_obtained DECIMAL(5,2) NOT NULL,
    max_marks DECIMAL(5,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(student_id, exam_id, subject_id)
);

CREATE TABLE IF NOT EXISTS Timetable (
    timetable_id SERIAL PRIMARY KEY,
    exam_id INT NOT NULL REFERENCES Exam(exam_id) ON DELETE CASCADE,
    subject_id INT NOT NULL REFERENCES Subject(subject_id) ON DELETE CASCADE,
    class_id INT NOT NULL REFERENCES Class(class_id) ON DELETE CASCADE,
    exam_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS GradingRules (
    rule_id SERIAL PRIMARY KEY,
    exam_type VARCHAR(50) NOT NULL,
    min_marks DECIMAL(5,2) NOT NULL,
    max_marks DECIMAL(5,2) NOT NULL,
    grade VARCHAR(2) NOT NULL,
    grade_point DECIMAL(3,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(exam_type, grade)
);

CREATE TABLE IF NOT EXISTS QuestionPaper (
    paper_id SERIAL PRIMARY KEY,
    subject_id INT NOT NULL REFERENCES Subject(subject_id) ON DELETE CASCADE,
    exam_id INT NOT NULL REFERENCES Exam(exam_id) ON DELETE CASCADE,
    file_path TEXT NOT NULL,
    total_marks DECIMAL(5,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ReportCard (
    report_id SERIAL PRIMARY KEY,
    student_id INT NOT NULL REFERENCES Student(student_id) ON DELETE CASCADE,
    exam_id INT NOT NULL REFERENCES Exam(exam_id) ON DELETE CASCADE,
    total_marks_obtained DECIMAL(6,2) NOT NULL,
    total_max_marks DECIMAL(6,2) NOT NULL,
    percentage DECIMAL(5,2) NOT NULL,
    grade VARCHAR(2) NOT NULL,
    rank_in_class INT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(student_id, exam_id)
);

-- Create indexes for better query performance
CREATE INDEX idx_student_class ON Student(class_id);
CREATE INDEX idx_teacher_subject ON Teacher(subject_id);
CREATE INDEX idx_marks_student ON Marks(student_id);
CREATE INDEX idx_marks_exam ON Marks(exam_id);
CREATE INDEX idx_marks_subject ON Marks(subject_id);
CREATE INDEX idx_timetable_exam ON Timetable(exam_id);
CREATE INDEX idx_timetable_class ON Timetable(class_id);
CREATE INDEX idx_report_student ON ReportCard(student_id);
CREATE INDEX idx_report_exam ON ReportCard(exam_id);

-- Add some initial data
INSERT INTO Class (name, section) VALUES 
('10', 'A'), ('10', 'B'), ('11', 'A'), ('11', 'B'), ('12', 'A'), ('12', 'B')
ON CONFLICT DO NOTHING;

INSERT INTO Subject (name, description) VALUES 
('Mathematics', 'Algebra, Geometry, and Calculus'),
('Physics', 'Mechanics, Thermodynamics, and Electromagnetism'),
('Chemistry', 'Organic, Inorganic, and Physical Chemistry'),
('Biology', 'Botany and Zoology'),
('English', 'Language and Literature'),
('Computer Science', 'Programming and Data Structures')
ON CONFLICT DO NOTHING;
