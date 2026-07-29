CREATE TABLE `user_social_links` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`platform` text NOT NULL,
	`url` text NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `usl_unique_idx` ON `user_social_links` (`user_id`,`platform`);--> statement-breakpoint
CREATE INDEX `usl_user_idx` ON `user_social_links` (`user_id`);--> statement-breakpoint
ALTER TABLE `website_ownership` ADD `verification_code` text;--> statement-breakpoint
ALTER TABLE `website_ownership` ADD `verification_method` text DEFAULT 'dns_txt';