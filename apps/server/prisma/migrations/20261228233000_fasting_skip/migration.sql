-- «Не считать»: отрезок голодания остаётся в истории, но не идёт в серию
ALTER TABLE "Fast" ADD COLUMN "skipped" BOOLEAN NOT NULL DEFAULT false;
