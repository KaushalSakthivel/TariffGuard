CREATE DATABASE IF NOT EXISTS tariffguard_db;
USE tariffguard_db;

CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('ENGINEER', 'AUDITOR') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE equipment (
    id INT AUTO_INCREMENT PRIMARY KEY,
    equipment_name VARCHAR(100) NOT NULL,
    zone_name VARCHAR(100) NOT NULL,
    rated_power_kw DOUBLE NOT NULL,
    operating_hours_per_day DOUBLE NOT NULL,
    baseline_pf DOUBLE NOT NULL,
    created_by INT,
    FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE TABLE load_audits (
    id INT AUTO_INCREMENT PRIMARY KEY,
    audit_month VARCHAR(20) NOT NULL,
    total_active_power_kw DOUBLE NOT NULL,
    measured_pf DOUBLE NOT NULL,
    target_pf DOUBLE NOT NULL,
    required_capacitor_kvar DOUBLE NOT NULL,
    estimated_penalty_inr DOUBLE NOT NULL,
    estimated_savings_inr DOUBLE NOT NULL,
    audited_by INT,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (audited_by) REFERENCES users(id)
);