-- Anonymous SEO & UX telemetry tables (zero PII: no user IDs, IPs, or sessions).
CREATE TABLE "site_search_logs" (
    "id" TEXT NOT NULL,
    "query" TEXT NOT NULL,
    "resultCount" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "site_search_logs_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "site_search_logs_createdAt_idx" ON "site_search_logs"("createdAt");
CREATE INDEX "site_search_logs_query_idx" ON "site_search_logs"("query");
CREATE INDEX "site_search_logs_resultCount_createdAt_idx" ON "site_search_logs"("resultCount", "createdAt");

CREATE TABLE "web_vital_samples" (
    "id" TEXT NOT NULL,
    "metric" TEXT NOT NULL,
    "value" DOUBLE PRECISION NOT NULL,
    "rating" TEXT NOT NULL,
    "routeGroup" TEXT NOT NULL,
    "device" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "web_vital_samples_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "web_vital_samples_createdAt_idx" ON "web_vital_samples"("createdAt");
CREATE INDEX "web_vital_samples_metric_createdAt_idx" ON "web_vital_samples"("metric", "createdAt");
CREATE INDEX "web_vital_samples_routeGroup_metric_createdAt_idx" ON "web_vital_samples"("routeGroup", "metric", "createdAt");
