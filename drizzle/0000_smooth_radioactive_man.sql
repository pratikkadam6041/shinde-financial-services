CREATE TABLE `appointments` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`name` text NOT NULL,
	`phone` text NOT NULL,
	`topic` text NOT NULL,
	`date` text NOT NULL,
	`note` text NOT NULL,
	`status` text DEFAULT 'new' NOT NULL,
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `settings` (
	`id` integer PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`business_name` text NOT NULL,
	`advisor_name` text NOT NULL,
	`headline` text NOT NULL,
	`introduction` text NOT NULL,
	`phone` text NOT NULL,
	`email` text NOT NULL,
	`city` text NOT NULL,
	`youtube_channel` text NOT NULL,
	`instagram` text NOT NULL,
	`linkedin` text NOT NULL,
	`theme` text NOT NULL,
	`updated_at` text NOT NULL
);
