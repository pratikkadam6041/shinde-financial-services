CREATE TABLE `managed_videos` (
	`id` text PRIMARY KEY NOT NULL,
	`channel` text NOT NULL,
	`title` text NOT NULL,
	`published_at` text NOT NULL,
	`status` text DEFAULT 'pending' NOT NULL,
	`pinned` integer DEFAULT false NOT NULL,
	`availability` text DEFAULT 'available' NOT NULL,
	`seen_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `video_settings` (
	`id` integer PRIMARY KEY NOT NULL,
	`mode` text DEFAULT 'review' NOT NULL,
	`last_sync_at` text DEFAULT '' NOT NULL,
	`channel` text DEFAULT '' NOT NULL,
	`last_error` text DEFAULT '' NOT NULL
);
