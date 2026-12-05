ALTER TABLE "order_items" DROP COLUMN IF EXISTS "discountRial";
DROP INDEX IF EXISTS "orders_userId_checkoutKey_key";
ALTER TABLE "orders" DROP COLUMN IF EXISTS "checkoutKey";
