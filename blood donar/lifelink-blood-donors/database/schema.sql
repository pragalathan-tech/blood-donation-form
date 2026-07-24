-- ============================================================
-- LifeLink Blood Donors - Database Schema
-- Database: MySQL 8.0+
-- ============================================================

CREATE DATABASE IF NOT EXISTS blood_donor_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE blood_donor_db;

-- ------------------------------------------------------------
-- Table: donors
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS donors (
  id                    INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name             VARCHAR(100)      NOT NULL,
  date_of_birth         DATE              NOT NULL,
  gender                ENUM('Male', 'Female', 'Other') NOT NULL,
  blood_group           ENUM('A+','A-','B+','B-','AB+','AB-','O+','O-') NOT NULL,
  mobile_number         VARCHAR(15)       NOT NULL,
  email                 VARCHAR(150)      NOT NULL,
  city                  VARCHAR(100)      NOT NULL,
  area                  VARCHAR(150)      NULL,
  last_donation_date    DATE              NULL,
  availability_status   ENUM('Available','Not Available') NOT NULL DEFAULT 'Available',
  emergency_contact     VARCHAR(15)       NOT NULL,
  consent               TINYINT(1)        NOT NULL DEFAULT 0,
  created_at            TIMESTAMP         NOT NULL DEFAULT CURRENT_TIMESTAMP,

  -- Prevent the same person from registering twice with the same number
  CONSTRAINT uq_mobile_number UNIQUE (mobile_number),

  -- Basic sanity constraints (MySQL 8.0.16+ enforces CHECK constraints)
  CONSTRAINT chk_consent CHECK (consent IN (0,1)),
  CONSTRAINT chk_mobile_not_emergency CHECK (mobile_number <> emergency_contact)
);

-- Helpful indexes for common lookups
CREATE INDEX idx_blood_group ON donors (blood_group);
CREATE INDEX idx_city ON donors (city);
CREATE INDEX idx_availability ON donors (availability_status);

-- ------------------------------------------------------------
-- Sample sanity check query
-- ------------------------------------------------------------
-- SELECT * FROM donors ORDER BY created_at DESC;
