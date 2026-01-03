-- Add Batch table
CREATE TABLE IF NOT EXISTS Batch (
    batch_id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT valid_dates CHECK (end_date > start_date)
);

-- Add Topic table (needs to come before Lecture since Lecture references it)
CREATE TABLE IF NOT EXISTS Topic (
    topic_id SERIAL PRIMARY KEY,
    subject_id INTEGER NOT NULL REFERENCES Subject(subject_id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_topic_name_per_subject UNIQUE (subject_id, name)
);

-- Add Lecture table
CREATE TABLE IF NOT EXISTS Lecture (
    lecture_id SERIAL PRIMARY KEY,
    batch_id INTEGER NOT NULL REFERENCES Batch(batch_id) ON DELETE CASCADE,
    subject_id INTEGER NOT NULL REFERENCES Subject(subject_id) ON DELETE CASCADE,
    topic_id INTEGER REFERENCES Topic(topic_id) ON DELETE SET NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    lecture_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    status VARCHAR(20) DEFAULT 'scheduled' CHECK (status IN ('scheduled', 'completed', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT valid_lecture_time CHECK (end_time > start_time)
);

-- Create indexes for better query performance
CREATE INDEX idx_lecture_batch_id ON Lecture(batch_id);
CREATE INDEX idx_lecture_subject_id ON Lecture(subject_id);
CREATE INDEX idx_lecture_topic_id ON Lecture(topic_id);
CREATE INDEX idx_lecture_date ON Lecture(lecture_date);
CREATE INDEX idx_batch_dates ON Batch(start_date, end_date);

-- Add function to update updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers to update timestamps
CREATE TRIGGER update_batch_updated_at
BEFORE UPDATE ON Batch
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_topic_updated_at
BEFORE UPDATE ON Topic
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_lecture_updated_at
BEFORE UPDATE ON Lecture
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add comments for documentation
COMMENT ON TABLE Batch IS 'Stores information about academic batches or terms';
COMMENT ON TABLE Topic IS 'Stores topics within subjects that can be covered in lectures';
COMMENT ON TABLE Lecture IS 'Stores information about scheduled lectures, including their topics and timing';

-- Add sample data for testing
INSERT INTO Batch (name, start_date, end_date, description, is_active) VALUES 
('2023-2024', '2023-06-01', '2024-05-31', 'Academic Year 2023-2024', true),
('2024-2025', '2024-06-01', '2025-05-31', 'Academic Year 2024-2025', true);

-- Note: Subject data should be inserted first in the initial schema
-- Then we can add topics for those subjects
INSERT INTO Topic (subject_id, name, description) VALUES
(1, 'Introduction to Programming', 'Basic programming concepts and logic'),
(1, 'Data Structures', 'Arrays, Linked Lists, Stacks, Queues, etc.'),
(2, 'Thermodynamics', 'Laws of thermodynamics and their applications');

-- Add some sample lectures (assuming batch_id 1 and subject_id 1 exist)
INSERT INTO Lecture (batch_id, subject_id, topic_id, title, description, lecture_date, start_time, end_time, status) VALUES
(1, 1, 1, 'Intro to Programming', 'First programming lecture', CURRENT_DATE, '09:00:00', '10:30:00', 'scheduled'),
(1, 1, 2, 'Arrays and Lists', 'Understanding basic data structures', CURRENT_DATE + 1, '09:00:00', '10:30:00', 'scheduled'),
(1, 2, 3, 'First Law of Thermodynamics', 'Energy conservation', CURRENT_DATE + 2, '11:00:00', '12:30:00', 'scheduled');
