import { Injectable } from "@nestjs/common";
import { Prisma, QuestionQuality, Role } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { bankTrialPolicy, bankTrialWindow, isTrialQuestion, type BankTrialPolicy, type BankTrialWindow } from "./bank-trial";
import { bankSubjectCodeVariants, canonicalBankSubjectCode } from "./bank-subjects";

export type AccessTx = PrismaService | Prisma.TransactionClient;

/**
 * Single source of truth for "does this user have an active entitlement
 * granting X". Before this service existed, the entitlement-window
 * predicate (`startAt <= now`, `revokedAt: null`, `endAt` null or in the
 * future) was hand-copied in three places:
 *   - learning.service.ts `hasActiveCourseEntitlement`
 *   - content/editorial.service.ts `canAccessResource`
 *   - planning/planning.service.ts `canAccessResourceInPlan`
 * All three now delegate to the methods below so a future fix to the window
 * logic (grace periods, refund handling, etc.) protects every caller at
 * once instead of needing three coordinated edits.
 *
 * Access is resolved by reading Entitlement -> Product -> grant tables at
 * request time. There is no separate "access" table to keep in sync.
 */
@Injectable()
export class AccessService {
  constructor(private readonly prisma: PrismaService) {}

  private entitlementWindow(now: Date): Prisma.EntitlementWhereInput {
    return {
      startAt: { lte: now },
      revokedAt: null,
      OR: [{ endAt: null }, { endAt: { gt: now } }],
    };
  }

  /**
   * The site's admin sees everything a buyer could unlock (owner, 2026-10-19):
   * the whole question bank, every course and every resource, without
   * holding an entitlement for each.
   */
  async isAdmin(userId: string, tx?: AccessTx): Promise<boolean> {
    const db = tx ?? this.prisma;
    const role = await db.userRole.findFirst({ where: { userId, role: Role.ADMIN }, select: { id: true } });
    return Boolean(role);
  }

  private async hasActiveGrant(
    userId: string,
    productWhere: Prisma.ProductWhereInput,
    tx?: AccessTx,
  ): Promise<boolean> {
    const db = tx ?? this.prisma;
    const now = new Date();
    const entitlement = await db.entitlement.findFirst({
      where: { userId, ...this.entitlementWindow(now), product: productWhere },
      select: { id: true },
    });
    return Boolean(entitlement);
  }

  /**
   * The active entitlements a user holds for one product, oldest first.
   *
   * Unlike the boolean helpers, this returns the rows themselves, because
   * consultation session quota is counted per entitlement: buying the same
   * package twice gives two independent quotas, and a booking has to say
   * which one it draws against. Oldest first so the quota that expires
   * soonest is the one spent first.
   */
  async activeEntitlementsForProduct(userId: string, productId: string, tx?: AccessTx) {
    const db = tx ?? this.prisma;
    return db.entitlement.findMany({
      where: { userId, productId, ...this.entitlementWindow(new Date()) },
      select: { id: true, startAt: true, endAt: true },
      orderBy: { startAt: "asc" },
    });
  }

  /** Course access: bought directly (Product.courseId) or via an explicit
   * ProductCourseGrant (a bundle/multi-course product). */
  async hasActiveCourseAccess(userId: string, courseId: string, tx?: AccessTx): Promise<boolean> {
    if (await this.isAdmin(userId, tx)) return true;
    return this.hasActiveGrant(userId, { OR: [{ courseId }, { courseGrants: { some: { courseId } } }] }, tx);
  }

  /** Resource access: sold on its own (ProductResourceGrant), or a handout
   * of a course the user has access to (CourseMaterial) -- the course bought
   * directly or through a bundle's ProductCourseGrant. */
  async hasActiveResourceAccess(userId: string, resourceId: string, tx?: AccessTx): Promise<boolean> {
    if (await this.isAdmin(userId, tx)) return true;
    const withHandout = { materials: { some: { resourceId } } };
    return this.hasActiveGrant(
      userId,
      {
        OR: [
          { resourceGrants: { some: { resourceId } } },
          { course: withHandout },
          { courseGrants: { some: { course: withHandout } } },
        ],
      },
      tx,
    );
  }

  /**
   * Whether the user bought this resource itself -- a product that grants it
   * directly, sold on its own or inside a bundle -- as opposed to reading it
   * as a handout of a course they hold. Only a resource bought as itself is
   * stamped with the reader's name (owner, 2026-10-06): a handout that comes
   * with a video course is served as it is.
   */
  async hasDirectResourceGrant(userId: string, resourceId: string, tx?: AccessTx): Promise<boolean> {
    return this.hasActiveGrant(userId, { resourceGrants: { some: { resourceId } } }, tx);
  }

  /** Whether the user reads this resource as a handout of a course they hold. */
  async hasResourceViaCourse(userId: string, resourceId: string, tx?: AccessTx): Promise<boolean> {
    const withHandout = { materials: { some: { resourceId } } };
    return this.hasActiveGrant(userId, { OR: [{ course: withHandout }, { courseGrants: { some: { course: withHandout } } }] }, tx);
  }

  /**
   * The active question-bank trial policy: reads the admin-configured singleton
   * row (`bank_trial_settings` id = "default") when present, otherwise falls
   * back to environment/code defaults (`bankTrialPolicy`).
   */
  async getBankTrialPolicy(tx?: AccessTx): Promise<BankTrialPolicy> {
    const db = tx ?? this.prisma;
    const saved = await db.bankTrialSettings?.findUnique({ where: { id: "default" } });
    if (saved) {
      return {
        days: Math.max(0, Math.floor(saved.days)),
        launchAt: saved.launchAt,
        questionPercent: Math.max(0, Math.min(100, Math.floor(saved.questionPercent))),
        maxQuestionsPerSubject:
          saved.maxQuestionsPerSubject != null && saved.maxQuestionsPerSubject > 0
            ? Math.floor(saved.maxQuestionsPerSubject)
            : null,
        showSolutions: Boolean(saved.showSolutions),
      };
    }
    return bankTrialPolicy();
  }

  /**
   * The account's free trial window (./bank-trial.ts), or null when the trial
   * is turned off or the account does not exist.
   */
  async bankTrial(userId: string, tx?: AccessTx, now: Date = new Date()): Promise<BankTrialWindow | null> {
    const policy = await this.getBankTrialPolicy(tx);
    if (policy.days <= 0) return null;
    const db = tx ?? this.prisma;
    const user = await db.user.findUnique({ where: { id: userId }, select: { createdAt: true } });
    return user ? bankTrialWindow(user.createdAt, policy, now) : null;
  }

  async inBankTrial(userId: string, tx?: AccessTx): Promise<boolean> {
    return Boolean((await this.bankTrial(userId, tx))?.active);
  }

  /**
   * When a per-subject numeric cap (`maxQuestionsPerSubject`) is configured,
   * returns the deterministic set of non-sample question IDs allowed by the
   * trial across `subjectCodes`. Returns null when no numeric cap is active
   * (callers only need `isTrialQuestion(id, policy.questionPercent)`).
   */
  async trialCappedQuestionIds(
    subjectCodes: string[],
    policy: Pick<BankTrialPolicy, "questionPercent" | "maxQuestionsPerSubject">,
    tx?: AccessTx,
  ): Promise<Set<string> | null> {
    if (policy.maxQuestionsPerSubject === null) return null;
    const cap = policy.maxQuestionsPerSubject;
    const distinct = [...new Set(subjectCodes)];
    if (distinct.length === 0 || policy.questionPercent <= 0 || cap <= 0) return new Set();
    const db = tx ?? this.prisma;
    const rows = await db.question.findMany({
      where: {
        retiredAt: null,
        qualityTier: { not: QuestionQuality.DRAFT },
        isSample: false,
        subjectCode: { in: distinct },
      },
      select: { id: true, subjectCode: true },
      orderBy: [{ examYear: "desc" }, { examCode: "asc" }, { questionNumber: "asc" }, { id: "asc" }],
    });
    const counts = new Map<string, number>();
    const allowed = new Set<string>();
    for (const row of rows) {
      if (!isTrialQuestion(row.id, policy.questionPercent)) continue;
      const seen = counts.get(row.subjectCode) ?? 0;
      if (seen >= cap) continue;
      counts.set(row.subjectCode, seen + 1);
      allowed.add(row.id);
    }
    return allowed;
  }

  async isQuestionInTrial(
    subjectCode: string,
    questionId: string,
    policy: Pick<BankTrialPolicy, "questionPercent" | "maxQuestionsPerSubject">,
    tx?: AccessTx,
  ): Promise<boolean> {
    if (!isTrialQuestion(questionId, policy.questionPercent)) return false;
    const capped = await this.trialCappedQuestionIds([subjectCode], policy, tx);
    return capped ? capped.has(questionId) : true;
  }

  /**
   * Paid question-bank access is SUBJECT-scoped (owner decision): a paid grant
   * (or admin role) unlocks 100% of a subject's questions AND their worked
   * solutions. Free-trial access is intentionally NOT included here because
   * the trial unlocks only the configured share/cap of questions and respects
   * `showSolutions`.
   */
  async hasActiveQuestionBankAccess(userId: string, subjectCode: string, tx?: AccessTx): Promise<boolean> {
    if (await this.isAdmin(userId, tx)) return true;
    const variants = bankSubjectCodeVariants(subjectCode);
    if (variants.length === 0) return false;
    return this.hasActiveGrant(
      userId,
      {
        questionBankGrants: {
          some: variants.length === 1 ? { subjectCode: variants[0] } : { subjectCode: { in: variants } },
        },
      },
      tx,
    );
  }

  /**
   * Access tier for a single non-sample question:
   * - "paid": admin or active paid subject grant (all questions + solutions)
   * - "trial": active free trial and question is inside the configured share/cap
   * - "none": locked
   */
  async questionBankAccessFor(
    userId: string,
    subjectCode: string,
    questionId: string,
    tx?: AccessTx,
  ): Promise<"paid" | "trial" | "none"> {
    if (await this.hasActiveQuestionBankAccess(userId, subjectCode, tx)) return "paid";
    const trial = await this.bankTrial(userId, tx);
    if (trial?.active && (await this.isQuestionInTrial(subjectCode, questionId, trial, tx))) return "trial";
    return "none";
  }

  /**
   * Batched form for list endpoints: given the distinct subjectCodes on a
   * page of questions, returns the subset the user has PAID bank access
   * to (admin or active entitlement), in one query instead of one-per-row.
   */
  async accessibleQuestionBankSubjects(
    userId: string,
    subjectCodes: string[],
    tx?: AccessTx,
  ): Promise<Set<string>> {
    const distinct = [...new Set(subjectCodes)];
    if (distinct.length === 0) return new Set();
    if (await this.isAdmin(userId, tx)) return new Set(distinct);
    const expanded = [...new Set(distinct.flatMap((code) => bankSubjectCodeVariants(code)))];
    if (expanded.length === 0) return new Set();
    const db = tx ?? this.prisma;
    const now = new Date();
    const entitlements = await db.entitlement.findMany({
      where: {
        userId,
        ...this.entitlementWindow(now),
        product: { questionBankGrants: { some: { subjectCode: { in: expanded } } } },
      },
      select: {
        product: {
          select: {
            questionBankGrants: { where: { subjectCode: { in: expanded } }, select: { subjectCode: true } },
          },
        },
      },
    });
    const grantedCanonicals = new Set<string>();
    for (const entitlement of entitlements) {
      for (const grant of entitlement.product.questionBankGrants) {
        grantedCanonicals.add(canonicalBankSubjectCode(grant.subjectCode));
      }
    }
    const accessible = new Set<string>();
    for (const code of distinct) {
      if (grantedCanonicals.has(canonicalBankSubjectCode(code))) accessible.add(code);
    }
    return accessible;
  }

  /**
   * Every canonical subject code whose paid question bank is currently active
   * for `userId` (used by `/questions/trial` and student library views).
   */
  async allAccessibleQuestionBankSubjects(userId: string, tx?: AccessTx): Promise<string[]> {
    const db = tx ?? this.prisma;
    if (await this.isAdmin(userId, tx)) {
      const rows =
        (await db.question?.findMany({
          where: { retiredAt: null, qualityTier: { not: QuestionQuality.DRAFT } },
          distinct: ["subjectCode"],
          select: { subjectCode: true },
        })) ?? [];
      return [...new Set(rows.map((row) => canonicalBankSubjectCode(row.subjectCode)))].sort();
    }
    const now = new Date();
    const entitlements = await db.entitlement.findMany({
      where: {
        userId,
        ...this.entitlementWindow(now),
        product: { questionBankGrants: { some: {} } },
      },
      select: {
        product: {
          select: {
            questionBankGrants: { select: { subjectCode: true } },
          },
        },
      },
    });
    const subjects = new Set<string>();
    for (const entitlement of entitlements) {
      for (const grant of entitlement.product.questionBankGrants) {
        subjects.add(canonicalBankSubjectCode(grant.subjectCode));
      }
    }
    return [...subjects].sort();
  }
}
