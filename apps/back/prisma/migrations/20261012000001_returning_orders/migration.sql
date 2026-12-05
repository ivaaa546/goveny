ALTER TYPE "OrderStatus" ADD VALUE 'RETORNANDO' AFTER 'ENVIADO';

ALTER TABLE "orders"
  ADD COLUMN "returningAt" TIMESTAMP(3),
  ADD COLUMN "returningReason" TEXT,
  ADD COLUMN "returningBy" TEXT;
