-- 데이터베이스 생성
CREATE DATABASE IF NOT EXISTS running_app;
USE running_app;

-- users 테이블
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(100) UNIQUE,
  name VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 기본 사용자 1번
INSERT INTO users (email, name)
VALUES ('junmin@example.com', '오준민')
ON DUPLICATE KEY UPDATE name = VALUES(name);

-- courses 테이블
CREATE TABLE IF NOT EXISTS courses (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  title VARCHAR(100) NOT NULL,
  type ENUM('running','cycling') NOT NULL,
  distance_km DECIMAL(6,2) NOT NULL,
  gpx_xml MEDIUMTEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_courses_users
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- course_runs 테이블
CREATE TABLE IF NOT EXISTS course_runs (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  course_id INT NOT NULL,
  run_date DATE NOT NULL,
  duration_min DECIMAL(6,2),
  memo VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_course_runs_users
    FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_course_runs_courses
    FOREIGN KEY (course_id) REFERENCES courses(id)
);
