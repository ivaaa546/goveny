CREATE TABLE "info_pages" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "content" TEXT NOT NULL DEFAULT '',
    "published" BOOLEAN NOT NULL DEFAULT true,
    "showInFooter" BOOLEAN NOT NULL DEFAULT true,
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "info_pages_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "info_pages_slug_key" ON "info_pages"("slug");
CREATE INDEX "info_pages_published_showInFooter_position_idx" ON "info_pages"("published", "showInFooter", "position");

-- Migra los textos que ya estaban guardados en la configuración a páginas normales.
INSERT INTO "info_pages" ("id", "title", "slug", "content", "position", "updatedAt")
SELECT gen_random_uuid()::text, 'Sobre nosotros', 'sobre-nosotros',
       COALESCE(NULLIF(BTRIM("aboutText"), ''), 'Somos una tienda pensada para que comprar sea simple, claro y confiable.'),
       0, CURRENT_TIMESTAMP
FROM "settings" ORDER BY "id" LIMIT 1;

INSERT INTO "info_pages" ("id", "title", "slug", "content", "position", "updatedAt")
SELECT gen_random_uuid()::text, 'Envíos', 'envios',
       COALESCE(NULLIF(BTRIM("shippingInfoText"), ''), 'Pronto publicaremos aquí la información sobre plazos, costos y cobertura de envíos.'),
       1, CURRENT_TIMESTAMP
FROM "settings" ORDER BY "id" LIMIT 1;

ALTER TABLE "settings" DROP COLUMN "aboutText", DROP COLUMN "shippingInfoText";
