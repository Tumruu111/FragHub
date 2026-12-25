-- An invoice remembers which plan it pays for, so the box matches what was
-- paid even if the subscriber changes plan afterwards.

-- AlterTable
ALTER TABLE "SubscriptionInvoice" ADD COLUMN     "plan" "SubscriptionPlan";

UPDATE "SubscriptionInvoice" i SET "plan" = s."plan"
FROM "Subscription" s WHERE s."id" = i."subscriptionId";

ALTER TABLE "SubscriptionInvoice" ALTER COLUMN "plan" SET NOT NULL;
