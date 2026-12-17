-- Apply once to an existing notes_app database created from the original schema.
-- These additive columns preserve all existing users and notes.

USE notes_app;

ALTER TABLE users
    ADD COLUMN `role` VARCHAR(100) NOT NULL DEFAULT 'Workspace Member',
    ADD COLUMN bio TEXT NULL,
    ADD COLUMN avatar VARCHAR(2048) NULL;

ALTER TABLE notes
    ADD COLUMN category VARCHAR(50) NOT NULL DEFAULT 'Work',
    ADD COLUMN is_favorite TINYINT(1) NOT NULL DEFAULT 0,
    ADD COLUMN is_deleted TINYINT(1) NOT NULL DEFAULT 0,
    ADD COLUMN deleted_at TIMESTAMP NULL DEFAULT NULL;
