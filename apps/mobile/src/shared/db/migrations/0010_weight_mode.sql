ALTER TABLE `exercises` ADD `weightMode` text DEFAULT 'TOTAL' NOT NULL;--> statement-breakpoint
DELETE FROM `meta` WHERE `key` = 'catalogCursor';
