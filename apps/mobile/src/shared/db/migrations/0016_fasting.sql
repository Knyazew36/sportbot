CREATE TABLE `fasts` (
	`clientId` text PRIMARY KEY NOT NULL,
	`id` integer,
	`startedAt` text NOT NULL,
	`endedAt` text,
	`targetMinutes` integer NOT NULL,
	`updatedAt` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `fasts_startedAt` ON `fasts` (`startedAt`);--> statement-breakpoint
ALTER TABLE `profile` ADD `fastingEnabled` integer DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE `profile` ADD `fastStart` text DEFAULT '20:00' NOT NULL;--> statement-breakpoint
ALTER TABLE `profile` ADD `fastMinutes` integer DEFAULT 960 NOT NULL;--> statement-breakpoint
ALTER TABLE `profile` ADD `fastRemindBefore` integer DEFAULT 30 NOT NULL;--> statement-breakpoint
ALTER TABLE `profile` ADD `fastRemindGoal` integer DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE `profile` ADD `fastStreakMode` text DEFAULT 'WEEKLY' NOT NULL;--> statement-breakpoint
ALTER TABLE `profile` ADD `fastWeeklyGoal` integer DEFAULT 5 NOT NULL;--> statement-breakpoint
ALTER TABLE `profile` ADD `fastDisclaimerAcceptedAt` text;