CREATE TABLE `auth_accounts` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`provider` text NOT NULL,
	`provider_account_id` text NOT NULL,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `auth_provider_account_idx` ON `auth_accounts` (`provider`,`provider_account_id`);--> statement-breakpoint
CREATE INDEX `auth_user_idx` ON `auth_accounts` (`user_id`);--> statement-breakpoint
CREATE TABLE `badges` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`icon` text NOT NULL,
	`description` text DEFAULT ''
);
--> statement-breakpoint
CREATE TABLE `bookmarks` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`website_id` text NOT NULL,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`website_id`) REFERENCES `websites`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `bookmarks_unique_idx` ON `bookmarks` (`user_id`,`website_id`);--> statement-breakpoint
CREATE INDEX `bookmarks_user_idx` ON `bookmarks` (`user_id`);--> statement-breakpoint
CREATE INDEX `bookmarks_website_idx` ON `bookmarks` (`website_id`);--> statement-breakpoint
CREATE TABLE `categories` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`description` text DEFAULT '',
	`icon` text DEFAULT ''
);
--> statement-breakpoint
CREATE UNIQUE INDEX `categories_slug_idx` ON `categories` (`slug`);--> statement-breakpoint
CREATE TABLE `collection_websites` (
	`id` text PRIMARY KEY NOT NULL,
	`collection_id` text NOT NULL,
	`website_id` text NOT NULL,
	`sort_order` integer DEFAULT 0,
	`added_at` text DEFAULT (datetime('now')) NOT NULL,
	FOREIGN KEY (`collection_id`) REFERENCES `collections`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`website_id`) REFERENCES `websites`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `cw_unique_idx` ON `collection_websites` (`collection_id`,`website_id`);--> statement-breakpoint
CREATE INDEX `cw_collection_idx` ON `collection_websites` (`collection_id`);--> statement-breakpoint
CREATE INDEX `cw_website_idx` ON `collection_websites` (`website_id`);--> statement-breakpoint
CREATE TABLE `collections` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`description` text DEFAULT '',
	`cover_image_url` text DEFAULT '',
	`creator_id` text NOT NULL,
	`is_public` integer DEFAULT true NOT NULL,
	`bookmark_count` integer DEFAULT 0,
	`view_count` integer DEFAULT 0,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	`updated_at` text DEFAULT (datetime('now')) NOT NULL,
	`deleted_at` text,
	FOREIGN KEY (`creator_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `collections_creator_idx` ON `collections` (`creator_id`);--> statement-breakpoint
CREATE INDEX `collections_public_idx` ON `collections` (`is_public`);--> statement-breakpoint
CREATE TABLE `follows` (
	`id` text PRIMARY KEY NOT NULL,
	`follower_id` text NOT NULL,
	`following_id` text NOT NULL,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	FOREIGN KEY (`follower_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`following_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `follows_unique_idx` ON `follows` (`follower_id`,`following_id`);--> statement-breakpoint
CREATE INDEX `follows_follower_idx` ON `follows` (`follower_id`);--> statement-breakpoint
CREATE INDEX `follows_following_idx` ON `follows` (`following_id`);--> statement-breakpoint
CREATE TABLE `moderation_actions` (
	`id` text PRIMARY KEY NOT NULL,
	`moderator_id` text NOT NULL,
	`target_type` text NOT NULL,
	`target_id` text NOT NULL,
	`action` text NOT NULL,
	`reason` text DEFAULT '',
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	FOREIGN KEY (`moderator_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `mod_moderator_idx` ON `moderation_actions` (`moderator_id`);--> statement-breakpoint
CREATE INDEX `mod_target_idx` ON `moderation_actions` (`target_type`,`target_id`);--> statement-breakpoint
CREATE INDEX `mod_created_idx` ON `moderation_actions` (`created_at`);--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`type` text NOT NULL,
	`title` text NOT NULL,
	`body` text DEFAULT '',
	`reference_type` text,
	`reference_id` text,
	`is_read` integer DEFAULT false NOT NULL,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `notifications_user_idx` ON `notifications` (`user_id`);--> statement-breakpoint
CREATE INDEX `notifications_read_idx` ON `notifications` (`user_id`,`is_read`);--> statement-breakpoint
CREATE INDEX `notifications_created_idx` ON `notifications` (`created_at`);--> statement-breakpoint
CREATE TABLE `reports` (
	`id` text PRIMARY KEY NOT NULL,
	`reporter_id` text NOT NULL,
	`target_type` text NOT NULL,
	`target_id` text NOT NULL,
	`reason` text NOT NULL,
	`description` text DEFAULT '',
	`status` text DEFAULT 'pending' NOT NULL,
	`resolved_by` text,
	`resolved_at` text,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	FOREIGN KEY (`reporter_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`resolved_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `reports_status_idx` ON `reports` (`status`);--> statement-breakpoint
CREATE INDEX `reports_target_idx` ON `reports` (`target_type`,`target_id`);--> statement-breakpoint
CREATE INDEX `reports_reporter_idx` ON `reports` (`reporter_id`);--> statement-breakpoint
CREATE TABLE `review_votes` (
	`id` text PRIMARY KEY NOT NULL,
	`review_id` text NOT NULL,
	`user_id` text NOT NULL,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	FOREIGN KEY (`review_id`) REFERENCES `reviews`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `rv_unique_idx` ON `review_votes` (`review_id`,`user_id`);--> statement-breakpoint
CREATE INDEX `rv_review_idx` ON `review_votes` (`review_id`);--> statement-breakpoint
CREATE TABLE `reviews` (
	`id` text PRIMARY KEY NOT NULL,
	`website_id` text NOT NULL,
	`user_id` text NOT NULL,
	`rating` integer NOT NULL,
	`title` text DEFAULT '',
	`body` text DEFAULT '',
	`helpful_count` integer DEFAULT 0,
	`status` text DEFAULT 'published',
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	`updated_at` text DEFAULT (datetime('now')) NOT NULL,
	`deleted_at` text,
	FOREIGN KEY (`website_id`) REFERENCES `websites`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `reviews_user_website_idx` ON `reviews` (`user_id`,`website_id`);--> statement-breakpoint
CREATE INDEX `reviews_website_idx` ON `reviews` (`website_id`);--> statement-breakpoint
CREATE INDEX `reviews_user_idx` ON `reviews` (`user_id`);--> statement-breakpoint
CREATE INDEX `reviews_created_idx` ON `reviews` (`created_at`);--> statement-breakpoint
CREATE TABLE `tags` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `tags_slug_idx` ON `tags` (`slug`);--> statement-breakpoint
CREATE TABLE `technologies` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `technologies_slug_idx` ON `technologies` (`slug`);--> statement-breakpoint
CREATE TABLE `user_badges` (
	`id` text PRIMARY KEY NOT NULL,
	`user_id` text NOT NULL,
	`badge_id` text NOT NULL,
	`earned_at` text DEFAULT (datetime('now')) NOT NULL,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`badge_id`) REFERENCES `badges`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `user_badge_unique_idx` ON `user_badges` (`user_id`,`badge_id`);--> statement-breakpoint
CREATE INDEX `user_badges_user_idx` ON `user_badges` (`user_id`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`username` text NOT NULL,
	`display_name` text NOT NULL,
	`email` text,
	`bio` text DEFAULT '',
	`avatar_url` text DEFAULT '',
	`role` text DEFAULT 'user' NOT NULL,
	`is_verified` integer DEFAULT false NOT NULL,
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	`updated_at` text DEFAULT (datetime('now')) NOT NULL,
	`deleted_at` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_username_idx` ON `users` (`username`);--> statement-breakpoint
CREATE UNIQUE INDEX `users_email_idx` ON `users` (`email`);--> statement-breakpoint
CREATE TABLE `website_alternatives` (
	`id` text PRIMARY KEY NOT NULL,
	`website_id` text NOT NULL,
	`alternative_website_id` text NOT NULL,
	FOREIGN KEY (`website_id`) REFERENCES `websites`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`alternative_website_id`) REFERENCES `websites`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `wa_unique_idx` ON `website_alternatives` (`website_id`,`alternative_website_id`);--> statement-breakpoint
CREATE INDEX `wa_website_idx` ON `website_alternatives` (`website_id`);--> statement-breakpoint
CREATE TABLE `website_categories` (
	`id` text PRIMARY KEY NOT NULL,
	`website_id` text NOT NULL,
	`category_id` text NOT NULL,
	FOREIGN KEY (`website_id`) REFERENCES `websites`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `wc_unique_idx` ON `website_categories` (`website_id`,`category_id`);--> statement-breakpoint
CREATE INDEX `wc_website_idx` ON `website_categories` (`website_id`);--> statement-breakpoint
CREATE INDEX `wc_category_idx` ON `website_categories` (`category_id`);--> statement-breakpoint
CREATE TABLE `website_media` (
	`id` text PRIMARY KEY NOT NULL,
	`website_id` text NOT NULL,
	`media_type` text NOT NULL,
	`url` text NOT NULL,
	`sort_order` integer DEFAULT 0,
	FOREIGN KEY (`website_id`) REFERENCES `websites`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `wm_website_idx` ON `website_media` (`website_id`);--> statement-breakpoint
CREATE INDEX `wm_type_idx` ON `website_media` (`website_id`,`media_type`);--> statement-breakpoint
CREATE TABLE `website_ownership` (
	`id` text PRIMARY KEY NOT NULL,
	`website_id` text NOT NULL,
	`user_id` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`claimed_at` text DEFAULT (datetime('now')) NOT NULL,
	`verified_at` text,
	FOREIGN KEY (`website_id`) REFERENCES `websites`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `wo_unique_idx` ON `website_ownership` (`website_id`,`user_id`);--> statement-breakpoint
CREATE INDEX `wo_website_idx` ON `website_ownership` (`website_id`);--> statement-breakpoint
CREATE INDEX `wo_user_idx` ON `website_ownership` (`user_id`);--> statement-breakpoint
CREATE TABLE `website_social_links` (
	`id` text PRIMARY KEY NOT NULL,
	`website_id` text NOT NULL,
	`platform` text NOT NULL,
	`url` text NOT NULL,
	FOREIGN KEY (`website_id`) REFERENCES `websites`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `wsl_unique_idx` ON `website_social_links` (`website_id`,`platform`);--> statement-breakpoint
CREATE INDEX `wsl_website_idx` ON `website_social_links` (`website_id`);--> statement-breakpoint
CREATE TABLE `website_tags` (
	`id` text PRIMARY KEY NOT NULL,
	`website_id` text NOT NULL,
	`tag_id` text NOT NULL,
	FOREIGN KEY (`website_id`) REFERENCES `websites`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`tag_id`) REFERENCES `tags`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `wt_unique_idx` ON `website_tags` (`website_id`,`tag_id`);--> statement-breakpoint
CREATE INDEX `wt_website_idx` ON `website_tags` (`website_id`);--> statement-breakpoint
CREATE INDEX `wt_tag_idx` ON `website_tags` (`tag_id`);--> statement-breakpoint
CREATE TABLE `website_technologies` (
	`id` text PRIMARY KEY NOT NULL,
	`website_id` text NOT NULL,
	`technology_id` text NOT NULL,
	FOREIGN KEY (`website_id`) REFERENCES `websites`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`technology_id`) REFERENCES `technologies`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `wtech_unique_idx` ON `website_technologies` (`website_id`,`technology_id`);--> statement-breakpoint
CREATE INDEX `wtech_website_idx` ON `website_technologies` (`website_id`);--> statement-breakpoint
CREATE TABLE `websites` (
	`id` text PRIMARY KEY NOT NULL,
	`slug` text NOT NULL,
	`name` text NOT NULL,
	`tagline` text DEFAULT '',
	`description` text DEFAULT '',
	`url` text NOT NULL,
	`pricing` text DEFAULT 'free',
	`launch_year` integer,
	`founder` text,
	`company` text,
	`rating_avg` real DEFAULT 0,
	`review_count` integer DEFAULT 0,
	`bookmark_count` integer DEFAULT 0,
	`view_count` integer DEFAULT 0,
	`is_featured` integer DEFAULT false,
	`is_verified` integer DEFAULT false,
	`is_trending` integer DEFAULT false,
	`status` text DEFAULT 'published',
	`submitted_by` text,
	`mark` text DEFAULT '',
	`tint` text DEFAULT '',
	`created_at` text DEFAULT (datetime('now')) NOT NULL,
	`updated_at` text DEFAULT (datetime('now')) NOT NULL,
	`deleted_at` text,
	FOREIGN KEY (`submitted_by`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE UNIQUE INDEX `websites_slug_idx` ON `websites` (`slug`);--> statement-breakpoint
CREATE INDEX `websites_status_idx` ON `websites` (`status`);--> statement-breakpoint
CREATE INDEX `websites_rating_idx` ON `websites` (`rating_avg`);--> statement-breakpoint
CREATE INDEX `websites_views_idx` ON `websites` (`view_count`);--> statement-breakpoint
CREATE INDEX `websites_created_idx` ON `websites` (`created_at`);--> statement-breakpoint
CREATE INDEX `websites_submitted_by_idx` ON `websites` (`submitted_by`);