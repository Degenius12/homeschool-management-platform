-- CreateTable
CREATE TABLE "curriculum_resources" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "subject" TEXT NOT NULL DEFAULT 'Language Arts',
    "level" TEXT,
    "kind" TEXT NOT NULL DEFAULT 'Other',
    "fileName" TEXT NOT NULL,
    "pathname" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "contentType" TEXT NOT NULL DEFAULT 'application/pdf',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "curriculum_resources_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "curriculum_resources_pathname_key" ON "curriculum_resources"("pathname");

-- CreateIndex
CREATE INDEX "curriculum_resources_userId_idx" ON "curriculum_resources"("userId");

-- AddForeignKey
ALTER TABLE "curriculum_resources" ADD CONSTRAINT "curriculum_resources_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

