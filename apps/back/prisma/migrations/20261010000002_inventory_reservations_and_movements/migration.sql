-- CreateEnum
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 
    FROM pg_type t 
    JOIN pg_namespace n ON n.oid = t.typnamespace 
    WHERE t.typname = 'InventoryMovementType' 
      AND n.nspname = CURRENT_SCHEMA()
  ) THEN
    CREATE TYPE "InventoryMovementType" AS ENUM (
      'AJUSTE_MANUAL',
      'RESERVA_PEDIDO',
      'LIBERACION_PEDIDO',
      'SALIDA_PEDIDO',
      'REPOSICION_PEDIDO'
    );
  END IF;
END $$;

-- AlterTable products: añadir reservedStock
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "reservedStock" INTEGER NOT NULL DEFAULT 0;

-- AlterTable product_variants: añadir reservedStock
ALTER TABLE "product_variants" ADD COLUMN IF NOT EXISTS "reservedStock" INTEGER NOT NULL DEFAULT 0;

-- Constraints: no permitir reservas negativas
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'products_reserved_stock_non_negative'
  ) THEN
    ALTER TABLE "products" ADD CONSTRAINT "products_reserved_stock_non_negative" CHECK ("reservedStock" >= 0);
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'product_variants_reserved_stock_non_negative'
  ) THEN
    ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_reserved_stock_non_negative" CHECK ("reservedStock" >= 0);
  END IF;
END $$;

-- AlterTable orders: añadir flags de ciclo de inventario
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "inventoryReserved" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "inventoryShipped" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "orders" ADD COLUMN IF NOT EXISTS "inventoryReleased" BOOLEAN NOT NULL DEFAULT false;

-- Preservar pedidos históricos como ya descontados (DT-006):
UPDATE "orders" SET "inventoryShipped" = true WHERE "createdAt" <= NOW();

-- CreateTable inventory_movements
CREATE TABLE IF NOT EXISTS "inventory_movements" (
    "id" TEXT NOT NULL,
    "type" "InventoryMovementType" NOT NULL,
    "productId" TEXT,
    "variantId" TEXT,
    "sku" TEXT NOT NULL,
    "quantityChange" INTEGER NOT NULL DEFAULT 0,
    "reservedChange" INTEGER NOT NULL DEFAULT 0,
    "stockAfter" INTEGER NOT NULL,
    "reservedStockAfter" INTEGER NOT NULL,
    "reason" TEXT,
    "actor" TEXT,
    "orderId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "inventory_movements_pkey" PRIMARY KEY ("id")
);

-- Indices
CREATE INDEX IF NOT EXISTS "inventory_movements_sku_idx" ON "inventory_movements"("sku");
CREATE INDEX IF NOT EXISTS "inventory_movements_productId_idx" ON "inventory_movements"("productId");
CREATE INDEX IF NOT EXISTS "inventory_movements_variantId_idx" ON "inventory_movements"("variantId");
CREATE INDEX IF NOT EXISTS "inventory_movements_orderId_idx" ON "inventory_movements"("orderId");
CREATE INDEX IF NOT EXISTS "inventory_movements_createdAt_idx" ON "inventory_movements"("createdAt");

-- ForeignKeys
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'inventory_movements_productId_fkey'
  ) THEN
    ALTER TABLE "inventory_movements" ADD CONSTRAINT "inventory_movements_productId_fkey"
      FOREIGN KEY ("productId") REFERENCES "products"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'inventory_movements_variantId_fkey'
  ) THEN
    ALTER TABLE "inventory_movements" ADD CONSTRAINT "inventory_movements_variantId_fkey"
      FOREIGN KEY ("variantId") REFERENCES "product_variants"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'inventory_movements_orderId_fkey'
  ) THEN
    ALTER TABLE "inventory_movements" ADD CONSTRAINT "inventory_movements_orderId_fkey"
      FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;
