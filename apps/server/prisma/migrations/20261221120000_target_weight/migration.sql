-- Целевой вес упражнения в плане и его снимок в тренировке
ALTER TABLE "ComplexExercise" ADD COLUMN "targetWeight" DECIMAL(6,2);
ALTER TABLE "WorkoutExercise" ADD COLUMN "targetWeight" DECIMAL(6,2);
