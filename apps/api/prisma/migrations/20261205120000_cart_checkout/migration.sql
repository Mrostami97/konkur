ALTER TABLE "orders" ADD COLUMN "checkoutKey" TEXT;
CREATE UNIQUE INDEX "orders_userId_checkoutKey_key" ON "orders"("userId", "checkoutKey");
ALTER TABLE "order_items" ADD COLUMN "discountRial" INTEGER;
