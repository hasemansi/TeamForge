DROP DATABASE IF EXISTS teamforge;
CREATE DATABASE teamforge CHARACTER SET utf8mb4;
USE teamforge;
CREATE TABLE users (id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(100) NOT NULL, email VARCHAR(150) NOT NULL UNIQUE,
 password_hash VARCHAR(100) NOT NULL, role VARCHAR(10) NOT NULL, bio VARCHAR(500), availability VARCHAR(50),
 enabled BOOLEAN NOT NULL DEFAULT TRUE, token_version INT NOT NULL DEFAULT 0);
CREATE TABLE skills (id BIGINT AUTO_INCREMENT PRIMARY KEY, name VARCHAR(60) NOT NULL UNIQUE);
CREATE TABLE user_skills (user_id BIGINT, skill_id BIGINT, PRIMARY KEY(user_id,skill_id),
 FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE, FOREIGN KEY(skill_id) REFERENCES skills(id) ON DELETE CASCADE);
CREATE TABLE projects (id BIGINT AUTO_INCREMENT PRIMARY KEY, owner_id BIGINT NOT NULL, title VARCHAR(150) NOT NULL,
 description VARCHAR(2000), status VARCHAR(20) NOT NULL DEFAULT 'OPEN', FOREIGN KEY(owner_id) REFERENCES users(id) ON DELETE CASCADE);
CREATE TABLE project_skills (project_id BIGINT, skill_id BIGINT, PRIMARY KEY(project_id,skill_id),
 FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE, FOREIGN KEY(skill_id) REFERENCES skills(id) ON DELETE CASCADE);
CREATE TABLE project_members (project_id BIGINT, user_id BIGINT, PRIMARY KEY(project_id,user_id),
 FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE, FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE);
CREATE TABLE join_requests (id BIGINT AUTO_INCREMENT PRIMARY KEY, project_id BIGINT NOT NULL, user_id BIGINT NOT NULL,
 status VARCHAR(10) NOT NULL DEFAULT 'PENDING', message VARCHAR(500), UNIQUE(project_id,user_id),
 FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE, FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE);
CREATE TABLE tasks (id BIGINT AUTO_INCREMENT PRIMARY KEY, project_id BIGINT NOT NULL, assignee_id BIGINT, title VARCHAR(150) NOT NULL,
 description VARCHAR(1000), status VARCHAR(15) NOT NULL DEFAULT 'TODO', due_date DATE,
 FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE, FOREIGN KEY(assignee_id) REFERENCES users(id) ON DELETE SET NULL);
CREATE TABLE notifications (id BIGINT AUTO_INCREMENT PRIMARY KEY, user_id BIGINT NOT NULL, project_id BIGINT,
 type VARCHAR(20) NOT NULL, message VARCHAR(500) NOT NULL, is_read BOOLEAN NOT NULL DEFAULT FALSE,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE,
 FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE SET NULL);
CREATE TABLE project_messages (id BIGINT AUTO_INCREMENT PRIMARY KEY, project_id BIGINT NOT NULL, sender_id BIGINT NOT NULL,
 content VARCHAR(2000) NOT NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE,
 FOREIGN KEY(sender_id) REFERENCES users(id) ON DELETE CASCADE);
CREATE TABLE milestones (id BIGINT AUTO_INCREMENT PRIMARY KEY, project_id BIGINT NOT NULL, title VARCHAR(150) NOT NULL,
 description VARCHAR(1000), due_date DATE NOT NULL, status VARCHAR(15) NOT NULL DEFAULT 'OPEN',
 FOREIGN KEY(project_id) REFERENCES projects(id) ON DELETE CASCADE);

INSERT INTO users (id,name,email,password_hash,role,bio,availability) VALUES
 (1,'Admin','admin@teamforge.dev','$2b$10$02wzvhdqqgt0B03Xz8k09OMq5iyphrv7dHEfVdgM37AvUVyfiGeaO','ADMIN','Platform admin','Weekdays'),
 (2,'Priya Shah','owner@teamforge.dev','$2b$10$02wzvhdqqgt0B03Xz8k09OMq5iyphrv7dHEfVdgM37AvUVyfiGeaO','OWNER','Product builder','Evenings'),
 (3,'Arjun Rao','member@teamforge.dev','$2b$10$02wzvhdqqgt0B03Xz8k09OMq5iyphrv7dHEfVdgM37AvUVyfiGeaO','MEMBER','Frontend developer','Weekends');
INSERT INTO skills VALUES (1,'Java'),(2,'Spring Boot'),(3,'React'),(4,'MySQL'),(5,'UI Design');
INSERT INTO user_skills VALUES (2,1),(2,4),(3,3),(3,5);
INSERT INTO projects (id,owner_id,title,description) VALUES (1,2,'Campus Ride Share','Match students travelling the same route.');
INSERT INTO project_skills VALUES (1,2),(1,3);
INSERT INTO project_members VALUES (1,2);
INSERT INTO join_requests (project_id,user_id,message) VALUES (1,3,'I can build the React screens.');
INSERT INTO tasks (project_id,assignee_id,title,status) VALUES (1,2,'Design database','DONE'),(1,2,'Build ride search API','IN_PROGRESS'),(1,NULL,'Create landing page','TODO');
