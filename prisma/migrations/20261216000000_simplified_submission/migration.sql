-- Simplified submissions: legacy fields become optional (data preserved) and a short note is added.
ALTER TABLE "submissions" ALTER COLUMN "commit" DROP NOT NULL;
ALTER TABLE "submissions" ALTER COLUMN "instructions" DROP NOT NULL;
ALTER TABLE "submissions" ALTER COLUMN "evidence" DROP NOT NULL;
ALTER TABLE "submissions" ALTER COLUMN "explanation" DROP NOT NULL;
ALTER TABLE "submissions" ADD COLUMN "note" TEXT;
