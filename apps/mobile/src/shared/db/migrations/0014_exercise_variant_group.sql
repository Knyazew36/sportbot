ALTER TABLE `exercises` ADD `variantGroup` text;--> statement-breakpoint
DELETE FROM `meta` WHERE `key` = 'catalogCursor';