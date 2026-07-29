ALTER TABLE `users` ADD `two_factor_enabled` integer DEFAULT 0 NOT NULL;
ALTER TABLE `users` ADD `backup_code` text;
ALTER TABLE `users` ADD `backup_code_used_at` text;
