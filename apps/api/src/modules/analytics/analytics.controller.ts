import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, Query, Req, UseGuards } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import { Role } from "@prisma/client";
import { SessionAuthGuard, RequestWithUser } from "../identity/guards/session-auth.guard";
import { RolesGuard } from "../identity/guards/roles.guard";
import { Roles } from "../identity/guards/roles.decorator";
import { AnalyticsService } from "./analytics.service";
import { EstimateRankDto } from "./dto/estimate-rank.dto";
import { RecordWebVitalDto } from "./dto/web-vital.dto";

@Controller("analytics")
export class TelemetryPublicController {
  constructor(private readonly analytics: AnalyticsService) {}

  /** Anonymous Real User Monitoring Core Web Vitals ingestion (zero PII). */
  @Post("web-vitals")
  @HttpCode(HttpStatus.ACCEPTED)
  @Throttle({ default: { limit: 60, ttl: 60_000 } })
  recordWebVital(@Body() dto: RecordWebVitalDto) {
    return this.analytics.recordWebVital(dto);
  }
}

@Controller("me/rank-estimates")
@UseGuards(SessionAuthGuard)
export class RankEstimateController {
  constructor(private readonly analytics: AnalyticsService) {}

  @Post()
  estimate(@Req() req: RequestWithUser, @Body() dto: EstimateRankDto) {
    return this.analytics.estimateRank(req.user!.id, dto);
  }

  @Get()
  list(@Req() req: RequestWithUser) {
    return this.analytics.listMyEstimates(req.user!.id);
  }

  @Get("latest")
  latest(@Req() req: RequestWithUser) {
    return this.analytics.getLatestEstimate(req.user!.id);
  }

  @Get("programs/:programId/acceptance-chance")
  acceptanceChance(@Param("programId") programId: string, @Req() req: RequestWithUser) {
    return this.analytics.getAcceptanceChance(req.user!.id, programId);
  }
}

@Controller("admin/analytics")
@UseGuards(SessionAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class AnalyticsAdminController {
  constructor(private readonly analytics: AnalyticsService) {}

  @Post("backtest")
  runBacktest() {
    return this.analytics.runBacktest();
  }

  @Get("backtests")
  listBacktests() {
    return this.analytics.listBacktests();
  }

  @Get("seo-telemetry")
  seoTelemetry(@Query("days") days?: string) {
    const parsed = days ? Number(days) : 30;
    return this.analytics.getSeoTelemetry(Number.isFinite(parsed) ? parsed : 30);
  }
}
