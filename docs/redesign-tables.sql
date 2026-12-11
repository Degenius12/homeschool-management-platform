-- UI redesign: every database change for the new parent screens and the kid
-- view, in one file. Run once in the Neon SQL editor for the
-- homeschool-platform-v2 database. It only adds things, changes nothing that
-- exists, and is safe to run again (also if you already ran phase1-tables.sql).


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

ALTER TABLE "family_settings" ADD COLUMN IF NOT EXISTS "kidPinHash" TEXT;
ALTER TABLE "student_rewards" ADD COLUMN IF NOT EXISTS "xp" INTEGER NOT NULL DEFAULT 0;

CREATE TABLE IF NOT EXISTS "reward_items" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "name" TEXT NOT NULL,
  "emoji" TEXT NOT NULL DEFAULT '🎁',
  "cost" INTEGER NOT NULL,
  "active" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "reward_items_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "reward_items_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "reward_items_userId_idx" ON "reward_items"("userId");

CREATE TABLE IF NOT EXISTS "reward_requests" (
  "id" TEXT NOT NULL,
  "studentId" TEXT NOT NULL,
  "rewardItemId" TEXT NOT NULL,
  "cost" INTEGER NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'pending',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "resolvedAt" TIMESTAMP(3),
  CONSTRAINT "reward_requests_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "reward_requests_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT "reward_requests_rewardItemId_fkey" FOREIGN KEY ("rewardItemId") REFERENCES "reward_items"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "reward_requests_studentId_idx" ON "reward_requests"("studentId");

CREATE TABLE IF NOT EXISTS "badges" (
  "id" TEXT NOT NULL,
  "studentId" TEXT NOT NULL,
  "key" TEXT NOT NULL,
  "earnedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "badges_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "badges_studentId_fkey" FOREIGN KEY ("studentId") REFERENCES "students"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX IF NOT EXISTS "badges_studentId_key_key" ON "badges"("studentId", "key");
