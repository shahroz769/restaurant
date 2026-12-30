CREATE TABLE "order_alerts" (
	"id" text PRIMARY KEY,
	"orderNumber" text NOT NULL,
	"subscription" jsonb NOT NULL
);
--> statement-breakpoint
CREATE INDEX "order_alerts_orderNumber_index" ON "order_alerts" ("orderNumber");--> statement-breakpoint
ALTER TABLE "order_alerts" ADD CONSTRAINT "order_alerts_orderNumber_orders_number_fkey" FOREIGN KEY ("orderNumber") REFERENCES "orders"("number") ON DELETE CASCADE;