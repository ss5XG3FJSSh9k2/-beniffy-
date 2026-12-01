-- Round i18n-F: 042-user-language.sql
ALTER TABLE users ADD COLUMN IF NOT EXISTS language VARCHAR(8);
