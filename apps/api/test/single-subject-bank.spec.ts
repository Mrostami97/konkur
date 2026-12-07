import { ProductKind } from "@prisma/client";
import { AccessService } from "../src/modules/access/access.service";
import {
  bankSubjectCodeVariants,
  bankSubjectTitle,
  canonicalBankSubjectCode,
} from "../src/modules/access/bank-subjects";
import { AuditService } from "../src/modules/audit/audit.service";
import { CommerceService } from "../src/modules/commerce/commerce.service";
import { DiscountCodesService } from "../src/modules/commerce/discount-codes.service";
import { LearningService } from "../src/modules/learning/learning.service";
import { PrismaService } from "../src/prisma/prisma.service";

describe("single-subject question bank activation", () => {
  describe("bank-subjects alias resolution", () => {
    it("normalizes legacy subject aliases to canonical 1406 question-bank codes", () => {
      expect(canonicalBankSubjectCode("data-structures")).toBe("data-structures-algorithms");
      expect(canonicalBankSubjectCode("algorithms")).toBe("data-structures-algorithms");
      expect(canonicalBankSubjectCode("data-structures-algorithms")).toBe("data-structures-algorithms");
      expect(canonicalBankSubjectCode("database-systems")).toBe("databases");
      expect(canonicalBankSubjectCode("engineering-probability")).toBe("statistics");
      expect(canonicalBankSubjectCode("probability-statistics")).toBe("statistics");
      expect(canonicalBankSubjectCode("digital-logic")).toBe("digital-logic");
    });

    it("expands alias groups bidirectionally without polluting standalone subjects", () => {
      expect(bankSubjectCodeVariants("data-structures-algorithms")).toEqual([
        "data-structures-algorithms",
        "data-structures",
        "algorithms",
      ]);
      expect(bankSubjectCodeVariants("data-structures")).toContain("data-structures-algorithms");
      expect(bankSubjectCodeVariants("digital-logic")).toEqual(["digital-logic"]);
      expect(bankSubjectTitle("digital-logic")).toBe("مدارهای منطقی");
      expect(bankSubjectTitle("data-structures")).toBe("داده‌ساختارها و الگوریتم‌ها");
    });
  });

  describe("AccessService alias-aware subject checks", () => {
    it("unlocks canonical subject questions when an entitlement carries a legacy alias, without unlocking other subjects", async () => {
      const grantedRows = [{ product: { questionBankGrants: [{ subjectCode: "data-structures" }] } }];
      const prisma = {
        userRole: { findFirst: jest.fn().mockResolvedValue(null) },
        entitlement: {
          findFirst: jest.fn().mockImplementation(async ({ where }: { where: any }) => {
            const some = where?.product?.questionBankGrants?.some;
            const targetCodes: string[] = some?.subjectCode?.in ?? (some?.subjectCode ? [some.subjectCode] : []);
            return targetCodes.includes("data-structures") ? { id: "ent-1" } : null;
          }),
          findMany: jest.fn().mockResolvedValue(grantedRows),
        },
        question: { findMany: jest.fn().mockResolvedValue([]) },
      };
      const access = new AccessService(prisma as unknown as PrismaService);

      await expect(access.hasActiveQuestionBankAccess("student-1", "data-structures-algorithms")).resolves.toBe(true);
      await expect(access.hasActiveQuestionBankAccess("student-1", "automata")).resolves.toBe(false);

      const accessible = await access.accessibleQuestionBankSubjects("student-1", [
        "data-structures-algorithms",
        "automata",
      ]);
      expect(accessible).toEqual(new Set(["data-structures-algorithms"]));

      const allPaid = await access.allAccessibleQuestionBankSubjects("student-1");
      expect(allPaid).toEqual(["data-structures-algorithms"]);
    });
  });

  describe("CommerceService.grantSubjectBankEntitlement", () => {
    function makeFixture(existingProducts: any[] = []) {
      const products = [...existingProducts];
      const entitlements: any[] = [];
      const prisma: any = {
        subject: { findFirst: jest.fn().mockResolvedValue(null) },
        question: { findFirst: jest.fn().mockResolvedValue(null) },
        user: {
          findUnique: jest.fn().mockImplementation(async ({ where }: any) =>
            where.id === "user-1" ? { id: "user-1" } : null,
          ),
        },
        product: {
          findMany: jest.fn().mockImplementation(async () => products),
          findUnique: jest.fn().mockImplementation(async ({ where }: any) => {
            if (where.slug) return products.find((p) => p.slug === where.slug) ?? null;
            if (where.id) return products.find((p) => p.id === where.id) ?? null;
            return null;
          }),
          create: jest.fn().mockImplementation(async ({ data }: any) => {
            const created = {
              id: `prod-${products.length + 1}`,
              slug: data.slug,
              title: data.title,
              description: data.description,
              kind: data.kind,
              isActive: true,
              courseId: null,
              courseGrants: [],
              questionBankGrants: data.questionBankGrants.create,
              createdAt: new Date(),
            };
            products.push(created);
            return created;
          }),
        },
        entitlement: {
          create: jest.fn().mockImplementation(async ({ data }: any) => {
            const row = {
              id: `ent-${entitlements.length + 1}`,
              ...data,
              revokedAt: null,
              endAt: data.endAt ?? null,
              createdAt: new Date(),
            };
            entitlements.push(row);
            return row;
          }),
          findMany: jest.fn().mockImplementation(async () =>
            entitlements.map((row) => {
              const prod = products.find((p) => p.id === row.productId);
              return {
                ...row,
                user: { id: "user-1", phone: "09121234567", profile: { firstName: "علی", lastName: "رضایی", displayName: null } },
                product: {
                  id: prod.id,
                  slug: prod.slug,
                  title: prod.title,
                  kind: prod.kind,
                  questionBankGrants: prod.questionBankGrants,
                },
              };
            }),
          ),
        },
        $transaction: jest.fn().mockImplementation(async (fn: any) => fn(prisma)),
      };
      const audit = { log: jest.fn().mockResolvedValue(undefined) } as unknown as AuditService;
      const learning = { enrollFromEntitlement: jest.fn() } as unknown as LearningService;
      const discounts = {} as unknown as DiscountCodesService;
      const commerce = new CommerceService(prisma as unknown as PrismaService, audit, learning, discounts);
      return { commerce, prisma, audit, products, entitlements };
    }

    it("auto-creates a canonical QUESTION_BANK product when none exists and activates the entitlement immediately", async () => {
      const { commerce, products, entitlements, audit } = makeFixture();

      const res = await commerce.grantSubjectBankEntitlement(
        "admin-1",
        "user-1",
        "digital-logic",
        "GIFT",
        "هدیه بانک مدار منطقی",
      );

      expect(res.subjectCode).toBe("digital-logic");
      expect(res.product).toMatchObject({
        slug: "question-bank-digital-logic",
        title: "بانک سؤال مدارهای منطقی",
        kind: ProductKind.QUESTION_BANK,
      });
      expect(products).toHaveLength(1);
      expect(entitlements).toHaveLength(1);
      expect(entitlements[0].startAt).toBeInstanceOf(Date);
      expect(entitlements[0].startAt.getTime()).toBeLessThanOrEqual(Date.now());
      expect((audit.log as jest.Mock).mock.calls.map((c) => c[0].action)).toEqual([
        "product.created",
        "entitlement.granted_manually",
      ]);

      // Second grant for the same subject (even via an alias) reuses the existing product.
      await commerce.grantSubjectBankEntitlement("admin-1", "user-1", "digital-logic", "MANUAL", "تمدید");
      expect(products).toHaveLength(1);
      expect(entitlements).toHaveLength(2);

      const listed = await commerce.listAdminEntitlements({ q: "۰۹۱۲۱۲۳" });
      expect(listed).toHaveLength(2);
      expect(listed[0]).toMatchObject({
        status: "ACTIVE",
        user: { phone: "09121234567", name: "علی رضایی" },
        product: { questionBankSubjects: ["digital-logic"] },
      });
    });

    it("resolves legacy alias input (`data-structures`) to canonical `data-structures-algorithms`", async () => {
      const { commerce, products } = makeFixture();
      const res = await commerce.grantSubjectBankEntitlement(
        "admin-1",
        "user-1",
        "data-structures",
        "MANUAL",
        "فعال‌سازی بانک ساختمان داده",
      );
      expect(res.subjectCode).toBe("data-structures-algorithms");
      expect(products[0].slug).toBe("question-bank-data-structures-algorithms");
      expect(products[0].questionBankGrants).toEqual([{ subjectCode: "data-structures-algorithms" }]);
    });
  });
});
