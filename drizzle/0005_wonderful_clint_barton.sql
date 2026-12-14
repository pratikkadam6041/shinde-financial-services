ALTER TABLE `managed_videos` ADD `is_short` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `managed_videos` ADD `view_count` integer;--> statement-breakpoint
ALTER TABLE `video_settings` ADD `feature_mode` text DEFAULT 'auto' NOT NULL;--> statement-breakpoint
ALTER TABLE `video_settings` ADD `featured_id` text DEFAULT '' NOT NULL;