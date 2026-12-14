import { BadRequestException, Injectable, NotFoundException, Optional } from "@nestjs/common";
import { Degree, Prisma, QuestionQuality } from "@prisma/client";
import { qualityTierOf } from "../ingestion/question-payload";
import { PrismaService } from "../../prisma/prisma.service";
import { IngestionService } from "../ingestion/ingestion.service";
import { ObjectStorageService } from "../ingestion/object-storage.service";
import { parseImageDimensions, type ImageDimensions } from "../ingestion/image-dimensions";
import { AccessService } from "../access/access.service";
import { isTrialQuestion } from "../access/bank-trial";
import { AuditService } from "../audit/audit.service";
import { PracticeService, type Collection } from "./practice.service";
import { CreateQuestionDto } from "./dto/create-question.dto";
import { UpdateBankTrialSettingsDto } from "./dto/bank-trial-settings.dto";
import { originSqlClause, questionOriginWhere, universitySqlCondition, type QuestionOrigin } from "./question-origin";
import type { SessionUser } from "../identity/identity.service";

export interface QuestionFilters {
  subjectCode?: string;
  topicCode?: string;
  /** Any of these topics: a whole syllabus chapter, sent as its topics. */
  topicCodes?: string[];
  /** One of the student's smart collections (practice.service.ts); needs a signed-in requester. */
  collection?: Collection;
  examDegree?: "master" | "phd";
  examMajor?: string;
  examYear?: number;
  /** Filter by question origin: official Konkur exams vs university-sourced authored bank. */
  origin?: QuestionOrigin;
  q?: string;
  page?: number;
  pageSize?: number;
  /** Admin only: one quality tier, e.g. the DRAFT review queue. */
  qualityTier?: QuestionQuality;
  /** Only questions with a worked solution (GOLD: checked and solved, see qualityTierOf). */
  solved?: boolean;
  /** Only the free samples. */
  sample?: boolean;
}

/** What every student-facing read requires: in the bank, and checked. */
const STUDENT_VISIBLE: Prisma.QuestionWhereInput = { retiredAt: null, qualityTier: { not: QuestionQuality.DRAFT } };

/**
 * The projection returned for a question's stem/body -- the shared shape of
 * both a sample question and a non-sample question the caller is entitled
 * to see the body of. It structurally excludes `correctOption` and
 * `solutionBlocks`; those are only ever added via ANSWERED_QUESTION_SELECT
 * below, never appended in application code, so the answer key cannot leak
 * by forgetting a `delete` somewhere.
 */
const PUBLIC_QUESTION_SELECT = {
  id: true,
  externalId: true,
  examDegree: true,
  examMajor: true,
  examYear: true,
  subjectCode: true,
  topicCodes: true,
  examCode: true,
  bookletNumber: true,
  questionNumber: true,
  sectionTitle: true,
  qualityTier: true,
  passage: { select: { externalId: true, blocks: true } },
  stemBlocks: true,
  options: true,
  assets: true,
  isSample: true,
  version: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.QuestionSelect;

/**
 * Locked-metadata projection: what a `list` caller sees for a non-sample
 * question they have no bank access to. Structurally excludes the stem,
 * options, assets AND the answer key -- there is no stem/answer content in
 * this row for a bug to leak, by construction. See `list()` for why this
 * shape exists instead of a full row with fields deleted afterwards.
 */
const LOCKED_QUESTION_SELECT = {
  id: true,
  externalId: true,
  examDegree: true,
  examMajor: true,
  examYear: true,
  subjectCode: true,
  topicCodes: true,
  examCode: true,
  questionNumber: true,
  sectionTitle: true,
  qualityTier: true,
  isSample: true,
  version: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.QuestionSelect;

/** Full read shape for a sample question, or a non-sample question the
 * caller has active subject bank access to: body + answer key. */
const ANSWERED_QUESTION_SELECT = {
  ...PUBLIC_QUESTION_SELECT,
  correctOption: true,
  acceptedOptions: true,
  keyState: true,
  solutionBlocks: true,
  solutionHint: true,
  solutionShortcut: true,
  // Read only to project `labels` and `keySource` from it (answeredView); the
  // record itself (archive paths, pages) never leaves the server.
  source: true,
} satisfies Prisma.QuestionSelect;

export type LockedQuestion = Prisma.QuestionGetPayload<{ select: typeof LOCKED_QUESTION_SELECT }>;
type AnsweredRow = Prisma.QuestionGetPayload<{ select: typeof ANSWERED_QUESTION_SELECT }>;
export type AnsweredQuestion = Omit<AnsweredRow, "source" | "solutionBlocks" | "solutionHint" | "solutionShortcut"> & {
  solutionBlocks?: Prisma.JsonValue;
  solutionHint?: string | null;
  solutionShortcut?: string | null;
  /** True when the question has a solution that is withheld in free-trial mode. */
  solutionLocked?: boolean;
  /** The tagger's own chapter and one-line description of the question. */
  labels: { chapter?: string; topic?: string } | null;
  /** Whose answer the key is: the exam board's, or ours where no official key exists. */
  keySource: "official" | "authored" | null;
};

function collectMediaKeys(...values: unknown[]): Set<string> {
  const keys = new Set<string>();
  const walk = (value: unknown) => {
    if (!value) return;
    if (Array.isArray(value)) {
      for (const item of value) walk(item);
      return;
    }
    if (typeof value === "object") {
      const obj = value as Record<string, unknown>;
      if (typeof obj.media_key === "string") keys.add(obj.media_key);
      if (Array.isArray(obj.blocks)) walk(obj.blocks);
    }
  };
  for (const value of values) walk(value);
  return keys;
}

/** An answered row as a student sees it: the source record reduced to the two things shown. */
function answeredView({ source, ...row }: AnsweredRow): AnsweredQuestion {
  const record = (source ?? {}) as { labels?: { chapter?: string; topic?: string }; key_source?: string };
  const keySource = record.key_source === "official" || record.key_source === "authored" ? record.key_source : null;
  return { ...row, labels: record.labels ?? null, keySource };
}

/**
 * Trial-only view of an unlocked non-sample question: stem, options, non-solution
 * assets, and answer key are shown, while worked solutions (`solutionBlocks`,
 * `solutionHint`, `solutionShortcut`) stay gated behind a paid bank purchase.
 */
function trialView({ source, solutionBlocks, solutionHint, solutionShortcut, ...row }: AnsweredRow): AnsweredQuestion {
  const record = (source ?? {}) as { labels?: { chapter?: string; topic?: string }; key_source?: string };
  const keySource = record.key_source === "official" || record.key_source === "authored" ? record.key_source : null;
  const solutionLocked =
    (Array.isArray(solutionBlocks) && solutionBlocks.length > 0) ||
    Boolean(solutionHint) ||
    Boolean(solutionShortcut);
  const visibleKeys = collectMediaKeys(row.stemBlocks, row.options, row.passage?.blocks);
  const assets = Array.isArray(row.assets)
    ? row.assets.filter((entry) => {
        const key = entry && typeof entry === "object" && !Array.isArray(entry) ? (entry as { media_key?: unknown }).media_key : null;
        return typeof key === "string" && visibleKeys.has(key);
      })
    : row.assets;
  return {
    ...row,
    assets: assets as Prisma.JsonValue,
    solutionLocked,
    labels: record.labels ?? null,
    keySource,
  };
}

/** Maximum header bytes read from object storage to sniff image dimensions. */
const HEADER_SNIFF_BYTES = 65536;
const MAX_DIMENSION_CACHE_ENTRIES = 5000;

interface QuestionAssetEntry {
  media_key?: string;
  checksum?: string;
  mime_type?: string;
  width?: number;
  height?: number;
  [key: string]: unknown;
}

function readStreamBytes(stream: NodeJS.ReadableStream, maxBytes: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let total = 0;
    let settled = false;
    const finish = (err?: unknown) => {
      if (settled) return;
      settled = true;
      if (err) reject(err);
      else resolve(Buffer.concat(chunks, total));
    };
    stream.on("data", (chunk: Buffer | string) => {
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      const remaining = maxBytes - total;
      if (remaining <= 0) return;
      const slice = buf.length > remaining ? buf.subarray(0, remaining) : buf;
      chunks.push(slice);
      total += slice.length;
      if (total >= maxBytes) {
        if ("destroy" in stream && typeof stream.destroy === "function") stream.destroy();
        finish();
      }
    });
    stream.on("end", () => finish());
    stream.on("close", () => finish());
    stream.on("error", (err) => finish(err));
  });
}

@Injectable()
export class QuestionBankService {
  /** Content-addressed SHA-256 checksum -> intrinsic pixel dimensions (immutable per hash). */
  private readonly imageDimensionCache = new Map<string, ImageDimensions | null>();

  constructor(
    private readonly prisma: PrismaService,
    private readonly ingestion: IngestionService,
    private readonly access: AccessService,
    private readonly audit: AuditService,
    private readonly practice: PracticeService,
    @Optional() private readonly storage?: ObjectStorageService,
  ) {}

  /**
   * Attaches intrinsic image width/height to question assets that were imported
   * without dimensions so SSR <img> tags reserve layout space (zero CLS) without
   * altering stored exam questions.
   */
  private async enrichAssetDimensions<T extends { assets: Prisma.JsonValue }>(questions: T[]): Promise<T[]> {
    if (!this.storage || questions.length === 0) return questions;
    const missing = new Set<string>();
    for (const q of questions) {
      if (!Array.isArray(q.assets)) continue;
      for (const raw of q.assets) {
        if (!raw || typeof raw !== "object" || Array.isArray(raw)) continue;
        const asset = raw as QuestionAssetEntry;
        if (typeof asset.checksum !== "string" || !asset.checksum.startsWith("sha256:")) continue;
        if (typeof asset.width === "number" && typeof asset.height === "number") continue;
        if (typeof asset.mime_type === "string" && !asset.mime_type.startsWith("image/")) continue;
        if (!this.imageDimensionCache.has(asset.checksum)) missing.add(asset.checksum);
      }
    }

    if (missing.size > 0) {
      const artifacts = await this.prisma.sourceArtifact
        .findMany({
          where: { checksum: { in: [...missing] } },
          select: { checksum: true, storageKey: true, size: true, mimeType: true },
        })
        .catch(() => []);
      await Promise.all(
        artifacts.map(async (artifact) => {
          if (!artifact.mimeType.startsWith("image/") || artifact.size <= 0) {
            this.rememberDimensions(artifact.checksum, null);
            return;
          }
          try {
            const bytesToRead = Math.min(
              artifact.size,
              artifact.mimeType === "image/jpeg" ? HEADER_SNIFF_BYTES : 4096,
            );
            const stream = await this.storage!.getRangeStream(artifact.storageKey, 0, bytesToRead);
            const header = await readStreamBytes(stream, bytesToRead);
            this.rememberDimensions(artifact.checksum, parseImageDimensions(header));
          } catch {
            // Transient storage error: leave uncached so a later read can fill it.
          }
        }),
      );
    }

    return questions.map((q) => {
      if (!Array.isArray(q.assets) || q.assets.length === 0) return q;
      let changed = false;
      const nextAssets = q.assets.map((raw) => {
        if (!raw || typeof raw !== "object" || Array.isArray(raw)) return raw;
        const asset = raw as QuestionAssetEntry;
        if (typeof asset.width === "number" && typeof asset.height === "number") return raw;
        const dim = typeof asset.checksum === "string" ? this.imageDimensionCache.get(asset.checksum) : null;
        if (!dim) return raw;
        changed = true;
        return { ...asset, width: dim.width, height: dim.height };
      });
      return changed ? { ...q, assets: nextAssets as Prisma.JsonValue } : q;
    });
  }

  private rememberDimensions(checksum: string, dims: ImageDimensions | null) {
    if (this.imageDimensionCache.size >= MAX_DIMENSION_CACHE_ENTRIES) {
      const oldest = this.imageDimensionCache.keys().next().value;
      if (oldest) this.imageDimensionCache.delete(oldest);
    }
    this.imageDimensionCache.set(checksum, dims);
  }

  /**
   * Public/student-facing list path. A sample question (admin-flagged) is
   * always returned in full, answer key included. A non-sample question is
   * returned in full (still without the answer key) only when `requester`
   * has active bank access to its subject; otherwise it is returned as
   * LOCKED_QUESTION_SELECT metadata only -- listed (not omitted), so the UI
   * can show real "N more locked questions for this subject" counts/rows,
   * but with no stem/options/answer content to leak. See the class-level
   * report for why "listed-but-locked" was chosen over omitting the row.
   */
  async list(filters: QuestionFilters, requester?: SessionUser) {
    const page = filters.page && filters.page > 0 ? filters.page : 1;
    const pageSize = filters.pageSize && filters.pageSize > 0 && filters.pageSize <= 100 ? filters.pageSize : 20;

    // A retired question is out of the bank. It stays readable to admin for
    // history and for past attempt reports, but no public or student path may
    // surface it again.
    // Unchecked (DRAFT) questions wait in the admin review queue and never
    // reach a student, listed or locked.
    const where: Prisma.QuestionWhereInput = { ...STUDENT_VISIBLE };
    if (filters.subjectCode) where.subjectCode = filters.subjectCode;
    if (filters.topicCode) where.topicCodes = { has: filters.topicCode };
    else if (filters.topicCodes?.length) where.topicCodes = { hasSome: filters.topicCodes };
    if (filters.examDegree === "master" || filters.examDegree === "phd") {
      where.examDegree = filters.examDegree.toUpperCase() as Degree;
    }
    if (filters.examMajor) where.examMajor = filters.examMajor;
    if (filters.examYear) where.examYear = filters.examYear;
    if (filters.solved) where.qualityTier = QuestionQuality.GOLD;
    if (filters.sample) where.isSample = true;
    // Structured filters are indexed and exact; `q` is a simple substring
    // match over scalar fields only. True full-text search into the JSON
    // stem/solution block content (doc's "PostgreSQL FTS") is not built yet
    // -- see AGENTS.md Phase 3 simplifications.
    if (filters.q) {
      where.OR = [
        { subjectCode: { contains: filters.q, mode: "insensitive" } },
        { examMajor: { contains: filters.q, mode: "insensitive" } },
        { topicCodes: { has: filters.q } },
      ];
    }

    const andFilters: Prisma.QuestionWhereInput[] = [];
    const originFilter = questionOriginWhere(filters.origin);
    if (originFilter) andFilters.push(originFilter);

    // A smart collection is the requester's own; without one there is nothing in it.
    if (filters.collection) {
      if (!requester) return { items: [], total: 0, page, pageSize };
      andFilters.push(await this.practice.collectionFilter(requester.id, filters.collection));
    }
    if (andFilters.length > 0) where.AND = andFilters;

    const [page_, total] = await this.prisma.$transaction([
      this.prisma.question.findMany({
        where,
        select: LOCKED_QUESTION_SELECT,
        skip: (page - 1) * pageSize,
        take: pageSize,
        // Newest konkur first, in booklet order -- how a candidate reads past exams.
        orderBy: [{ examYear: "desc" }, { examCode: "asc" }, { questionNumber: "asc" }, { id: "asc" }],
      }),
      this.prisma.question.count({ where }),
    ]);

    const subjectCodes = page_.map((question) => question.subjectCode);
    const [paidSubjects, trial] = requester
      ? await Promise.all([
          this.access.accessibleQuestionBankSubjects(requester.id, subjectCodes),
          this.access.bankTrial(requester.id),
        ])
      : [new Set<string>(), null];

    const inTrial = Boolean(trial?.active);
    const trialSubjects = inTrial
      ? [...new Set(page_.filter((q) => !q.isSample && !paidSubjects.has(q.subjectCode)).map((q) => q.subjectCode))]
      : [];
    const trialCapped =
      inTrial && trial && trialSubjects.length > 0
        ? await this.access.trialCappedQuestionIds(trialSubjects, trial)
        : null;

    const fullIds = new Set<string>();
    const trialIds = new Set<string>();
    for (const question of page_) {
      if (question.isSample || paidSubjects.has(question.subjectCode)) {
        fullIds.add(question.id);
      } else if (
        inTrial &&
        trial &&
        isTrialQuestion(question.id, trial.questionPercent) &&
        (trialCapped === null || trialCapped.has(question.id))
      ) {
        if (trial.showSolutions) fullIds.add(question.id);
        else trialIds.add(question.id);
      }
    }

    const unlockedIds = [...fullIds, ...trialIds];
    const answered = unlockedIds.length
      ? await this.enrichAssetDimensions(
          (await this.prisma.question.findMany({ where: { id: { in: unlockedIds } }, select: ANSWERED_QUESTION_SELECT })).map(
            (row) => (fullIds.has(row.id) ? answeredView(row) : trialView(row)),
          ),
        )
      : [];
    const answeredById = new Map(answered.map((question) => [question.id, question]));

    const items: (AnsweredQuestion | LockedQuestion)[] = page_.map(
      (question) => answeredById.get(question.id) ?? question,
    );

    return { items, total, page, pageSize };
  }

  /**
   * The free trial of the bank as the site shows it: for a visitor, how many days
   * and share signing up opens; for an account, its own window, the days left, and
   * which subjects already have active paid bank access (`paidSubjects`).
   */
  async bankTrial(requester: { id: string } | undefined) {
    const [policy, paidSubjects] = await Promise.all([
      this.access.getBankTrialPolicy(),
      requester ? this.access.allAccessibleQuestionBankSubjects(requester.id) : Promise.resolve(undefined),
    ]);
    if (!requester) {
      if (policy.days <= 0) return { enabled: false as const };
      return {
        enabled: true as const,
        signedIn: false as const,
        days: policy.days,
        questionPercent: policy.questionPercent,
        maxQuestionsPerSubject: policy.maxQuestionsPerSubject,
        showSolutions: policy.showSolutions,
      };
    }
    if (policy.days <= 0) {
      return { enabled: false as const, signedIn: true as const, paidSubjects: paidSubjects ?? [] };
    }
    const window = await this.access.bankTrial(requester.id);
    if (!window) {
      return { enabled: false as const, signedIn: true as const, paidSubjects: paidSubjects ?? [] };
    }
    return {
      enabled: true as const,
      signedIn: true as const,
      days: window.days,
      active: window.active,
      daysLeft: window.daysLeft,
      startsAt: window.startsAt.toISOString(),
      endsAt: window.endsAt.toISOString(),
      questionPercent: window.questionPercent,
      maxQuestionsPerSubject: window.maxQuestionsPerSubject,
      showSolutions: window.showSolutions,
      paidSubjects: paidSubjects ?? [],
    };
  }

  /** Admin view of the bank free-trial policy together with per-subject counts. */
  async getTrialSettingsAdmin() {
    const [saved, policy] = await Promise.all([
      this.prisma.bankTrialSettings.findUnique({ where: { id: "default" } }),
      this.access.getBankTrialPolicy(),
    ]);
    const subjectRows = await this.prisma.$queryRaw<
      { code: string; total: number; samples: number; nonSample: number; trialByPercent: number }[]
    >`
      SELECT "subjectCode" AS code,
             count(*)::int AS total,
             count(*) FILTER (WHERE "isSample")::int AS samples,
             count(*) FILTER (WHERE NOT "isSample")::int AS "nonSample",
             count(*) FILTER (
               WHERE NOT "isSample"
                 AND ((get_byte(decode(md5("id"), 'hex'), 0) * 256 + get_byte(decode(md5("id"), 'hex'), 1)) % 100) < ${policy.questionPercent}
             )::int AS "trialByPercent"
      FROM "questions"
      WHERE "retiredAt" IS NULL AND "qualityTier" <> 'DRAFT'
      GROUP BY "subjectCode"
      ORDER BY "subjectCode" ASC`;

    return {
      days: policy.days,
      questionPercent: policy.questionPercent,
      maxQuestionsPerSubject: policy.maxQuestionsPerSubject,
      showSolutions: policy.showSolutions,
      launchAt: policy.launchAt.toISOString(),
      isCustom: Boolean(saved),
      updatedAt: saved?.updatedAt.toISOString() ?? null,
      subjects: subjectRows.map((row) => {
        const trialOpen =
          policy.days <= 0
            ? 0
            : policy.maxQuestionsPerSubject === null
              ? row.trialByPercent
              : Math.min(row.trialByPercent, policy.maxQuestionsPerSubject);
        return {
          subjectCode: row.code,
          total: row.total,
          samples: row.samples,
          nonSample: row.nonSample,
          trialOpen,
          freeTotal: row.samples + trialOpen,
        };
      }),
    };
  }

  /** Persists the admin-configured bank free-trial settings and logs an audit entry. */
  async updateTrialSettings(actorId: string, dto: UpdateBankTrialSettingsDto) {
    const current = await this.access.getBankTrialPolicy();
    const days = dto.days !== undefined ? dto.days : current.days;
    const questionPercent = dto.questionPercent !== undefined ? dto.questionPercent : current.questionPercent;
    const maxQuestionsPerSubject =
      dto.maxQuestionsPerSubject !== undefined ? dto.maxQuestionsPerSubject : current.maxQuestionsPerSubject;
    const showSolutions = dto.showSolutions !== undefined ? dto.showSolutions : current.showSolutions;
    const launchAt = dto.launchAt !== undefined ? new Date(dto.launchAt) : current.launchAt;
    if (Number.isNaN(launchAt.getTime())) {
      throw new BadRequestException("تاریخ شروع دورهٔ رایگان نامعتبر است.");
    }

    await this.prisma.bankTrialSettings.upsert({
      where: { id: "default" },
      create: {
        id: "default",
        days,
        questionPercent,
        maxQuestionsPerSubject,
        showSolutions,
        launchAt,
        updatedByUserId: actorId,
      },
      update: {
        days,
        questionPercent,
        maxQuestionsPerSubject,
        showSolutions,
        launchAt,
        updatedByUserId: actorId,
      },
    });

    await this.audit.log({
      actorUserId: actorId,
      action: "question_bank.trial_settings_updated",
      targetType: "BankTrialSettings",
      targetId: "default",
      metadata: {
        days,
        questionPercent,
        maxQuestionsPerSubject,
        showSolutions,
        launchAt: launchAt.toISOString(),
      },
    });

    return this.getTrialSettingsAdmin();
  }

  /**
   * Public/student-facing detail path. Unlike `list`, the stem/options are
   * always returned (this is the public, indexable, permalink page for one
   * question -- an intentionally different tradeoff from bulk list
   * browsing. Only a sample question, or one whose subject the `requester`
   * has active bank access to, returns a body at all: stem, options and the
   * answer key together. Everything else returns locked metadata only, the
   * same shape `list` uses -- the bank's question text is the paid asset, so
   * a permalink is not a way around the gate. Nothing is ever sent and then
   * hidden client-side.
   */
  /**
   * A subject's public samples, answer and solution included: the
   * shop-window a subject page shows. Only questions an admin (or an import
   * package) flagged as samples, newest exam first.
   */
  /**
   * How many student-visible questions each subject has, and -- for one
   * subject -- each topic of the syllabus tree: the counts beside the bank's
   * filters. Counts only; nothing of a question's content.
   */
  async counts(subjectCode?: string, examDegree?: "master" | "phd", origin?: QuestionOrigin) {
    const weekAgo = new Date(Date.now() - 7 * 86400000);
    const degree = examDegree === "master" || examDegree === "phd" ? (examDegree.toUpperCase() as Degree) : null;
    const degreeWhere = degree ? { examDegree: degree } : {};
    const originWhere = questionOriginWhere(origin);
    const filterWhere: Prisma.QuestionWhereInput = {
      ...STUDENT_VISIBLE,
      ...degreeWhere,
      ...(originWhere ? { AND: [originWhere] } : {}),
    };
    const degreeSql = degree ? Prisma.sql`AND "examDegree" = ${degree}::"Degree"` : Prisma.empty;
    const qDegreeSql = degree ? Prisma.sql`AND q."examDegree" = ${degree}::"Degree"` : Prisma.empty;
    const originSql = originSqlClause(origin);
    const qOriginSql = originSqlClause(origin, "q");
    const [subjects, topics, addedThisWeek, samples] = await Promise.all([
      this.prisma.$queryRaw<{ code: string; n: number; solved: number }[]>`
        SELECT "subjectCode" AS code, count(*)::int AS n,
               count(*) FILTER (WHERE jsonb_typeof("solutionBlocks") = 'array' AND jsonb_array_length("solutionBlocks") > 0)::int AS solved
        FROM "questions"
        WHERE "retiredAt" IS NULL AND "qualityTier" <> 'DRAFT' ${degreeSql} ${originSql}
        GROUP BY "subjectCode"`,
      subjectCode
        ? this.prisma.$queryRaw<{ code: string; n: number }[]>`
            SELECT t.code AS code, count(*)::int AS n FROM "questions" q, unnest(q."topicCodes") AS t(code)
            WHERE q."subjectCode" = ${subjectCode} AND q."retiredAt" IS NULL AND q."qualityTier" <> 'DRAFT' ${qDegreeSql} ${qOriginSql}
            GROUP BY t.code`
        : Promise.resolve([] as { code: string; n: number }[]),
      this.prisma.question.count({ where: { ...filterWhere, createdAt: { gte: weekAgo } } }),
      this.prisma.question.count({ where: { ...filterWhere, isSample: true } }),
    ]);
    return {
      /** Questions that joined the bank in the last seven days, and the free samples. */
      addedThisWeek,
      samples,
      subjects: Object.fromEntries(subjects.map((row) => [row.code, row.n])),
      /** Per subject, how many questions carry a worked solution. */
      solved: Object.fromEntries(subjects.map((row) => [row.code, row.solved])),
      topics: Object.fromEntries(topics.map((row) => [row.code, row.n])),
    };
  }

  /**
   * A subject's bank by syllabus topic: how many questions, how many carry a
   * worked solution, and how many came in each exam year (all tracks
   * together). Counts only -- no question content -- so it is public.
   * University-sourced questions count toward topic totals and worked-solution
   * totals, but are kept out of per-year Konkur frequency counts (`byYear`).
   */
  async chapterStats(subjectCode: string) {
    const qIsUniSql = universitySqlCondition("q");
    const notUniSql = originSqlClause("konkur");
    const rows = await this.prisma.$queryRaw<{ code: string; year: number; isUniversity: boolean; n: number; solved: number }[]>`
      SELECT t.code AS code, q."examYear" AS year,
             ${qIsUniSql} AS "isUniversity",
             count(*)::int AS n,
             count(*) FILTER (WHERE jsonb_typeof(q."solutionBlocks") = 'array' AND jsonb_array_length(q."solutionBlocks") > 0)::int AS solved
      FROM "questions" q, unnest(q."topicCodes") AS t(code)
      WHERE q."subjectCode" = ${subjectCode} AND q."retiredAt" IS NULL AND q."qualityTier" <> 'DRAFT'
      GROUP BY t.code, q."examYear", "isUniversity"`;
    const topics: Record<string, { n: number; solved: number; byYear: Record<number, number> }> = {};
    const years = new Set<number>();
    for (const row of rows) {
      const topic = (topics[row.code] ??= { n: 0, solved: 0, byYear: {} });
      topic.n += row.n;
      topic.solved += row.solved;
      if (!row.isUniversity) {
        topic.byYear[row.year] = (topic.byYear[row.year] ?? 0) + row.n;
        years.add(row.year);
      }
    }
    // The latest konkur in the bank (any subject), so "recent" means the same years on every page.
    const [{ latest }] = await this.prisma.$queryRaw<{ latest: number | null }[]>`
      SELECT max("examYear")::int AS latest FROM "questions" WHERE "retiredAt" IS NULL AND "qualityTier" <> 'DRAFT' ${notUniSql}`;
    return { years: [...years].sort((a, b) => a - b), latestYear: latest ?? null, topics };
  }

  /**
   * «۱۰ تست امروز»: the day's practice for one student, the same all day
   * (Tehran time) so a reload does not reshuffle it. First the questions
   * whose last answer was wrong before today (oldest first: they are due),
   * then unseen questions with a worked solution, from the subjects the
   * student practises (all readable ones before they practise any). Only
   * questions the student may read are served, whole. Also how many
   * questions they answered today and their streak of practice days.
   */
  async today(userId: string) {
    const tehranDay = (date: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran" }).format(date);
    const day = tehranDay(new Date());
    const dayStart = new Date(`${day}T00:00:00+03:30`);

    const subjects = (await this.prisma.question.findMany({ where: STUDENT_VISIBLE, distinct: ["subjectCode"], select: { subjectCode: true } })).map(
      (row) => row.subjectCode,
    );
    const [paidSet, trial] = await Promise.all([
      this.access.accessibleQuestionBankSubjects(userId, subjects),
      this.access.bankTrial(userId),
    ]);
    const inTrial = Boolean(trial?.active);
    const open = [...paidSet];
    const trialOnlySubjects = inTrial ? subjects.filter((code) => !paidSet.has(code)) : [];
    const trialCapped =
      inTrial && trial && trialOnlySubjects.length > 0
        ? await this.access.trialCappedQuestionIds(trialOnlySubjects, trial)
        : null;
    const trialCappedArr = trialCapped ? [...trialCapped] : null;
    const trialPct = inTrial && trial ? trial.questionPercent : 0;
    const readable: Prisma.QuestionWhereInput = inTrial
      ? { ...STUDENT_VISIBLE }
      : { ...STUDENT_VISIBLE, OR: [{ isSample: true }, { subjectCode: { in: open } }] };

    const answers = await this.prisma.practiceAnswer.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" },
      select: { questionId: true, outcome: true, createdAt: true, question: { select: { subjectCode: true } } },
    });
    const last = new Map<string, { outcome: string; at: Date }>();
    const practised = new Set<string>();
    const days = new Set<string>();
    const today = new Set<string>();
    for (const answer of answers) {
      days.add(tehranDay(answer.createdAt));
      practised.add(answer.question.subjectCode);
      if (answer.createdAt >= dayStart) today.add(answer.questionId);
      if (answer.outcome !== "VOID") last.set(answer.questionId, { outcome: answer.outcome, at: answer.createdAt });
    }

    // A streak counts back from today, or from yesterday while today is still open.
    let streak = 0;
    const cursor = new Date(dayStart.getTime() + 12 * 3600 * 1000);
    if (!days.has(day)) cursor.setTime(cursor.getTime() - 86400000);
    while (days.has(tehranDay(cursor))) {
      streak += 1;
      cursor.setTime(cursor.getTime() - 86400000);
    }

    const GOAL = 10;
    const due = [...last.entries()]
      .filter(([id, entry]) => entry.outcome === "WRONG" && entry.at < dayStart && !today.has(id))
      .sort((a, b) => a[1].at.getTime() - b[1].at.getTime())
      .map(([id]) => id);
    const review = due.length
      ? (await this.prisma.question.findMany({ where: { ...readable, id: { in: due } }, select: { id: true, isSample: true, subjectCode: true } }))
          .filter(
            (row) =>
              row.isSample ||
              paidSet.has(row.subjectCode) ||
              (inTrial &&
                trial &&
                isTrialQuestion(row.id, trial.questionPercent) &&
                (trialCapped === null || trialCapped.has(row.id))),
          )
          .map((row) => row.id)
          .sort((a, b) => due.indexOf(a) - due.indexOf(b))
          .slice(0, 4)
      : [];

    // Fresh questions in an order fixed for the day: hashed with the student and the date.
    // Include paid subject banks immediately, even before the student answers their first question in that subject.
    const preferredSubjects = new Set([...practised, ...open]);
    const subjectsToDraw = preferredSubjects.size ? [...preferredSubjects] : null;
    const fresh = await this.prisma.$queryRaw<{ id: string }[]>`
      SELECT q."id" FROM "questions" q
      WHERE q."retiredAt" IS NULL AND q."qualityTier" = 'GOLD'
        AND (
          q."isSample"
          OR q."subjectCode" = ANY(${open}::text[])
          OR (
            ${inTrial}
            AND ((get_byte(decode(md5(q."id"), 'hex'), 0) * 256 + get_byte(decode(md5(q."id"), 'hex'), 1)) % 100) < ${trialPct}
            AND (${trialCappedArr}::text[] IS NULL OR q."id" = ANY(${trialCappedArr}::text[]))
          )
        )
        AND (${subjectsToDraw}::text[] IS NULL OR q."subjectCode" = ANY(${subjectsToDraw}::text[]))
        AND NOT EXISTS (SELECT 1 FROM "practice_answers" a WHERE a."questionId" = q."id" AND a."userId" = ${userId})
      ORDER BY md5(q."id" || ${userId} || ${day})
      LIMIT ${GOAL}`;
    const ids = [...review, ...fresh.map((row) => row.id)].slice(0, GOAL);
    const rows = ids.length
      ? await this.enrichAssetDimensions(
          (await this.prisma.question.findMany({ where: { id: { in: ids } }, select: ANSWERED_QUESTION_SELECT })).map((row) =>
            row.isSample || paidSet.has(row.subjectCode) || Boolean(trial?.showSolutions) ? answeredView(row) : trialView(row),
          ),
        )
      : [];
    const items = ids.map((id) => rows.find((row) => row.id === id)).filter((row): row is AnsweredQuestion => Boolean(row));

    return { day, goal: GOAL, answeredToday: today.size, streak, review: review.length, items };
  }

  async samples(subjectCode?: string, limit = 6, origin?: QuestionOrigin): Promise<AnsweredQuestion[]> {
    const originWhere = questionOriginWhere(origin);
    const maxLimit = origin === "university" && !subjectCode ? 24 : 12;
    const rows = await this.prisma.question.findMany({
      where: {
        ...STUDENT_VISIBLE,
        isSample: true,
        ...(subjectCode ? { subjectCode } : {}),
        ...(originWhere ? { AND: [originWhere] } : {}),
      },
      select: ANSWERED_QUESTION_SELECT,
      orderBy:
        origin === "university" && !subjectCode
          ? [{ questionNumber: "asc" }, { subjectCode: "asc" }, { id: "asc" }]
          : [{ examYear: "desc" }, { examCode: "asc" }, { questionNumber: "asc" }],
      take: Math.min(Math.max(limit, 1), maxLimit),
    });
    return this.enrichAssetDimensions(rows.map(answeredView));
  }

  async getById(id: string, requester?: SessionUser): Promise<LockedQuestion | AnsweredQuestion> {
    // Matches `list`: a retired question is gone from the bank, and a stale
    // permalink must not be the one way back to it.
    const locked = await this.prisma.question.findFirst({
      where: { id, ...STUDENT_VISIBLE },
      select: LOCKED_QUESTION_SELECT,
    });
    if (!locked) throw new NotFoundException("question not found");

    let accessTier: "paid" | "trial" | "none" = "none";
    let showSolutions = true;
    if (locked.isSample) {
      accessTier = "paid";
    } else if (requester) {
      if (await this.access.hasActiveQuestionBankAccess(requester.id, locked.subjectCode)) {
        accessTier = "paid";
      } else {
        const trial = await this.access.bankTrial(requester.id);
        if (trial?.active && (await this.access.isQuestionInTrial(locked.subjectCode, locked.id, trial))) {
          accessTier = "trial";
          showSolutions = trial.showSolutions;
        }
      }
    }

    if (accessTier === "none") return locked;

    const question = await this.prisma.question.findUnique({ where: { id }, select: ANSWERED_QUESTION_SELECT });
    if (!question) throw new NotFoundException("question not found");
    const view = accessTier === "paid" || showSolutions ? answeredView(question) : trialView(question);
    const [enriched] = await this.enrichAssetDimensions([view]);
    return enriched;
  }

  /**
   * Full row, including `correctOption` and `solutionBlocks`. Authorized
   * callers only (today: admin authoring/versioning and the assessment
   * report path, which reads questions directly via Prisma rather than
   * through this service). Never wire this to `QuestionsPublicController`.
   */
  async getByIdWithAnswerKey(id: string) {
    const question = await this.prisma.question.findUnique({ where: { id } });
    if (!question) throw new NotFoundException("question not found");
    return question;
  }

  async listVersions(id: string) {
    return this.ingestion.listVersions("QUESTION", id);
  }

  /**
   * Admin listing. Unlike the public path this shows retired questions too --
   * an operator needs to see what was taken out of the bank and why, and needs
   * a way back to a question they retired by mistake.
   */
  async listForAdmin(filters: QuestionFilters & { includeRetired?: boolean; examCode?: string }) {
    const page = filters.page && filters.page > 0 ? filters.page : 1;
    // One exam year (up to ~150 questions) fits a single review page.
    const pageSize = filters.pageSize && filters.pageSize > 0 && filters.pageSize <= 200 ? filters.pageSize : 20;

    const where: Prisma.QuestionWhereInput = {};
    if (!filters.includeRetired) where.retiredAt = null;
    if (filters.qualityTier) where.qualityTier = filters.qualityTier;
    if (filters.examCode) where.examCode = filters.examCode;
    if (filters.subjectCode) where.subjectCode = filters.subjectCode;
    if (filters.topicCode) where.topicCodes = { has: filters.topicCode };
    if (filters.examDegree === "master" || filters.examDegree === "phd") {
      where.examDegree = filters.examDegree.toUpperCase() as Degree;
    }
    if (filters.examMajor) where.examMajor = filters.examMajor;
    if (filters.examYear) where.examYear = filters.examYear;
    if (filters.q) {
      where.OR = [
        { externalId: { contains: filters.q, mode: "insensitive" } },
        { subjectCode: { contains: filters.q, mode: "insensitive" } },
        { examMajor: { contains: filters.q, mode: "insensitive" } },
        { topicCodes: { has: filters.q } },
      ];
    }

    const [items, total] = await this.prisma.$transaction([
      this.prisma.question.findMany({
        where,
        select: { ...ANSWERED_QUESTION_SELECT, textVerified: true, keyVerified: true, source: true, retiredAt: true, retiredReason: true },
        skip: (page - 1) * pageSize,
        take: pageSize,
        // The review queue reads like the booklet: newest exam first, then
        // in printed order. Hand-authored questions (no slot) come after.
        orderBy: filters.qualityTier || filters.examCode
          ? [{ examYear: "desc" }, { bookletNumber: "asc" }, { questionNumber: "asc" }]
          : { createdAt: "desc" },
      }),
      this.prisma.question.count({ where }),
    ]);

    return { items, total, page, pageSize };
  }

  /**
   * Retires a question rather than deleting it. ExamItem and Answer reference
   * Question without a cascade, so a delete of anything ever sat is refused by
   * the database — and even where it would succeed it would destroy what a
   * past attempt's report renders from. Retiring also clears the sample flag,
   * because a retired question must not keep acting as a subject's public
   * shop-window.
   */
  async retire(actorId: string, id: string, reason: string) {
    const question = await this.prisma.question.findUnique({
      where: { id },
      select: { id: true, externalId: true, retiredAt: true },
    });
    if (!question) throw new NotFoundException("question not found");
    if (question.retiredAt) throw new BadRequestException("question is already retired");

    const [updated, examUses] = await this.prisma.$transaction([
      this.prisma.question.update({
        where: { id },
        data: { retiredAt: new Date(), retiredReason: reason, isSample: false },
        select: { id: true, externalId: true, retiredAt: true, retiredReason: true },
      }),
      this.prisma.examItem.count({ where: { questionId: id } }),
    ]);

    await this.audit.log({ actorUserId: actorId, action: "question.retired", targetType: "Question", targetId: id, metadata: { reason, examUses } });
    return { ...updated, examUses };
  }

  /** Returns a retired question to the bank. It comes back gated: the sample
   * flag is not restored, since flagging is a separate deliberate decision. */
  async restore(actorId: string, id: string) {
    const question = await this.prisma.question.findUnique({ where: { id }, select: { id: true, retiredAt: true } });
    if (!question) throw new NotFoundException("question not found");
    if (!question.retiredAt) throw new BadRequestException("question is not retired");

    const updated = await this.prisma.question.update({
      where: { id },
      data: { retiredAt: null, retiredReason: null },
      select: { id: true, externalId: true, retiredAt: true },
    });

    await this.audit.log({ actorUserId: actorId, action: "question.restored", targetType: "Question", targetId: id });
    return updated;
  }

  /**
   * Sets the public-sample flag. This is the first way to set it outside a
   * direct database write: a sample is fully public including its answer key,
   * so it is an editorial decision and is audited as one.
   */
  async setSample(actorId: string, id: string, isSample: boolean) {
    const question = await this.prisma.question.findUnique({
      where: { id },
      select: { id: true, retiredAt: true, qualityTier: true },
    });
    if (!question) throw new NotFoundException("question not found");
    if (question.retiredAt && isSample) {
      throw new BadRequestException("a retired question cannot be made a public sample");
    }
    if (question.qualityTier === QuestionQuality.DRAFT && isSample) {
      throw new BadRequestException("سؤالی که متن یا کلیدش هنوز بازبینی نشده نمونهٔ عمومی نمی‌شود.");
    }

    const updated = await this.prisma.question.update({
      where: { id },
      data: { isSample },
      select: { id: true, externalId: true, isSample: true },
    });

    await this.audit.log({
      actorUserId: actorId,
      action: isSample ? "question.sample_set" : "question.sample_cleared",
      targetType: "Question",
      targetId: id,
    });
    return updated;
  }

  /**
   * The review queue's verdict: the text matches the original booklet, and/or
   * the key matches the final key. The quality tier follows from it, so a
   * question reaches students the moment both are confirmed. Un-confirming
   * takes it back out (and out of the public samples).
   */
  async review(actorId: string, id: string, verdict: { textVerified?: boolean; keyVerified?: boolean }) {
    const question = await this.prisma.question.findUnique({
      where: { id },
      select: { id: true, textVerified: true, keyVerified: true, solutionBlocks: true, qualityTier: true },
    });
    if (!question) throw new NotFoundException("question not found");
    const textVerified = verdict.textVerified ?? question.textVerified;
    const keyVerified = verdict.keyVerified ?? question.keyVerified;
    const qualityTier = qualityTierOf({ textVerified, keyVerified, solutionBlocks: question.solutionBlocks });
    const updated = await this.prisma.question.update({
      where: { id },
      data: { textVerified, keyVerified, qualityTier, ...(qualityTier === QuestionQuality.DRAFT ? { isSample: false } : {}) },
      select: { id: true, externalId: true, textVerified: true, keyVerified: true, qualityTier: true, isSample: true },
    });
    await this.audit.log({
      actorUserId: actorId,
      action: "question.reviewed",
      targetType: "Question",
      targetId: id,
      metadata: { before: question.qualityTier, after: qualityTier, textVerified, keyVerified },
    });
    return updated;
  }

  /** Per exam year: how many of its archive questions are in each tier. */
  async reviewSummary() {
    const rows = await this.prisma.question.groupBy({
      by: ["examCode", "examYear", "qualityTier"],
      where: { retiredAt: null, examCode: { not: null } },
      _count: { _all: true },
    });
    const byExam = new Map<string, { examCode: string; examYear: number; GOLD: number; SILVER: number; DRAFT: number; keysUnchecked: number }>();
    for (const row of rows) {
      const key = `${row.examCode}-${row.examYear}`;
      const entry = byExam.get(key) ?? { examCode: row.examCode!, examYear: row.examYear, GOLD: 0, SILVER: 0, DRAFT: 0, keysUnchecked: 0 };
      entry[row.qualityTier] = row._count._all;
      byExam.set(key, entry);
    }
    const unchecked = await this.prisma.question.groupBy({
      by: ["examCode", "examYear"],
      where: { retiredAt: null, examCode: { not: null }, keyVerified: false },
      _count: { _all: true },
    });
    for (const row of unchecked) {
      const entry = byExam.get(`${row.examCode}-${row.examYear}`);
      if (entry) entry.keysUnchecked = row._count._all;
    }
    return [...byExam.values()].sort((a, b) => b.examYear - a.examYear || a.examCode.localeCompare(b.examCode));
  }

  /**
   * The quick way through a year's keys: the reviewer has compared the year's
   * answer table on screen with the official final key and it matches, so
   * every question of that exam gets its key confirmed at once. Each tier is
   * recomputed from its own text check and solution.
   */
  async confirmExamKey(actorId: string, examCode: string, examYear: number) {
    const questions = await this.prisma.question.findMany({
      where: { examCode, examYear, retiredAt: null },
      select: { id: true, textVerified: true, solutionBlocks: true, keyVerified: true },
    });
    if (questions.length === 0) throw new NotFoundException("no questions for this exam");
    const changed = questions.filter((question) => !question.keyVerified);
    await this.prisma.$transaction(
      changed.map((question) =>
        this.prisma.question.update({
          where: { id: question.id },
          data: { keyVerified: true, qualityTier: qualityTierOf({ textVerified: question.textVerified, keyVerified: true, solutionBlocks: question.solutionBlocks }) },
        }),
      ),
    );
    await this.audit.log({
      actorUserId: actorId,
      action: "question.exam_key_confirmed",
      targetType: "Exam",
      targetId: `${examCode}-${examYear}`,
      metadata: { questions: questions.length, confirmed: changed.length },
    });
    return { questions: questions.length, confirmed: changed.length };
  }

  async createDirect(actorId: string, dto: CreateQuestionDto) {
    const payload = {
      schema_version: "question.v1",
      external_id: dto.external_id,
      exam: dto.exam,
      subject_code: dto.subject_code,
      topic_codes: dto.topic_codes,
      stem_blocks: dto.stem_blocks,
      options: dto.options,
      correct_option: dto.correct_option,
      solution_blocks: dto.solution_blocks,
      assets: [],
      provenance: {
        producer_type: "human",
        producer_name: actorId,
        source_artifact: "direct-authoring",
        generated_at: new Date().toISOString(),
      },
    };
    return this.ingestion.receiveDirectItem(payload, actorId);
  }
}
