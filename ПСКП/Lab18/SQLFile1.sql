-- =============================================
-- SWITCH TO MASTER AND CLOSE CONNECTIONS
-- =============================================

USE master;
GO

-- Force close all connections to the database
IF EXISTS (SELECT name FROM sys.databases WHERE name = N'HRManagementSystem')
BEGIN
    ALTER DATABASE HRManagementSystem SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE HRManagementSystem;
END
GO

-- Create database
CREATE DATABASE HRManagementSystem;
GO

USE HRManagementSystem;
GO

-- =============================================
-- 1. CREATE TABLES WITHOUT FOREIGN KEYS
-- =============================================

-- Users table
CREATE TABLE Users (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Email NVARCHAR(100) NOT NULL UNIQUE,
    PasswordHash NVARCHAR(255) NOT NULL,
    FirstName NVARCHAR(50) NOT NULL,
    LastName NVARCHAR(50) NOT NULL,
    Patronymic NVARCHAR(50) NULL,
    Phone NVARCHAR(20) NULL,
    BirthDate DATE NULL,
    Role NVARCHAR(30) DEFAULT 'User',
    CreatedAt DATETIME2 DEFAULT GETDATE(),
    UpdatedAt DATETIME2 NULL,
    LastLogin DATETIME2 NULL,
    IsActive BIT DEFAULT 1
);
GO

-- Departments table (temporary, without HeadId foreign key)
CREATE TABLE Departments (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Name NVARCHAR(100) NOT NULL,
    Code NVARCHAR(20) NULL,
    ParentDepartmentId INT NULL,
    HeadId INT NULL,
    Budget DECIMAL(15,2) NULL,
    Description NVARCHAR(500) NULL,
    Hierarchy HIERARCHYID NULL
);
GO

-- Positions table
CREATE TABLE Positions (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    Title NVARCHAR(100) NOT NULL,
    DepartmentId INT NULL,
    Requirements NVARCHAR(MAX) NULL,
    SalaryRangeMin DECIMAL(12,2) NULL,
    SalaryRangeMax DECIMAL(12,2) NULL,
    IsVacant BIT DEFAULT 1
);
GO

-- Employees table (temporary, without foreign keys)
CREATE TABLE Employees (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    UserId INT NOT NULL,
    DepartmentId INT NULL,
    PositionId INT NULL,
    HireDate DATE NOT NULL,
    EmploymentType NVARCHAR(50) NULL,
    Salary DECIMAL(12,2) NULL,
    EmployeeNumber NVARCHAR(20) UNIQUE
);
GO

-- Candidates table
CREATE TABLE Candidates (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    FirstName NVARCHAR(50) NOT NULL,
    LastName NVARCHAR(50) NOT NULL,
    Email NVARCHAR(100) NOT NULL,
    Phone NVARCHAR(20) NULL,
    ResumeFilePath NVARCHAR(500) NULL,
    CreatedAt DATETIME2 DEFAULT GETDATE()
);
GO

-- Vacancies table
CREATE TABLE Vacancies (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    PositionId INT NOT NULL,
    Status NVARCHAR(50) DEFAULT 'Open',
    OpenDate DATE DEFAULT GETDATE(),
    CloseDate DATE NULL,
    SalaryRange NVARCHAR(100) NULL,
    Requirements NVARCHAR(MAX) NULL,
    Benefits NVARCHAR(MAX) NULL,
    CandidatesCount INT DEFAULT 0
);
GO

-- LeaveRequests table
CREATE TABLE LeaveRequests (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    EmployeeId INT NOT NULL,
    LeaveType NVARCHAR(50) NOT NULL,
    StartDate DATE NOT NULL,
    EndDate DATE NOT NULL,
    DaysCount INT NULL,
    Status NVARCHAR(30) DEFAULT 'Pending',
    Comment NVARCHAR(500) NULL,
    CreatedAt DATETIME2 DEFAULT GETDATE()
);
GO

-- Interviews table
CREATE TABLE Interviews (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    CandidateId INT NOT NULL,
    VacancyId INT NOT NULL,
    InterviewId INT NULL,
    DateTime DATETIME2 NOT NULL,
    Duration INT NULL,
    Format NVARCHAR(50) NULL,
    Feedback NVARCHAR(MAX) NULL,
    Rating INT NULL,
    Status NVARCHAR(50) DEFAULT 'Scheduled'
);
GO

-- Documents table
CREATE TABLE Documents (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    EmployeeId INT NOT NULL,
    DocumentType NVARCHAR(50) NOT NULL,
    FilePath NVARCHAR(500) NOT NULL,
    FileName NVARCHAR(200) NOT NULL,
    MimeType NVARCHAR(100) NULL,
    UploadedAt DATETIME2 DEFAULT GETDATE(),
    ExpiresAt DATE NULL,
    IsVerified BIT DEFAULT 0
);
GO

-- EmployeeHistory table
CREATE TABLE EmployeeHistory (
    Id INT IDENTITY(1,1) PRIMARY KEY,
    EmployeeId INT NOT NULL,
    ChangeType NVARCHAR(50) NOT NULL,
    OldValue NVARCHAR(MAX) NULL,
    NewValue NVARCHAR(MAX) NULL,
    ChangedBy INT NULL,
    ChangedAt DATETIME2 DEFAULT GETDATE(),
    Reason NVARCHAR(500) NULL
);
GO

-- =============================================
-- 2. ADD FOREIGN KEYS
-- =============================================

-- Foreign keys for Departments
ALTER TABLE Departments ADD CONSTRAINT FK_Departments_ParentDepartment 
    FOREIGN KEY (ParentDepartmentId) REFERENCES Departments(Id);
GO

-- Foreign keys for Positions
ALTER TABLE Positions ADD CONSTRAINT FK_Positions_Department 
    FOREIGN KEY (DepartmentId) REFERENCES Departments(Id);
GO

-- Foreign keys for Employees
ALTER TABLE Employees ADD CONSTRAINT FK_Employees_User 
    FOREIGN KEY (UserId) REFERENCES Users(Id);
GO

ALTER TABLE Employees ADD CONSTRAINT FK_Employees_Department 
    FOREIGN KEY (DepartmentId) REFERENCES Departments(Id);
GO

ALTER TABLE Employees ADD CONSTRAINT FK_Employees_Position 
    FOREIGN KEY (PositionId) REFERENCES Positions(Id);
GO

-- Foreign key for Departments.HeadId (after Employees created)
ALTER TABLE Departments ADD CONSTRAINT FK_Departments_Head 
    FOREIGN KEY (HeadId) REFERENCES Employees(Id);
GO

-- Foreign keys for Vacancies
ALTER TABLE Vacancies ADD CONSTRAINT FK_Vacancies_Position 
    FOREIGN KEY (PositionId) REFERENCES Positions(Id);
GO

-- Foreign keys for LeaveRequests
ALTER TABLE LeaveRequests ADD CONSTRAINT FK_LeaveRequests_Employee 
    FOREIGN KEY (EmployeeId) REFERENCES Employees(Id);
GO

ALTER TABLE LeaveRequests ADD CONSTRAINT CK_LeaveRequests_Dates 
    CHECK (StartDate <= EndDate);
GO

-- Foreign keys for Interviews
ALTER TABLE Interviews ADD CONSTRAINT FK_Interviews_Candidate 
    FOREIGN KEY (CandidateId) REFERENCES Candidates(Id);
GO

ALTER TABLE Interviews ADD CONSTRAINT FK_Interviews_Vacancy 
    FOREIGN KEY (VacancyId) REFERENCES Vacancies(Id);
GO

ALTER TABLE Interviews ADD CONSTRAINT FK_Interviews_ParentInterview 
    FOREIGN KEY (InterviewId) REFERENCES Interviews(Id);
GO

ALTER TABLE Interviews ADD CONSTRAINT CK_Interviews_Rating 
    CHECK (Rating >= 1 AND Rating <= 5);
GO

-- Foreign keys for Documents
ALTER TABLE Documents ADD CONSTRAINT FK_Documents_Employee 
    FOREIGN KEY (EmployeeId) REFERENCES Employees(Id);
GO

-- Foreign keys for EmployeeHistory
ALTER TABLE EmployeeHistory ADD CONSTRAINT FK_EmployeeHistory_Employee 
    FOREIGN KEY (EmployeeId) REFERENCES Employees(Id);
GO

ALTER TABLE EmployeeHistory ADD CONSTRAINT FK_EmployeeHistory_ChangedBy 
    FOREIGN KEY (ChangedBy) REFERENCES Employees(Id);
GO

-- =============================================
-- 3. CREATE INDEXES
-- =============================================

-- Indexes for Users table
CREATE INDEX IX_Users_Email ON Users(Email);
CREATE INDEX IX_Users_Role ON Users(Role);

-- Indexes for Employees table
CREATE INDEX IX_Employees_UserId ON Employees(UserId);
CREATE INDEX IX_Employees_DepartmentId ON Employees(DepartmentId);
CREATE INDEX IX_Employees_PositionId ON Employees(PositionId);

-- Indexes for Departments table
CREATE INDEX IX_Departments_ParentDepartmentId ON Departments(ParentDepartmentId);
CREATE INDEX IX_Departments_HeadId ON Departments(HeadId);

-- Indexes for Positions table
CREATE INDEX IX_Positions_DepartmentId ON Positions(DepartmentId);

-- Indexes for Vacancies table
CREATE INDEX IX_Vacancies_PositionId ON Vacancies(PositionId);

-- Indexes for Candidates table
CREATE INDEX IX_Candidates_Email ON Candidates(Email);

-- Indexes for Interviews table
CREATE INDEX IX_Interviews_CandidateId ON Interviews(CandidateId);
CREATE INDEX IX_Interviews_VacancyId ON Interviews(VacancyId);

-- Indexes for LeaveRequests table
CREATE INDEX IX_LeaveRequests_EmployeeId ON LeaveRequests(EmployeeId);

-- Indexes for Documents table
CREATE INDEX IX_Documents_EmployeeId ON Documents(EmployeeId);

-- Indexes for EmployeeHistory table
CREATE INDEX IX_EmployeeHistory_EmployeeId ON EmployeeHistory(EmployeeId);
GO

-- =============================================
-- 4. CREATE VIEWS
-- =============================================

-- View_VacancyDetails
CREATE VIEW View_VacancyDetails AS
SELECT 
    v.Id AS VacancyId,
    v.Status,
    v.OpenDate,
    v.CloseDate,
    v.SalaryRange,
    v.Requirements,
    v.Benefits,
    v.CandidatesCount,
    p.Id AS PositionId,
    p.Title AS PositionTitle,
    p.SalaryRangeMin,
    p.SalaryRangeMax,
    d.Id AS DepartmentId,
    d.Name AS DepartmentName
FROM Vacancies v
INNER JOIN Positions p ON v.PositionId = p.Id
LEFT JOIN Departments d ON p.DepartmentId = d.Id;
GO

-- View_EmployeeDetails
CREATE VIEW View_EmployeeDetails AS
SELECT 
    e.Id AS EmployeeId,
    e.HireDate,
    e.EmploymentType,
    e.Salary,
    e.EmployeeNumber,
    u.Id AS UserId,
    u.Email,
    u.FirstName,
    u.LastName,
    u.Patronymic,
    u.Phone,
    u.BirthDate,
    u.Role,
    p.Id AS PositionId,
    p.Title AS PositionTitle,
    d.Id AS DepartmentId,
    d.Name AS DepartmentName
FROM Employees e
INNER JOIN Users u ON e.UserId = u.Id
LEFT JOIN Positions p ON e.PositionId = p.Id
LEFT JOIN Departments d ON e.DepartmentId = d.Id;
GO

-- View_CandidateInterviews
CREATE VIEW View_CandidateInterviews AS
SELECT 
    c.Id AS CandidateId,
    c.FirstName,
    c.LastName,
    c.Email,
    c.Phone,
    i.Id AS InterviewId,
    i.DateTime,
    i.Duration,
    i.Format,
    i.Feedback,
    i.Rating,
    i.Status AS InterviewStatus,
    v.Id AS VacancyId,
    v.Status AS VacancyStatus,
    p.Title AS PositionTitle
FROM Candidates c
INNER JOIN Interviews i ON c.Id = i.CandidateId
INNER JOIN Vacancies v ON i.VacancyId = v.Id
INNER JOIN Positions p ON v.PositionId = p.Id;
GO

-- View_LeaveRequestsDetails
CREATE VIEW View_LeaveRequestsDetails AS
SELECT 
    lr.Id AS RequestId,
    lr.LeaveType,
    lr.StartDate,
    lr.EndDate,
    lr.DaysCount,
    lr.Status,
    lr.Comment,
    lr.CreatedAt,
    e.Id AS EmployeeId,
    e.EmployeeNumber,
    u.FirstName,
    u.LastName,
    u.Email
FROM LeaveRequests lr
INNER JOIN Employees e ON lr.EmployeeId = e.Id
INNER JOIN Users u ON e.UserId = u.Id;
GO

-- View_DocumentsDetails
CREATE VIEW View_DocumentsDetails AS
SELECT 
    d.Id AS DocumentId,
    d.DocumentType,
    d.FilePath,
    d.FileName,
    d.MimeType,
    d.UploadedAt,
    d.ExpiresAt,
    d.IsVerified,
    e.Id AS EmployeeId,
    e.EmployeeNumber,
    u.FirstName,
    u.LastName,
    u.Email
FROM Documents d
INNER JOIN Employees e ON d.EmployeeId = e.Id
INNER JOIN Users u ON e.UserId = u.Id;
GO

-- =============================================
-- 5. INSERT TEST DATA (FIXED VERSION)
-- =============================================

-- Insert users
INSERT INTO Users (Email, PasswordHash, FirstName, LastName, Patronymic, Phone, BirthDate, Role)
VALUES 
    ('ivanov@company.com', 'hash123', 'Ivan', 'Ivanov', 'Petrovich', '+375291234567', '1985-05-15', 'Manager'),
    ('petrov@company.com', 'hash456', 'Petr', 'Petrov', 'Sergeevich', '+375292345678', '1990-08-20', 'Employee'),
    ('sidorov@company.com', 'hash789', 'Sidor', 'Sidorov', 'Alekseevich', '+375293456789', '1988-03-10', 'Employee'),
    ('admin@company.com', 'admin123', 'Admin', 'Adminov', NULL, '+375294567890', '1980-01-01', 'Admin');
GO

-- Insert root department
INSERT INTO Departments (Name, Code, Description) 
VALUES ('Head Office', 'HQ', 'Main company office');
GO

-- Update hierarchy field for root node
UPDATE Departments 
SET Hierarchy = hierarchyid::GetRoot() 
WHERE Name = 'Head Office';
GO

-- Insert child departments
DECLARE @RootHierarchy hierarchyid;
SELECT @RootHierarchy = Hierarchy FROM Departments WHERE Name = 'Head Office';

INSERT INTO Departments (Name, Code, ParentDepartmentId, Description, Hierarchy) 
VALUES ('IT Department', 'IT', 
        (SELECT Id FROM Departments WHERE Name = 'Head Office'),
        'Information Technology',
        @RootHierarchy.GetDescendant(NULL, NULL));
        
INSERT INTO Departments (Name, Code, ParentDepartmentId, Description, Hierarchy) 
VALUES ('HR Department', 'HR', 
        (SELECT Id FROM Departments WHERE Name = 'Head Office'),
        'Human Resources',
        @RootHierarchy.GetDescendant(
            (SELECT Hierarchy FROM Departments WHERE Name = 'IT Department'),
            NULL));
        
INSERT INTO Departments (Name, Code, ParentDepartmentId, Description, Hierarchy) 
VALUES ('Finance Department', 'FIN', 
        (SELECT Id FROM Departments WHERE Name = 'Head Office'),
        'Finance and Accounting',
        @RootHierarchy.GetDescendant(
            (SELECT Hierarchy FROM Departments WHERE Name = 'HR Department'),
            NULL));
GO

-- Add subdepartments of IT department
DECLARE @ITHierarchy hierarchyid;
SELECT @ITHierarchy = Hierarchy FROM Departments WHERE Name = 'IT Department';

INSERT INTO Departments (Name, Code, ParentDepartmentId, Description, Hierarchy) 
VALUES ('Software Development', 'DEV', 
        (SELECT Id FROM Departments WHERE Name = 'IT Department'),
        'Software Development Department',
        @ITHierarchy.GetDescendant(NULL, NULL));
        
INSERT INTO Departments (Name, Code, ParentDepartmentId, Description, Hierarchy) 
VALUES ('Testing', 'QA', 
        (SELECT Id FROM Departments WHERE Name = 'IT Department'),
        'Quality Assurance Department',
        @ITHierarchy.GetDescendant(
            (SELECT Hierarchy FROM Departments WHERE Name = 'Software Development'),
            NULL));
        
INSERT INTO Departments (Name, Code, ParentDepartmentId, Description, Hierarchy) 
VALUES ('System Administration', 'SYS', 
        (SELECT Id FROM Departments WHERE Name = 'IT Department'),
        'System Administration Department',
        @ITHierarchy.GetDescendant(
            (SELECT Hierarchy FROM Departments WHERE Name = 'Testing'),
            NULL));
GO

-- Insert positions (fixed - using TOP 1 to ensure single value)
INSERT INTO Positions (Title, DepartmentId, SalaryRangeMin, SalaryRangeMax, IsVacant)
SELECT 'Department Head', 
       (SELECT TOP 1 Id FROM Departments WHERE Name = 'IT Department'), 
       5000, 8000, 0
UNION ALL
SELECT 'Developer', 
       (SELECT TOP 1 Id FROM Departments WHERE Name = 'Software Development'), 
       2000, 4000, 1
UNION ALL
SELECT 'Tester', 
       (SELECT TOP 1 Id FROM Departments WHERE Name = 'Testing'), 
       1500, 3000, 1
UNION ALL
SELECT 'System Administrator', 
       (SELECT TOP 1 Id FROM Departments WHERE Name = 'System Administration'), 
       1800, 3500, 0
UNION ALL
SELECT 'HR Manager', 
       (SELECT TOP 1 Id FROM Departments WHERE Name = 'HR Department'), 
       1200, 2500, 1;
GO

-- Insert employees (fixed - using variables)
DECLARE @IvanovId INT, @PetrovId INT, @SidorovId INT;
DECLARE @ITDeptId INT, @DevDeptId INT, @QADeptId INT;
DECLARE @ManagerPosId INT, @DevPosId INT, @QAPosId INT;

-- Get user IDs
SELECT @IvanovId = Id FROM Users WHERE Email = 'ivanov@company.com';
SELECT @PetrovId = Id FROM Users WHERE Email = 'petrov@company.com';
SELECT @SidorovId = Id FROM Users WHERE Email = 'sidorov@company.com';

-- Get department IDs
SELECT @ITDeptId = Id FROM Departments WHERE Name = 'IT Department';
SELECT @DevDeptId = Id FROM Departments WHERE Name = 'Software Development';
SELECT @QADeptId = Id FROM Departments WHERE Name = 'Testing';

-- Get position IDs
SELECT @ManagerPosId = Id FROM Positions WHERE Title = 'Department Head';
SELECT @DevPosId = Id FROM Positions WHERE Title = 'Developer';
SELECT @QAPosId = Id FROM Positions WHERE Title = 'Tester';

-- Insert employees
INSERT INTO Employees (UserId, DepartmentId, PositionId, HireDate, EmploymentType, Salary, EmployeeNumber)
VALUES 
    (@IvanovId, @ITDeptId, @ManagerPosId, '2020-01-15', 'Full-time', 6000, 'EMP001'),
    (@PetrovId, @DevDeptId, @DevPosId, '2021-03-10', 'Full-time', 3000, 'EMP002'),
    (@SidorovId, @QADeptId, @QAPosId, '2022-06-20', 'Part-time', 2000, 'EMP003');
GO

-- Update HeadId in Departments
UPDATE Departments 
SET HeadId = (SELECT TOP 1 Id FROM Employees WHERE UserId = (SELECT TOP 1 Id FROM Users WHERE Email = 'ivanov@company.com'))
WHERE Name = 'IT Department';
GO

-- =============================================
-- 6. PROCEDURES FOR HIERARCHICAL DATA (FIXED)
-- =============================================

-- Procedure to display all subordinate nodes with hierarchy level
CREATE OR ALTER PROCEDURE sp_GetDepartmentHierarchy
    @DepartmentName NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @NodeHierarchy hierarchyid;
    
    SELECT @NodeHierarchy = Hierarchy 
    FROM Departments 
    WHERE Name = @DepartmentName;
    
    IF @NodeHierarchy IS NULL
    BEGIN
        PRINT 'Department "' + @DepartmentName + '" not found';
        RETURN;
    END
    
    SELECT 
        d.Id,
        d.Name,
        d.Code,
        d.Hierarchy.ToString() AS HierarchyPath,
        d.Hierarchy.GetLevel() AS HierarchyLevel,
        REPLICATE('  ', d.Hierarchy.GetLevel() - @NodeHierarchy.GetLevel()) + d.Name AS TreeView
    FROM Departments d
    WHERE d.Hierarchy.IsDescendantOf(@NodeHierarchy) = 1
    ORDER BY d.Hierarchy;
END;
GO

-- Procedure to add a subordinate node
CREATE OR ALTER PROCEDURE sp_AddSubDepartment
    @ParentDepartmentName NVARCHAR(100),
    @NewDepartmentName NVARCHAR(100),
    @NewDepartmentCode NVARCHAR(20) = NULL,
    @Description NVARCHAR(500) = NULL
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @ParentId INT;
    DECLARE @ParentHierarchy hierarchyid;
    DECLARE @LastChildHierarchy hierarchyid;
    DECLARE @NewHierarchy hierarchyid;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        SELECT @ParentId = Id, @ParentHierarchy = Hierarchy
        FROM Departments 
        WHERE Name = @ParentDepartmentName;
        
        IF @ParentHierarchy IS NULL
        BEGIN
            PRINT 'Parent department "' + @ParentDepartmentName + '" not found';
            ROLLBACK TRANSACTION;
            RETURN;
        END
        
        SELECT TOP 1 @LastChildHierarchy = Hierarchy
        FROM Departments
        WHERE Hierarchy.GetAncestor(1) = @ParentHierarchy
        ORDER BY Hierarchy DESC;
        
        IF @LastChildHierarchy IS NULL
            SET @NewHierarchy = @ParentHierarchy.GetDescendant(NULL, NULL);
        ELSE
            SET @NewHierarchy = @ParentHierarchy.GetDescendant(@LastChildHierarchy, NULL);
        
        INSERT INTO Departments (Name, Code, ParentDepartmentId, Description, Hierarchy)
        VALUES (@NewDepartmentName, @NewDepartmentCode, @ParentId, @Description, @NewHierarchy);
        
        PRINT 'Department "' + @NewDepartmentName + '" successfully added';
        
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        PRINT 'Error: ' + ERROR_MESSAGE();
    END CATCH
END;
GO

-- Procedure to move all subordinates
CREATE OR ALTER PROCEDURE sp_MoveDepartment
    @SourceDepartmentName NVARCHAR(100),
    @TargetDepartmentName NVARCHAR(100)
AS
BEGIN
    SET NOCOUNT ON;
    
    DECLARE @SourceId INT;
    DECLARE @SourceHierarchy hierarchyid;
    DECLARE @TargetId INT;
    DECLARE @TargetHierarchy hierarchyid;
    
    BEGIN TRY
        BEGIN TRANSACTION;
        
        SELECT @SourceId = Id, @SourceHierarchy = Hierarchy
        FROM Departments 
        WHERE Name = @SourceDepartmentName;
        
        IF @SourceHierarchy IS NULL
        BEGIN
            PRINT 'Source department "' + @SourceDepartmentName + '" not found';
            ROLLBACK;
            RETURN;
        END
        
        SELECT @TargetId = Id, @TargetHierarchy = Hierarchy
        FROM Departments 
        WHERE Name = @TargetDepartmentName;
        
        IF @TargetHierarchy IS NULL
        BEGIN
            PRINT 'Target department "' + @TargetDepartmentName + '" not found';
            ROLLBACK;
            RETURN;
        END
        
        IF @SourceHierarchy = @TargetHierarchy 
           OR @TargetHierarchy.IsDescendantOf(@SourceHierarchy) = 1
        BEGIN
            PRINT 'Cannot move department "' + @SourceDepartmentName + '" into itself or its subordinate';
            ROLLBACK;
            RETURN;
        END
        
        UPDATE Departments
        SET ParentDepartmentId = @TargetId
        WHERE Id = @SourceId;
        
        PRINT 'Department "' + @SourceDepartmentName + '" moved to "' + @TargetDepartmentName + '"';
        
        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        ROLLBACK TRANSACTION;
        PRINT 'Error: ' + ERROR_MESSAGE();
    END CATCH
END;
GO

-- =============================================
-- 7. TESTING
-- =============================================

PRINT '========================================';
PRINT '=== Check IT Department Hierarchy ===';
PRINT '========================================';
EXEC sp_GetDepartmentHierarchy 'IT Department';
GO

PRINT '';
PRINT '========================================';
PRINT '=== Adding New Subdepartment ===';
PRINT '========================================';
EXEC sp_AddSubDepartment 'Software Development', 'Frontend Development', 'FE', 'Frontend Development Department';
GO

PRINT '';
PRINT '========================================';
PRINT '=== Check After Addition ===';
PRINT '========================================';
EXEC sp_GetDepartmentHierarchy 'Software Development';
GO

PRINT '';
PRINT '========================================';
PRINT '=== Moving Department ===';
PRINT '========================================';
EXEC sp_MoveDepartment 'Frontend Development', 'IT Department';
GO

PRINT '';
PRINT '========================================';
PRINT '=== Final IT Department Hierarchy ===';
PRINT '========================================';
EXEC sp_GetDepartmentHierarchy 'IT Department';
GO

PRINT '';
PRINT '========================================';
PRINT '=== Full Hierarchy Check ===';
PRINT '========================================';
EXEC sp_GetDepartmentHierarchy 'Head Office';
GO

PRINT '';
PRINT '========================================';
PRINT '=== All objects successfully created! ===';
PRINT '========================================';
GO