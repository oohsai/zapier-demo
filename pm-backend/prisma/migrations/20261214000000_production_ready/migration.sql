ALTER TABLE "Zap" ADD COLUMN "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- Fails if duplicate emails exist. Remove the duplicates first.
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

INSERT INTO "AvailableTrigger" ("id", "name") VALUES ('webhook', 'Webhook')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "AvailableAction" ("id", "name") VALUES ('email', 'Email'), ('send-sol', 'Send SOL (devnet)')
ON CONFLICT ("id") DO NOTHING;
