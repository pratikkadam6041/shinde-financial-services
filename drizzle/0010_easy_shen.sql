CREATE TABLE `owner_login_throttle` (
	`id` integer PRIMARY KEY NOT NULL,
	`window_start` integer NOT NULL,
	`attempts` integer NOT NULL
);
