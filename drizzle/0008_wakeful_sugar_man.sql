CREATE TABLE `analytics_browsers` (
	`key` text PRIMARY KEY NOT NULL,
	`day` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `analytics_daily` (
	`day` text PRIMARY KEY NOT NULL,
	`page_views` integer DEFAULT 0 NOT NULL
);
