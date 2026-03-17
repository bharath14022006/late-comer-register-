-- LATE COMER MANAGEMENT SYSTEM - MYSQL DATABASE SCHEMA
-- This SQL schema is for MySQL database.

-- Create database if not exists
CREATE DATABASE IF NOT EXISTS late_comer_db;
USE late_comer_db;

-- 1. Table: users
-- Purpose: Authentication and Role-Based Access Control (RBAC)
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'STAFF',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default admin user (username: admin, password: password123)
-- Note: In production, use hashed passwords
INSERT INTO users (username, password, role) 
VALUES ('admin', 'password123', 'ADMIN')
ON DUPLICATE KEY UPDATE username = username;

-- Insert default staff user for testing
INSERT INTO users (username, password, role) 
VALUES ('security', 'security123', 'STAFF')
ON DUPLICATE KEY UPDATE username = username;

-- 2. Table: entries
-- Purpose: Logging and tracking student tardiness records
CREATE TABLE IF NOT EXISTS entries (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    roll_no VARCHAR(20) NOT NULL,
    dept VARCHAR(50),
    year VARCHAR(20),
    class_name VARCHAR(10),
    transport VARCHAR(50),
    reason TEXT,
    entry_time DATETIME DEFAULT CURRENT_TIMESTAMP,
    entry_date DATE,
    recorded_by VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Table: departments
-- Purpose: Managing departments (added by admin)
CREATE TABLE IF NOT EXISTS departments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    code VARCHAR(20) NOT NULL UNIQUE,
    description VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default departments
INSERT INTO departments (name, code, description) VALUES 
('Computer Science', 'CS', 'Department of Computer Science'),
('Mechanical Engineering', 'ME', 'Department of Mechanical Engineering'),
('Electrical Engineering', 'EE', 'Department of Electrical Engineering'),
('Civil Engineering', 'CE', 'Department of Civil Engineering'),
('Information Technology', 'IT', 'Department of Information Technology')
ON DUPLICATE KEY UPDATE name = name;
