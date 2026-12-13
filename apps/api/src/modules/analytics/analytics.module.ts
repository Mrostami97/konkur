import { Module } from "@nestjs/common";
import { IdentityModule } from "../identity/identity.module";
import { AnalyticsAdminController, RankEstimateController, TelemetryPublicController } from "./analytics.controller";
import { AnalyticsService } from "./analytics.service";

@Module({
  imports: [IdentityModule],
  controllers: [RankEstimateController, AnalyticsAdminController, TelemetryPublicController],
  providers: [AnalyticsService],
  exports: [AnalyticsService],
})
export class AnalyticsModule {}
