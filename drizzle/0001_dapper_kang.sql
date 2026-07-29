CREATE TABLE `verification_codes` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`email` text NOT NULL,
	`code` text NOT NULL,
	`type` text DEFAULT 'email_verify' NOT NULL,
	`expires_at` text NOT NULL,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `vc_user_idx` ON `verification_codes` (`user_id`);--> statement-breakpoint
CREATE INDEX `vc_code_idx` ON `verification_codes` (`user_id`,`code`);--> statement-breakpoint
ALTER TABLE `users` ADD `password_hash` text;