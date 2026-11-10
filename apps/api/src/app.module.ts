import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { ScheduleModule } from "@nestjs/schedule";
import { ThrottlerModule } from "@nestjs/throttler";
import { ClientThrottlerGuard } from "./common/client-throttler.guard";
import { noStoreByDefault } from "./common/no-store.middleware";
import { PrismaModule } from "./prisma/prisma.module";
import { HealthModule } from "./health/health.module";
import { AuditModule } from "./modules/audit/audit.module";
import { IdentityModule } from "./modules/identity/identity.module";
import { ContentModule } from "./modules/content/content.module";
import { LearningModule } from "./modules/learning/learning.module";
import { CommerceModule } from "./modules/commerce/commerce.module";
import { IngestionModule } from "./modules/ingestion/ingestion.module";
import { TaxonomyModule } from "./modules/taxonomy/taxonomy.module";
import { QuestionBankModule } from "./modules/question-bank/question-bank.module";
import { AssessmentModule } from "./modules/assessment/assessment.module";
import { PlanningModule } from "./modules/planning/planning.module";
import { AnalyticsModule } from "./modules/analytics/analytics.module";
import { AdmissionsModule } from "./modules/admissions/admissions.module";
import { CrmModule } from "./modules/crm/crm.module";
import { InstructorsModule } from "./modules/instructors/instructors.module";
import { AchievementsModule } from "./modules/achievements/achievements.module";
import { SiteModule } from "./modules/site/site.module";
import { BackupModule } from "./modules/backup/backup.module";

@Module({
  imports: [
    // doc §9: "محدودیت تلاش" (attempt limiting) -- a global default rate
    // limit; auth endpoints tighten this further with @Throttle() overrides.
    // Skipped under Jest (NODE_ENV=test): the e2e suite creates many
    // students in quick succession from one "IP", which would otherwise
    // trip the OTP-specific limit and fail tests that have nothing to do
    // with rate limiting itself.
    ThrottlerModule.forRoot({
      // Per visitor (see ClientThrottlerGuard); a busy admin screen alone
      // makes a dozen calls, so a minute allows a generous 120.
      throttlers: [{ name: "default", ttl: 60_000, limit: 120 }],
      skipIf: () => process.env.NODE_ENV === "test",
    }),
    ScheduleModule.forRoot(),
    PrismaModule,
    HealthModule,
    AuditModule,
    IdentityModule,
    ContentModule,
    LearningModule,
    CommerceModule,
    IngestionModule,
    TaxonomyModule,
    QuestionBankModule,
    AssessmentModule,
    PlanningModule,
    AnalyticsModule,
    AdmissionsModule,
    CrmModule,
    InstructorsModule,
    AchievementsModule,
    SiteModule,
    BackupModule,
  ],
  providers: [{ provide: APP_GUARD, useClass: ClientThrottlerGuard }],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Express 5 (path-to-regexp 8) needs a named wildcard; the braces make it match the root path too.
    consumer.apply(noStoreByDefault).forRoutes("{*splat}");
  }
}
