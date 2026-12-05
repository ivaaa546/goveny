-- CreateTable
CREATE TABLE "banner_slides" (
    "id" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "text" TEXT,
    "linkUrl" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "banner_slides_pkey" PRIMARY KEY ("id")
);
