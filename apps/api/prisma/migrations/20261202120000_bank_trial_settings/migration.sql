-- Admin-configurable question bank free trial settings (singleton row id = 'default').
CREATE TABLE "bank_trial_settings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "days" INTEGER NOT NULL DEFAULT 7,
    "questionPercent" INTEGER NOT NULL DEFAULT 50,
    "maxQuestionsPerSubject" INTEGER,
    "showSolutions" BOOLEAN NOT NULL DEFAULT false,
    "launchAt" TIMESTAMP(3) NOT NULL DEFAULT '2026-11-11 20:30:00'::timestamp,
    "updatedByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bank_trial_settings_pkey" PRIMARY KEY ("id")
);
