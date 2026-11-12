import { Role } from "@prisma/client";
import { AccessService } from "../src/modules/access/access.service";
import { BANK_TRIAL_DAYS, BANK_TRIAL_LAUNCH_AT, bankTrialPolicy, bankTrialWindow } from "../src/modules/access/bank-trial";
import { PrismaService } from "../src/prisma/prisma.service";

const DAY = 86_400_000;
const launch = new Date("2026-11-11T20:30:00.000Z");
const policy = { days: 14, launchAt: launch };

describe("bank trial: the window", () => {
  it("runs 14 days from sign-up for an account made after the launch", () => {
    const created = new Date(launch.getTime() + 3 * DAY);
    const w = bankTrialWindow(created, policy, new Date(created.getTime() + 2 * DAY))!;
    expect(w.startsAt).toEqual(created);
    expect(w.endsAt).toEqual(new Date(created.getTime() + 14 * DAY));
    expect(w.active).toBe(true);
    expect(w.daysLeft).toBe(12);
  });

  it("counts from the launch for an account that existed before it", () => {
    const created = new Date("2025-01-01T00:00:00.000Z");
    const w = bankTrialWindow(created, policy, new Date(launch.getTime() + DAY / 2))!;
    expect(w.startsAt).toEqual(launch);
    expect(w.active).toBe(true);
    expect(w.daysLeft).toBe(14);
  });

  it("is over on the fifteenth day, and shows a last day as one day left", () => {
    const created = new Date(launch.getTime() + DAY);
    expect(bankTrialWindow(created, policy, new Date(created.getTime() + 14 * DAY - 1000))!.daysLeft).toBe(1);
    const over = bankTrialWindow(created, policy, new Date(created.getTime() + 14 * DAY))!;
    expect(over.active).toBe(false);
    expect(over.daysLeft).toBe(0);
  });

  it("is off when the length is 0, and reads its settings from the environment", () => {
    expect(bankTrialWindow(new Date(), { days: 0, launchAt: launch }, new Date())).toBeNull();
    expect(bankTrialPolicy({})).toEqual({ days: BANK_TRIAL_DAYS, launchAt: new Date(BANK_TRIAL_LAUNCH_AT) });
    expect(bankTrialPolicy({ BANK_TRIAL_DAYS: "0" }).days).toBe(0);
    expect(bankTrialPolicy({ BANK_TRIAL_DAYS: "7", BANK_TRIAL_LAUNCH_AT: "2027-01-01T00:00:00Z" })).toEqual({ days: 7, launchAt: new Date("2027-01-01T00:00:00Z") });
    expect(bankTrialPolicy({ BANK_TRIAL_DAYS: "nonsense", BANK_TRIAL_LAUNCH_AT: "never" })).toEqual({ days: 0, launchAt: new Date(BANK_TRIAL_LAUNCH_AT) });
  });
});

describe("bank trial: AccessService", () => {
  const before = { days: process.env.BANK_TRIAL_DAYS, launch: process.env.BANK_TRIAL_LAUNCH_AT };
  beforeEach(() => {
    process.env.BANK_TRIAL_DAYS = "14";
    process.env.BANK_TRIAL_LAUNCH_AT = "2020-01-01T00:00:00.000Z";
  });
  afterEach(() => {
    process.env.BANK_TRIAL_DAYS = before.days;
    process.env.BANK_TRIAL_LAUNCH_AT = before.launch;
  });

  function service(createdAt: Date | null) {
    const prisma = {
      userRole: { findFirst: jest.fn().mockResolvedValue(null) },
      user: { findUnique: jest.fn().mockResolvedValue(createdAt ? { createdAt } : null) },
      entitlement: { findFirst: jest.fn().mockResolvedValue(null), findMany: jest.fn().mockResolvedValue([]) },
    };
    return { access: new AccessService(prisma as unknown as PrismaService), prisma, role: Role.STUDENT };
  }

  it("opens every subject of the bank to an account in its trial, without an entitlement", async () => {
    const { access, prisma } = service(new Date(Date.now() - 2 * DAY));
    await expect(access.hasActiveQuestionBankAccess("student", "automata")).resolves.toBe(true);
    await expect(access.accessibleQuestionBankSubjects("student", ["automata", "databases", "automata"])).resolves.toEqual(new Set(["automata", "databases"]));
    expect(prisma.entitlement.findFirst).not.toHaveBeenCalled();
    expect(prisma.entitlement.findMany).not.toHaveBeenCalled();
    const trial = await access.bankTrial("student");
    expect(trial?.active).toBe(true);
    expect(trial?.daysLeft).toBe(12);
  });

  it("locks the bank again once the trial is over, unless an entitlement grants it", async () => {
    const { access, prisma } = service(new Date(Date.now() - 15 * DAY));
    await expect(access.hasActiveQuestionBankAccess("student", "automata")).resolves.toBe(false);
    await expect(access.accessibleQuestionBankSubjects("student", ["automata"])).resolves.toEqual(new Set());
    expect(prisma.entitlement.findFirst).toHaveBeenCalled();
    prisma.entitlement.findFirst.mockResolvedValue({ id: "bought" });
    await expect(access.hasActiveQuestionBankAccess("student", "automata")).resolves.toBe(true);
  });

  it("opens courses and resources no wider than before: the trial is the bank only", async () => {
    const { access } = service(new Date());
    await expect(access.hasActiveCourseAccess("student", "course")).resolves.toBe(false);
    await expect(access.hasActiveResourceAccess("student", "resource")).resolves.toBe(false);
  });

  it("does nothing when the trial is turned off", async () => {
    process.env.BANK_TRIAL_DAYS = "0";
    const { access, prisma } = service(new Date());
    await expect(access.hasActiveQuestionBankAccess("student", "automata")).resolves.toBe(false);
    await expect(access.bankTrial("student")).resolves.toBeNull();
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });
});
