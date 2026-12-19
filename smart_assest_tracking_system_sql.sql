CREATE DATABASE smart_asset_db;
SHOW DATABASES;
USE smart_asset_db;



-- 1. Employees Table
CREATE TABLE employees (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    department VARCHAR(100) NOT NULL,
    designation VARCHAR(100) NOT NULL,
    phone VARCHAR(15)
);

-- 2. Assets Table
CREATE TABLE assets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    asset_name VARCHAR(100) NOT NULL,
    asset_type VARCHAR(100) NOT NULL,
    brand VARCHAR(100),
    serial_number VARCHAR(100) NOT NULL UNIQUE,
    status VARCHAR(50) DEFAULT 'Available'
);

-- 3. Users Table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    hashed_password VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'employee'
);

-- 4. Asset Assignments Table
CREATE TABLE asset_assignments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    employee_id INT NOT NULL,
    asset_id INT NOT NULL,
    assigned_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    returned_at DATETIME NULL,
    status VARCHAR(50) DEFAULT 'Assigned',

    FOREIGN KEY (employee_id) REFERENCES employees(id),
    FOREIGN KEY (asset_id) REFERENCES assets(id)
);

-- 5. Maintenance Table
CREATE TABLE maintenance (
    id INT AUTO_INCREMENT PRIMARY KEY,
    asset_id INT NOT NULL,
    issue_description VARCHAR(500) NOT NULL,
    maintenance_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    status VARCHAR(50) DEFAULT 'Pending',

    FOREIGN KEY (asset_id) REFERENCES assets(id)
);

-- Verify tables
SHOW TABLES;

select * from employees;
select * from assets;
select * from maintenance;
select * from users;
select * from asset_assignments;

SELECT id, name, email, role
FROM users;