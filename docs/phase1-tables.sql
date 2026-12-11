-- Phase 1 of the UI redesign: two new tables. Nothing existing is changed.
-- Run once in the Neon SQL editor for the homeschool-platform-v2 database
-- (or run `npm run db:push`). The app works without them, but the wizard's
-- school year, subjects and avatars are not saved until they exist.

CREATE TABLE IF NOT EXISTS "family_settings" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "schoolYearStart" TIMESTAMP(3),
  "schoolYearEnd" TIMESTAMP(3),
  "targetDays" INTEGER NOT NULL DEFAULT 180,
  "subjects" TEXT[] DEFAULT ARRAY[]::TEXT[],
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "family_settings_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "family_settings_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "family_settings_userId_key" ON "family_settings"("userId");

CREATE TABLE IF NOT EXISTS "student_rewards" (
  "id" TEXT NOT NULL,
  "studentId" TEXT NOT NULL,
  "avatar" TEXT,
  "points" INTEGER NOT NULL DEFAULT 0,
  "streak" INTEGER NOT NULL DEFAULT 0,
  "level" INTEGER NOT NULL DEFAULT 1,
  "lastActiveDate" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "student_rewards_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "student_rewards_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "student_rewards_studentId_key" ON "student_rewards"("studentId");
