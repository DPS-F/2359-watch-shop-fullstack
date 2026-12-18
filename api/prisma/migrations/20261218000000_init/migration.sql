CREATE TABLE "Brand" (
  "id" SERIAL NOT NULL, "name" TEXT NOT NULL, "country" TEXT NOT NULL,
  "description" TEXT NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "Brand_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Category" (
  "id" SERIAL NOT NULL, "name" TEXT NOT NULL, "description" TEXT NOT NULL,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "Watch" (
  "id" SERIAL NOT NULL, "name" TEXT NOT NULL, "description" TEXT NOT NULL,
  "price" INTEGER NOT NULL, "stock" INTEGER NOT NULL DEFAULT 0, "movement" TEXT NOT NULL,
  "diameter" INTEGER NOT NULL, "image" TEXT NOT NULL, "brandId" INTEGER NOT NULL,
  "categoryId" INTEGER NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL, CONSTRAINT "Watch_pkey" PRIMARY KEY ("id"),
  CONSTRAINT "Watch_price_positive" CHECK ("price" > 0),
  CONSTRAINT "Watch_stock_nonnegative" CHECK ("stock" >= 0),
  CONSTRAINT "Watch_diameter_range" CHECK ("diameter" BETWEEN 20 AND 60)
);
CREATE UNIQUE INDEX "Brand_name_key" ON "Brand"("name");
CREATE UNIQUE INDEX "Category_name_key" ON "Category"("name");
CREATE UNIQUE INDEX "Watch_brandId_name_key" ON "Watch"("brandId", "name");
CREATE INDEX "Watch_brandId_idx" ON "Watch"("brandId");
CREATE INDEX "Watch_categoryId_idx" ON "Watch"("categoryId");
ALTER TABLE "Watch" ADD CONSTRAINT "Watch_brandId_fkey" FOREIGN KEY ("brandId") REFERENCES "Brand"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Watch" ADD CONSTRAINT "Watch_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
