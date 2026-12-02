import { Injectable } from "@nestjs/common";
import { Prisma, Role } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";
import { bankTrialPolicy, bankTrialWindow, isTrialQuestion, type BankTrialWindow } from "./bank-trial";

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
   * The account's free trial of the whole bank (./bank-trial.ts), or null when
   * the trial is turned off or the account does not exist.
   */
  async bankTrial(userId: string, tx?: AccessTx, now: Date = new Date()): Promise<BankTrialWindow | null> {
    const policy = bankTrialPolicy();
    if (policy.days <= 0) return null;
    const db = tx ?? this.prisma;
    const user = await db.user.findUnique({ where: { id: userId }, select: { createdAt: true } });
    return user ? bankTrialWindow(user.createdAt, policy, now) : null;
  }

  async inBankTrial(userId: string, tx?: AccessTx): Promise<boolean> {
    return Boolean((await this.bankTrial(userId, tx))?.active);
  }

  /**
   * Paid question-bank access is SUBJECT-scoped (owner decision): a paid grant
   * (or admin role) unlocks 100% of a subject's questions AND their worked
   * solutions. Free-trial access is intentionally NOT included here because
   * the trial unlocks only 50% of questions and never unlocks worked solutions.
   */
  async hasActiveQuestionBankAccess(userId: string, subjectCode: string, tx?: AccessTx): Promise<boolean> {
    if (await this.isAdmin(userId, tx)) return true;
    return this.hasActiveGrant(userId, { questionBankGrants: { some: { subjectCode } } }, tx);
  }

  /**
   * Access tier for a single non-sample question:
   * - "paid": admin or active paid subject grant (all questions + solutions)
   * - "trial": active 7-day trial and question is in the deterministic 50% subset (stem + key, no solution)
   * - "none": locked
   */
  async questionBankAccessFor(
    userId: string,
    subjectCode: string,
    questionId: string,
    tx?: AccessTx,
  ): Promise<"paid" | "trial" | "none"> {
    if (await this.hasActiveQuestionBankAccess(userId, subjectCode, tx)) return "paid";
    if (isTrialQuestion(questionId) && (await this.inBankTrial(userId, tx))) return "trial";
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
    const db = tx ?? this.prisma;
    const now = new Date();
    const entitlements = await db.entitlement.findMany({
      where: {
        userId,
        ...this.entitlementWindow(now),
        product: { questionBankGrants: { some: { subjectCode: { in: distinct } } } },
      },
      select: {
        product: {
          select: {
            questionBankGrants: { where: { subjectCode: { in: distinct } }, select: { subjectCode: true } },
          },
        },
      },
    });
    const accessible = new Set<string>();
    for (const entitlement of entitlements) {
      for (const grant of entitlement.product.questionBankGrants) accessible.add(grant.subjectCode);
    }
    return accessible;
  }
}
