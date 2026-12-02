import { Role } from "@prisma/client";
import { AccessService } from "../src/modules/access/access.service";
import {
  BANK_TRIAL_DAYS,
  BANK_TRIAL_LAUNCH_AT,
  BANK_TRIAL_QUESTION_PERCENT,
  bankTrialPolicy,
  bankTrialWindow,
  isTrialQuestion,
  trialQuestionBucket,
  type BankTrialPolicy,
} from "../src/modules/access/bank-trial";
import { PrismaService } from "../src/prisma/prisma.service";

const DAY = 86_400_000;
const launch = new Date("2026-11-11T20:30:00.000Z");
const policy: BankTrialPolicy = {
  days: 7,
  launchAt: launch,
  questionPercent: 50,
  maxQuestionsPerSubject: null,
  showSolutions: false,
};

describe("bank trial: the window", () => {
  it("defaults to 7 days and runs 7 days from sign-up for an account made after the launch", () => {
    expect(BANK_TRIAL_DAYS).toBe(7);
    expect(BANK_TRIAL_QUESTION_PERCENT).toBe(50);
    const created = new Date(launch.getTime() + 3 * DAY);
    const w = bankTrialWindow(created, policy, new Date(created.getTime() + 2 * DAY))!;
    expect(w.startsAt).toEqual(created);
    expect(w.endsAt).toEqual(new Date(created.getTime() + 7 * DAY));
    expect(w.active).toBe(true);
    expect(w.daysLeft).toBe(5);
    expect(w.questionPercent).toBe(50);
    expect(w.maxQuestionsPerSubject).toBeNull();
    expect(w.showSolutions).toBe(false);
  });

  it("counts from the launch for an account that existed before it", () => {
    const created = new Date("2025-01-01T00:00:00.000Z");
    const w = bankTrialWindow(created, policy, new Date(launch.getTime() + DAY / 2))!;
    expect(w.startsAt).toEqual(launch);
    expect(w.active).toBe(true);
    expect(w.daysLeft).toBe(7);
  });

  it("is over on the eighth day, and shows a last day as one day left", () => {
    const created = new Date(launch.getTime() + DAY);
    expect(bankTrialWindow(created, policy, new Date(created.getTime() + 7 * DAY - 1000))!.daysLeft).toBe(1);
    const over = bankTrialWindow(created, policy, new Date(created.getTime() + 7 * DAY))!;
    expect(over.active).toBe(false);
    expect(over.daysLeft).toBe(0);
  });

  it("is off when the length is 0, and reads its settings from the environment", () => {
    expect(bankTrialWindow(new Date(), { ...policy, days: 0 }, new Date())).toBeNull();
    expect(bankTrialPolicy({})).toEqual({
      days: BANK_TRIAL_DAYS,
      launchAt: new Date(BANK_TRIAL_LAUNCH_AT),
      questionPercent: BANK_TRIAL_QUESTION_PERCENT,
      maxQuestionsPerSubject: null,
      showSolutions: false,
    });
    expect(bankTrialPolicy({ BANK_TRIAL_DAYS: "0" }).days).toBe(0);
    expect(
      bankTrialPolicy({
        BANK_TRIAL_DAYS: "14",
        BANK_TRIAL_LAUNCH_AT: "2027-01-01T00:00:00Z",
        BANK_TRIAL_QUESTION_PERCENT: "30",
      }),
    ).toEqual({
      days: 14,
      launchAt: new Date("2027-01-01T00:00:00Z"),
      questionPercent: 30,
      maxQuestionsPerSubject: null,
      showSolutions: false,
    });
    expect(bankTrialPolicy({ BANK_TRIAL_DAYS: "nonsense", BANK_TRIAL_LAUNCH_AT: "never" })).toEqual({
      days: 0,
      launchAt: new Date(BANK_TRIAL_LAUNCH_AT),
      questionPercent: BANK_TRIAL_QUESTION_PERCENT,
      maxQuestionsPerSubject: null,
      showSolutions: false,
    });
  });

  it("splits questions deterministically by configured percentage", () => {
    let open50 = 0;
    let open25 = 0;
    for (let i = 0; i < 400; i += 1) {
      const id = `q-${i}`;
      const bucket = trialQuestionBucket(id);
      expect(bucket).toBeGreaterThanOrEqual(0);
      expect(bucket).toBeLessThan(100);
      expect(isTrialQuestion(id, 0)).toBe(false);
      expect(isTrialQuestion(id, 100)).toBe(true);
      expect(isTrialQuestion(id, 50)).toBe(isTrialQuestion(id));
      if (isTrialQuestion(id, 50)) open50 += 1;
      if (isTrialQuestion(id, 25)) open25 += 1;
    }
    expect(open50).toBeGreaterThan(160);
    expect(open50).toBeLessThan(240);
    expect(open25).toBeGreaterThan(60);
    expect(open25).toBeLessThan(140);
  });
});

describe("bank trial: AccessService", () => {
  const before = { days: process.env.BANK_TRIAL_DAYS, launch: process.env.BANK_TRIAL_LAUNCH_AT };
  beforeEach(() => {
    process.env.BANK_TRIAL_DAYS = "7";
    process.env.BANK_TRIAL_LAUNCH_AT = "2020-01-01T00:00:00.000Z";
  });
  afterEach(() => {
    process.env.BANK_TRIAL_DAYS = before.days;
    process.env.BANK_TRIAL_LAUNCH_AT = before.launch;
  });

  function service(
    createdAt: Date | null,
    savedSettings: {
      days: number;
      questionPercent: number;
      maxQuestionsPerSubject: number | null;
      showSolutions: boolean;
      launchAt: Date;
    } | null = null,
    questions: { id: string; subjectCode: string }[] = [],
  ) {
    const prisma = {
      bankTrialSettings: { findUnique: jest.fn().mockResolvedValue(savedSettings) },
      userRole: { findFirst: jest.fn().mockResolvedValue(null) },
      user: { findUnique: jest.fn().mockResolvedValue(createdAt ? { createdAt } : null) },
      entitlement: { findFirst: jest.fn().mockResolvedValue(null), findMany: jest.fn().mockResolvedValue([]) },
      question: { findMany: jest.fn().mockResolvedValue(questions) },
    };
    return { access: new AccessService(prisma as unknown as PrismaService), prisma, role: Role.STUDENT };
  }

  function pickId(inTrialHalf: boolean): string {
    for (let i = 0; i < 200; i += 1) {
      const id = `test-question-${i}`;
      if (isTrialQuestion(id) === inTrialHalf) return id;
    }
    throw new Error("unable to find sample id");
  }

  it("grants trial access to the open 50% without granting paid subject access", async () => {
    const { access, prisma } = service(new Date(Date.now() - 2 * DAY));
    const openId = pickId(true);
    const lockedId = pickId(false);

    // Paid-subject checks stay false during a free trial.
    await expect(access.hasActiveQuestionBankAccess("student", "automata")).resolves.toBe(false);
    await expect(access.accessibleQuestionBankSubjects("student", ["automata", "databases"])).resolves.toEqual(new Set());

    // Per-question tier splits 50/50 between "trial" and "none".
    await expect(access.questionBankAccessFor("student", "automata", openId)).resolves.toBe("trial");
    await expect(access.questionBankAccessFor("student", "automata", lockedId)).resolves.toBe("none");

    const trial = await access.bankTrial("student");
    expect(trial?.active).toBe(true);
    expect(trial?.daysLeft).toBe(5);

    // Once a paid entitlement exists, both halves become "paid".
    prisma.entitlement.findFirst.mockResolvedValue({ id: "bought" });
    await expect(access.questionBankAccessFor("student", "automata", openId)).resolves.toBe("paid");
    await expect(access.questionBankAccessFor("student", "automata", lockedId)).resolves.toBe("paid");
  });

  it("prefers saved admin settings over env defaults and enforces maxQuestionsPerSubject", async () => {
    process.env.BANK_TRIAL_DAYS = "0";
    const { access } = service(
      new Date(Date.now() - 2 * DAY),
      {
        days: 10,
        questionPercent: 100,
        maxQuestionsPerSubject: 1,
        showSolutions: true,
        launchAt: new Date("2020-01-01T00:00:00.000Z"),
      },
      [
        { id: "q-first", subjectCode: "automata" },
        { id: "q-second", subjectCode: "automata" },
      ],
    );

    const trial = await access.bankTrial("student");
    expect(trial).toMatchObject({
      days: 10,
      active: true,
      daysLeft: 8,
      questionPercent: 100,
      maxQuestionsPerSubject: 1,
      showSolutions: true,
    });
    await expect(access.questionBankAccessFor("student", "automata", "q-first")).resolves.toBe("trial");
    await expect(access.questionBankAccessFor("student", "automata", "q-second")).resolves.toBe("none");
  });

  it("locks both halves once the 7-day trial is over, unless a paid entitlement grants it", async () => {
    const { access, prisma } = service(new Date(Date.now() - 8 * DAY));
    const openId = pickId(true);
    await expect(access.questionBankAccessFor("student", "automata", openId)).resolves.toBe("none");
    expect(prisma.entitlement.findFirst).toHaveBeenCalled();
    prisma.entitlement.findFirst.mockResolvedValue({ id: "bought" });
    await expect(access.hasActiveQuestionBankAccess("student", "automata")).resolves.toBe(true);
    await expect(access.questionBankAccessFor("student", "automata", openId)).resolves.toBe("paid");
  });

  it("opens courses and resources no wider than before: the trial is the bank only", async () => {
    const { access } = service(new Date());
    await expect(access.hasActiveCourseAccess("student", "course")).resolves.toBe(false);
    await expect(access.hasActiveResourceAccess("student", "resource")).resolves.toBe(false);
  });

  it("does nothing when the trial is turned off", async () => {
    process.env.BANK_TRIAL_DAYS = "0";
    const { access, prisma } = service(new Date());
    const openId = pickId(true);
    await expect(access.questionBankAccessFor("student", "automata", openId)).resolves.toBe("none");
    await expect(access.bankTrial("student")).resolves.toBeNull();
    expect(prisma.user.findUnique).not.toHaveBeenCalled();
  });
});
