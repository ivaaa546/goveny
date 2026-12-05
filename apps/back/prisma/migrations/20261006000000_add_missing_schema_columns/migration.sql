-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- AlterTable categories: soporte para subcategorías (jerarquía)
ALTER TABLE "categories" ADD COLUMN IF NOT EXISTS "parentId" TEXT;

-- AlterTable products: galería de imágenes
ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "images" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable settings: configuración de footer, logo y Meta Pixel
ALTER TABLE "settings" 
ADD COLUMN IF NOT EXISTS "footerCopyright" TEXT DEFAULT 'Todos los derechos reservados. Pago contra entrega garantizado.',
ADD COLUMN IF NOT EXISTS "footerTagline" TEXT DEFAULT 'Tu tienda de confianza con pago contra entrega en toda Guatemala.',
ADD COLUMN IF NOT EXISTS "logoUrl" TEXT,
ADD COLUMN IF NOT EXISTS "metaPixelId" TEXT;

-- AddForeignKey categories_parentId_fkey de manera idempotente
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'categories_parentId_fkey'
  ) THEN
    ALTER TABLE "categories" 
    ADD CONSTRAINT "categories_parentId_fkey" 
    FOREIGN KEY ("parentId") REFERENCES "categories"("id") 
    ON DELETE SET NULL ON UPDATE CASCADE;
  END IF;
END $$;
