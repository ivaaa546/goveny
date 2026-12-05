-- AlterTable
ALTER TABLE "settings" ADD COLUMN     "quickLinks" JSONB,
ADD COLUMN     "quickLinksActive" BOOLEAN NOT NULL DEFAULT true;
