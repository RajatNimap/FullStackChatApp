-- =============================================
-- ChatApp Database Schema
-- =============================================

CREATE DATABASE ChatAppDb;
GO

USE ChatAppDb;
GO

-- Users Table
CREATE TABLE Users (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    Email NVARCHAR(255) NOT NULL UNIQUE,
    PasswordHash NVARCHAR(512) NOT NULL,
    Name NVARCHAR(100) NOT NULL,
    ProfilePictureUrl NVARCHAR(500) NULL,
    CreatedAt DATETIME2 DEFAULT GETUTCDATE(),
    LastSeen DATETIME2 DEFAULT GETUTCDATE(),
    IsOnline BIT DEFAULT 0
);

-- OTP Verifications Table
CREATE TABLE OtpVerifications (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    Email NVARCHAR(255) NOT NULL,
    OtpCode NVARCHAR(6) NOT NULL,
    ExpiresAt DATETIME2 NOT NULL,
    IsUsed BIT DEFAULT 0,
    CreatedAt DATETIME2 DEFAULT GETUTCDATE()
);

-- Messages Table
CREATE TABLE Messages (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    SenderId UNIQUEIDENTIFIER NOT NULL,
    ReceiverId UNIQUEIDENTIFIER NOT NULL,
    MessageText NVARCHAR(MAX) NULL,
    ImageUrl NVARCHAR(500) NULL,
    Status NVARCHAR(20) NOT NULL DEFAULT 'Sent', -- Sent, Delivered, Read
    CreatedAt DATETIME2 DEFAULT GETUTCDATE(),
    CONSTRAINT FK_Messages_Sender FOREIGN KEY (SenderId) REFERENCES Users(Id),
    CONSTRAINT FK_Messages_Receiver FOREIGN KEY (ReceiverId) REFERENCES Users(Id)
);

-- Push Notification Tokens
CREATE TABLE DeviceTokens (
    Id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    UserId UNIQUEIDENTIFIER NOT NULL,
    Token NVARCHAR(500) NOT NULL,
    Platform NVARCHAR(20) NOT NULL, -- ios, android
    CreatedAt DATETIME2 DEFAULT GETUTCDATE(),
    CONSTRAINT FK_DeviceTokens_User FOREIGN KEY (UserId) REFERENCES Users(Id)
);

-- Indexes
CREATE INDEX IX_Messages_SenderId ON Messages(SenderId);
CREATE INDEX IX_Messages_ReceiverId ON Messages(ReceiverId);
CREATE INDEX IX_Messages_CreatedAt ON Messages(CreatedAt DESC);
CREATE INDEX IX_OtpVerifications_Email ON OtpVerifications(Email);
CREATE INDEX IX_DeviceTokens_UserId ON DeviceTokens(UserId);
