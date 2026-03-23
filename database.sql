-- Create database
CREATE DATABASE IF NOT EXISTS evaluation_system;
USE evaluation_system;

-- Users table for authentication
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100) NOT NULL,
    role ENUM('admin', 'evaluator', 'student') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);

-- Insert only one admin user (password: admin123)
INSERT INTO users (username, email, password_hash, full_name, role) VALUES 
('admin', 'admin@eval.com', '$2a$10$O3qkV5V6O/QC7RawcBx1C.GK2YLwaI2sjyvu328BrMFgCchKYiy8G', 'System Administrator', 'admin')
ON DUPLICATE KEY UPDATE username=username;

-- Insert sample evaluator users (password: eval123)
INSERT INTO users (username, email, password_hash, full_name, role) VALUES 
('evaluator1', 'evaluator1@eval.com', '$2a$10$hrazovmq3P0EEOJbgH5TA.M7/jpZydhelz032C5DI4hTf3ZBETPri', 'John Evaluator', 'evaluator'),
('evaluator2', 'evaluator2@eval.com', '$2a$10$hrazovmq3P0EEOJbgH5TA.M7/jpZydhelz032C5DI4hTf3ZBETPri', 'Mike Evaluator', 'evaluator'),
('urmila', 'urmila123@gmail.com', '$2a$10$hrazovmq3P0EEOJbgH5TA.M7/jpZydhelz032C5DI4hTf3ZBETPri', 'Urmila Pawar', 'evaluator')
ON DUPLICATE KEY UPDATE username=username;

-- Insert sample student users (password: student123)
INSERT INTO users (username, email, password_hash, full_name, role) VALUES 
('student1', 'student1@eval.com', '$2a$10$6.3q37xIPZeXYDyfDsrOAutMiIPSeVp4mPMVaZnshuRPSPCITQrLO', 'Alice Student', 'student'),
('student2', 'student2@eval.com', '$2a$10$6.3q37xIPZeXYDyfDsrOAutMiIPSeVp4mPMVaZnshuRPSPCITQrLO', 'Bob Student', 'student')
ON DUPLICATE KEY UPDATE username=username;

-- Create indexes for better performance
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);

-- Technologies table
CREATE TABLE IF NOT EXISTS technologies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);

-- Batches table
CREATE TABLE IF NOT EXISTS batches (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    start_date DATE,
    end_date DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT TRUE
);

-- Student-Batch assignments table
CREATE TABLE IF NOT EXISTS student_batch_assignments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    batch_id INT NOT NULL,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    assigned_by INT,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_by) REFERENCES users(id) ON DELETE SET NULL,
    UNIQUE KEY unique_student_batch (student_id, batch_id)
);

-- Evaluator-Batch assignments table
CREATE TABLE IF NOT EXISTS evaluator_batch_assignments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    evaluator_id INT NOT NULL,
    batch_id INT NOT NULL,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    assigned_by INT,
    FOREIGN KEY (evaluator_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_by) REFERENCES users(id) ON DELETE SET NULL,
    UNIQUE KEY unique_evaluator_batch (evaluator_id, batch_id)
);

-- Batch-Technology assignments table
CREATE TABLE IF NOT EXISTS batch_technology_assignments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    batch_id INT NOT NULL,
    technology_id INT NOT NULL,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    assigned_by INT,
    FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE CASCADE,
    FOREIGN KEY (technology_id) REFERENCES technologies(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_by) REFERENCES users(id) ON DELETE SET NULL,
    UNIQUE KEY unique_batch_technology (batch_id, technology_id)
);

-- Student-Technology assignments table (for direct assignments)
CREATE TABLE IF NOT EXISTS student_technology_assignments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    technology_id INT NOT NULL,
    batch_id INT NOT NULL,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    assigned_by INT,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (technology_id) REFERENCES technologies(id) ON DELETE CASCADE,
    FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_by) REFERENCES users(id) ON DELETE SET NULL,
    UNIQUE KEY unique_student_technology_batch (student_id, technology_id, batch_id)
);

-- Evaluator-Technology assignments table (for specific technology assignments)
CREATE TABLE IF NOT EXISTS evaluator_technology_assignments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    evaluator_id INT NOT NULL,
    technology_id INT NOT NULL,
    batch_id INT NOT NULL,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    assigned_by INT,
    FOREIGN KEY (evaluator_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (technology_id) REFERENCES technologies(id) ON DELETE CASCADE,
    FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_by) REFERENCES users(id) ON DELETE SET NULL,
    UNIQUE KEY unique_evaluator_technology_batch (evaluator_id, technology_id, batch_id)
);

-- Insert sample technologies
INSERT INTO technologies (name, description) VALUES 
('JavaScript', 'Modern web development with JavaScript frameworks and libraries'),
('Python', 'Data science, machine learning, and backend development'),
('React', 'Frontend library for building user interfaces'),
('Node.js', 'JavaScript runtime for server-side development'),
('Database', 'SQL and NoSQL database management systems'),
('DevOps', 'Deployment, CI/CD, and infrastructure management')
ON DUPLICATE KEY UPDATE name=name;

-- Insert sample batches
INSERT INTO batches (name, description, start_date, end_date) VALUES 
('Batch 2024-Q1', 'First quarter batch for 2024', '2024-01-01', '2024-03-31'),
('Batch 2024-Q2', 'Second quarter batch for 2024', '2024-04-01', '2024-06-30'),
('Batch 2024-Q3', 'Third quarter batch for 2024', '2024-07-01', '2024-09-30'),
('Batch 2024-Q4', 'Fourth quarter batch for 2024', '2024-10-01', '2024-12-31')
ON DUPLICATE KEY UPDATE name=name;

-- Assign technologies to batches
INSERT INTO batch_technology_assignments (batch_id, technology_id) 
SELECT b.id, t.id FROM batches b, technologies t 
WHERE b.name IN ('Batch 2024-Q1', 'Batch 2024-Q2', 'Batch 2024-Q3', 'Batch 2024-Q4') 
AND t.name IN ('JavaScript', 'Python', 'React', 'Node.js')
ON DUPLICATE KEY UPDATE batch_id=batch_id, technology_id=technology_id;

-- Create indexes for performance
CREATE INDEX idx_technologies_name ON technologies(name);
CREATE INDEX idx_batches_name ON batches(name);
CREATE INDEX idx_batches_dates ON batches(start_date, end_date);
CREATE INDEX idx_student_batch_student ON student_batch_assignments(student_id);
CREATE INDEX idx_student_batch_batch ON student_batch_assignments(batch_id);
CREATE INDEX idx_evaluator_batch_evaluator ON evaluator_batch_assignments(evaluator_id);
CREATE INDEX idx_evaluator_batch_batch ON evaluator_batch_assignments(batch_id);

-- Assign students to batches (sample data)
INSERT INTO student_batch_assignments (student_id, batch_id, assigned_by) 
SELECT u.id, b.id, 1 
FROM users u, batches b 
WHERE u.username IN ('student1', 'student2', 'ishu') 
AND b.name IN ('Batch 2024-Q1', 'Batch 2024-Q2')
ON DUPLICATE KEY UPDATE student_id=student_id, batch_id=batch_id;

-- Assign technologies to students within batches (sample data)
INSERT INTO student_technology_assignments (student_id, technology_id, batch_id, assigned_by)
SELECT DISTINCT u.id, t.id, b.id, 1
FROM users u 
CROSS JOIN technologies t 
CROSS JOIN batches b
WHERE u.username IN ('student1', 'student2', 'ishu') 
AND t.name IN ('JavaScript', 'Python', 'React')
AND b.name IN ('Batch 2024-Q1', 'Batch 2024-Q2')
AND EXISTS (
    SELECT 1 FROM student_batch_assignments sba 
    WHERE sba.student_id = u.id AND sba.batch_id = b.id
)
ON DUPLICATE KEY UPDATE student_id=student_id, technology_id=technology_id, batch_id=batch_id;

-- Assign evaluators to batches (sample data)
INSERT INTO evaluator_batch_assignments (evaluator_id, batch_id, assigned_by)
SELECT u.id, b.id, 1
FROM users u, batches b
WHERE u.username IN ('evaluator1', 'evaluator2', 'urmila')
AND b.name IN ('Batch 2024-Q1', 'Batch 2024-Q2')
ON DUPLICATE KEY UPDATE evaluator_id=evaluator_id, batch_id=batch_id;

-- Assign evaluators to technologies (sample data)
INSERT INTO evaluator_technology_assignments (evaluator_id, technology_id, batch_id, assigned_by)
SELECT u.id, t.id, b.id, 1
FROM users u, technologies t, batches b
WHERE u.username IN ('evaluator1', 'evaluator2', 'urmila')
AND t.name IN ('JavaScript', 'Python', 'React')
AND b.name IN ('Batch 2024-Q1', 'Batch 2024-Q2')
AND EXISTS (
    SELECT 1 FROM evaluator_batch_assignments eba 
    WHERE eba.evaluator_id = u.id AND eba.batch_id = b.id
)
ON DUPLICATE KEY UPDATE evaluator_id=evaluator_id, technology_id=technology_id, batch_id=batch_id;

-- Evaluation Types table
CREATE TABLE IF NOT EXISTS evaluation_types (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(50),
    color VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by INT,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Evaluation Rounds table
CREATE TABLE IF NOT EXISTS evaluation_rounds (
    id INT AUTO_INCREMENT PRIMARY KEY,
    evaluation_type_id INT NOT NULL,
    round_number INT NOT NULL,
    round_name VARCHAR(200) NOT NULL,
    description TEXT,
    start_date DATE,
    end_date DATE,
    status ENUM('Active', 'Inactive', 'Upcoming', 'Completed') DEFAULT 'Active',
    max_score DECIMAL(5,2) DEFAULT 100,
    pass_score DECIMAL(5,2) DEFAULT 60,
    duration_minutes INT DEFAULT 60,
    instructions TEXT,
    is_mandatory BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by INT,
    FOREIGN KEY (evaluation_type_id) REFERENCES evaluation_types(id) ON DELETE CASCADE,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    UNIQUE KEY unique_round_number (evaluation_type_id, round_number)
);

-- Evaluator-Round Assignments table
CREATE TABLE IF NOT EXISTS evaluator_round_assignments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    evaluator_id INT NOT NULL,
    evaluation_round_id INT NOT NULL,
    batch_id INT,
    assigned_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    assigned_by INT,
    is_active BOOLEAN DEFAULT TRUE,
    FOREIGN KEY (evaluator_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (evaluation_round_id) REFERENCES evaluation_rounds(id) ON DELETE CASCADE,
    FOREIGN KEY (batch_id) REFERENCES batches(id) ON DELETE SET NULL,
    FOREIGN KEY (assigned_by) REFERENCES users(id) ON DELETE SET NULL,
    UNIQUE KEY unique_assignment (evaluator_id, evaluation_round_id, batch_id)
);

-- Insert sample evaluation types
INSERT INTO evaluation_types (name, description, icon, color, is_active, created_by) VALUES
('Technical Screening', 'Initial technical assessment round', '💻', '#007bff', 1, 1),
('Coding Round', 'Hands-on coding assessment', '🔧', '#28a745', 1, 1),
('Final Interview', 'Final interview with hiring manager', '👥', '#ffc107', 1, 1)
ON DUPLICATE KEY UPDATE name=name;

-- Insert sample evaluation rounds
INSERT INTO evaluation_rounds (
    evaluation_type_id, round_number, round_name, description,
    start_date, end_date, status, max_score, pass_score,
    duration_minutes, instructions, is_mandatory, created_by
) VALUES
(1, 1, 'Technical Screening Round 1', 'Initial technical skills assessment',
 '2024-01-01', '2024-12-31', 'Active', 100, 60, 90,
 'Complete technical assessment within 90 minutes', 1, 1),
(2, 1, 'Coding Round 1', 'Hands-on coding challenge',
 '2024-01-01', '2024-12-31', 'Active', 100, 70, 120,
 'Complete coding tasks within 2 hours', 1, 1),
(3, 1, 'Final Interview Round 1', 'Final interview round',
 '2024-01-01', '2024-12-31', 'Active', 100, 75, 60,
 'Face-to-face interview with panel', 1, 1)
ON DUPLICATE KEY UPDATE round_name=round_name;

-- Create indexes for evaluation tables
CREATE INDEX idx_evaluation_types_name ON evaluation_types(name);
CREATE INDEX idx_evaluation_rounds_type ON evaluation_rounds(evaluation_type_id);
CREATE INDEX idx_evaluation_rounds_status ON evaluation_rounds(status);
CREATE INDEX idx_evaluator_round_evaluator ON evaluator_round_assignments(evaluator_id);
CREATE INDEX idx_evaluator_round_round ON evaluator_round_assignments(evaluation_round_id);
CREATE INDEX idx_evaluator_round_batch ON evaluator_round_assignments(batch_id);

-- Evaluations table (for storing actual evaluation results)
CREATE TABLE IF NOT EXISTS evaluations (
    id INT AUTO_INCREMENT PRIMARY KEY,
    student_id INT NOT NULL,
    evaluator_id INT NOT NULL,
    evaluation_round_id INT NOT NULL,
    technology_id INT,
    score DECIMAL(5,2) DEFAULT 0,
    feedback TEXT,
    status ENUM('Pending', 'In Progress', 'Completed', 'Submitted') DEFAULT 'Pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (evaluator_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (evaluation_round_id) REFERENCES evaluation_rounds(id) ON DELETE CASCADE,
    FOREIGN KEY (technology_id) REFERENCES technologies(id) ON DELETE SET NULL
);

