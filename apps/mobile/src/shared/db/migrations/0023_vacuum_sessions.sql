CREATE TABLE `vacuum_sessions` (
	`clientId` text PRIMARY KEY NOT NULL,
	`id` integer,
	`date` text NOT NULL,
	`startedAt` text NOT NULL,
	`level` integer NOT NULL,
	`pose` text NOT NULL,
	`targetHolds` integer NOT NULL,
	`targetSeconds` integer NOT NULL,
	`holds` text NOT NULL,
	`updatedAt` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `vacuum_sessions_startedAt` ON `vacuum_sessions` (`startedAt`);