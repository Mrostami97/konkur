"use client";

import Link from "next/link";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch } from "../../../../lib/api";
import { toEnglishDigits, toPersianDigits } from "../../../../lib/format";
import { PanelIcon } from "../../../../components/PanelIcons";
import {
  AdminPageHeader,
  Alert,
  Badge,
  Button,
  Card,
  DataState,
  Field,
  FieldRow,
  Input,
  Kpi,
  KpiGrid,
  TableWrap,
} from "../../../../components/ds";
import { BankTrialNote, type BankTrial } from "../../../questions/BankTrial";

interface SubjectOption {
  code: string;
  title: string;
}

interface SubjectTrialRow {
  subjectCode: string;
  total: number;
  samples: number;
  nonSample: number;
  trialOpen: number;
  freeTotal: number;
}

interface TrialSettingsResponse {
  days: number;
  questionPercent: number;
  maxQuestionsPerSubject: number | null;
  showSolutions: boolean;
  launchAt: string;
  isCustom: boolean;
  updatedAt: string | null;
  subjects: SubjectTrialRow[];
}

function toDatetimeLocalValue(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function formatTehranDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function parseIntField(raw: string): number | null {
  const cleaned = toEnglishDigits(raw).trim();
  if (!cleaned) return null;
  if (!/^\d+$/.test(cleaned)) return Number.NaN;
  return Number(cleaned);
}

export function BankTrialSettingsAdmin({ subjects }: { subjects: SubjectOption[] }) {
  const subjectTitles = useMemo(() => new Map(subjects.map((subject) => [subject.code, subject.title])), [subjects]);

  const [data, setData] = useState<TrialSettingsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [daysInput, setDaysInput] = useState("7");
  const [percentInput, setPercentInput] = useState("50");
  const [capInput, setCapInput] = useState("");
  const [showSolutions, setShowSolutions] = useState(false);
  const [launchLocal, setLaunchLocal] = useState("");

  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const hydrate = useCallback((settings: TrialSettingsResponse) => {
    setData(settings);
    setDaysInput(String(settings.days));
    setPercentInput(String(settings.questionPercent));
    setCapInput(settings.maxQuestionsPerSubject === null ? "" : String(settings.maxQuestionsPerSubject));
    setShowSolutions(settings.showSolutions);
    setLaunchLocal(toDatetimeLocalValue(settings.launchAt));
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiFetch<TrialSettingsResponse>("/admin/questions/trial-settings");
      hydrate(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خواندن تنظیمات دورهٔ رایگان ممکن نشد.");
    } finally {
      setLoading(false);
    }
  }, [hydrate]);

  useEffect(() => {
    void load();
  }, [load]);

  const parsedDays = parseIntField(daysInput);
  const parsedPercent = parseIntField(percentInput);
  const parsedCap = parseIntField(capInput);

  const validDays = parsedDays !== null && Number.isInteger(parsedDays) && parsedDays >= 0 && parsedDays <= 365;
  const validPercent = parsedPercent !== null && Number.isInteger(parsedPercent) && parsedPercent >= 0 && parsedPercent <= 100;
  const validCap = parsedCap === null || (Number.isInteger(parsedCap) && parsedCap >= 1 && parsedCap <= 10000);
  const parsedLaunchDate = launchLocal ? new Date(launchLocal) : null;
  const validLaunch = parsedLaunchDate !== null && !Number.isNaN(parsedLaunchDate.getTime());

  const draftDays = validDays ? parsedDays : data?.days ?? 0;
  const draftPercent = validPercent ? parsedPercent : data?.questionPercent ?? 0;
  const draftCap = validCap ? parsedCap : data?.maxQuestionsPerSubject ?? null;

  const isDirty = useMemo(() => {
    if (!data) return false;
    return (
      draftDays !== data.days ||
      draftPercent !== data.questionPercent ||
      draftCap !== data.maxQuestionsPerSubject ||
      showSolutions !== data.showSolutions ||
      launchLocal !== toDatetimeLocalValue(data.launchAt)
    );
  }, [data, draftDays, draftPercent, draftCap, showSolutions, launchLocal]);

  const previewTrial: BankTrial = useMemo(() => {
    if (draftDays <= 0) return { enabled: false };
    return {
      enabled: true,
      signedIn: false,
      days: draftDays,
      questionPercent: draftPercent,
      maxQuestionsPerSubject: draftCap,
      showSolutions,
    };
  }, [draftDays, draftPercent, draftCap, showSolutions]);

  const totals = useMemo(() => {
    const rows = data?.subjects ?? [];
    let allQuestions = 0;
    let freeQuestions = 0;
    for (const row of rows) {
      allQuestions += row.total;
      if (!isDirty) {
        freeQuestions += row.freeTotal;
      } else {
        const estByPercent = draftDays <= 0 ? 0 : Math.round((row.nonSample * draftPercent) / 100);
        const estTrial = draftCap === null ? estByPercent : Math.min(estByPercent, draftCap);
        freeQuestions += row.samples + estTrial;
      }
    }
    return { allQuestions, freeQuestions };
  }, [data, isDirty, draftDays, draftPercent, draftCap]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setSaveError(null);
    setNotice(null);

    if (!validDays) {
      setSaveError("مدت زمان دورهٔ رایگان باید عددی بین ۰ تا ۳۶۵ روز باشد.");
      return;
    }
    if (!validPercent) {
      setSaveError("درصد سؤالات رایگان باید عددی بین ۰ تا ۱۰۰ باشد.");
      return;
    }
    if (!validCap) {
      setSaveError("سقف تعداد سؤال در هر درس باید خالی یا عددی بین ۱ تا ۱۰۰۰۰ باشد.");
      return;
    }
    if (!validLaunch || !parsedLaunchDate) {
      setSaveError("تاریخ شروع مبنا نامعتبر است.");
      return;
    }

    setSaving(true);
    try {
      const updated = await apiFetch<TrialSettingsResponse>("/admin/questions/trial-settings", {
        method: "PATCH",
        body: {
          days: parsedDays,
          questionPercent: parsedPercent,
          maxQuestionsPerSubject: parsedCap,
          showSolutions,
          launchAt: parsedLaunchDate.toISOString(),
        },
      });
      hydrate(updated);
      setNotice("تنظیمات دورهٔ رایگان بانک سؤال ذخیره و بلافاصله برای کاربران اعمال شد.");
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "ذخیرهٔ تنظیمات ممکن نشد.");
    } finally {
      setSaving(false);
    }
  }

  function applyPreset(preset: { days: number; percent: number; cap: number | null; solutions: boolean }) {
    setDaysInput(String(preset.days));
    setPercentInput(String(preset.percent));
    setCapInput(preset.cap === null ? "" : String(preset.cap));
    setShowSolutions(preset.solutions);
    setNotice(null);
    setSaveError(null);
  }

  return (
    <>
      <AdminPageHeader
        title="تنظیمات دورهٔ رایگان بانک سؤال"
        description="مدت زمان، درصد یا تعداد سؤالات قابل نمایش رایگان در هر درس و وضعیت نمایش راه‌حل تشریحی را همین‌جا تنظیم کنید. تغییرات بلافاصله پس از ذخیره روی کل سایت اعمال می‌شود."
        action={
          <Link className="ds-btn ds-btn-ghost ds-btn-sm" href="/admin/questions">
            بازگشت به بانک سؤال
          </Link>
        }
      />

      <DataState loading={loading} error={error} onRetry={load} skeletonRows={5}>
        {data && (
          <div className="ds-stack-lg">
            <KpiGrid>
              <Kpi
                label="وضعیت دورهٔ رایگان"
                value={draftDays > 0 ? `${toPersianDigits(draftDays)} روز فعال` : "غیرفعال"}
                hint={data.updatedAt ? `آخرین ذخیره: ${formatTehranDateTime(data.updatedAt)}` : "مقادیر پیش‌فرض سامانه"}
                icon={<PanelIcon name="clock" />}
                tone={draftDays > 0 ? "success" : "warm"}
              />
              <Kpi
                label="سهم سؤالات رایگان"
                value={draftDays <= 0 ? "فقط نمونه" : `${toPersianDigits(draftPercent)}٪`}
                hint={
                  draftCap === null
                    ? "بدون سقف عددی (بر اساس درصد هر درس)"
                    : `حداکثر ${toPersianDigits(draftCap)} سؤال غیرنمونه در هر درس`
                }
                icon={<PanelIcon name="percent" />}
                tone="teal"
              />
              <Kpi
                label="راه‌حل تشریحی در رایگان"
                value={showSolutions ? "باز" : "نسخهٔ پولی"}
                hint={showSolutions ? "کلید + پاسخ تشریحی در دورهٔ رایگان باز است" : "فقط کلید باز است؛ پاسخ تشریحی قفل می‌ماند"}
                icon={<PanelIcon name="question" />}
                tone={showSolutions ? "info" : "warm"}
              />
              <Kpi
                label={isDirty ? "برآورد سؤالات رایگان" : "مجموع سؤالات رایگان"}
                value={`${toPersianDigits(totals.freeQuestions)} از ${toPersianDigits(totals.allQuestions)}`}
                hint="شامل سؤال‌های نمونهٔ عمومی + سهم دورهٔ رایگان"
                icon={<PanelIcon name="chart" />}
                tone="info"
              />
            </KpiGrid>

            <Card>
              <form className="ds-stack" onSubmit={onSubmit}>
                <div className="ds-row-between" style={{ flexWrap: "wrap", gap: "var(--sp-3)" }}>
                  <div>
                    <h2 className="ds-title" style={{ fontSize: "var(--text-lg)" }}>تنظیمات فعال</h2>
                    <p className="ds-hint" style={{ margin: 0 }}>
                      برای شروع سریع می‌توانید یکی از الگوهای آماده را انتخاب و سپس ذخیره کنید.
                    </p>
                  </div>
                  <div className="ds-row" style={{ flexWrap: "wrap" }}>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => applyPreset({ days: 7, percent: 50, cap: null, solutions: false })}
                    >
                      ۷ روز · ۵۰٪ · راه‌حل پولی
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => applyPreset({ days: 7, percent: 100, cap: 30, solutions: false })}
                    >
                      ۷ روز · ۳۰ سؤال هر درس
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => applyPreset({ days: 7, percent: 100, cap: null, solutions: true })}
                    >
                      ۷ روز · کل بانک با راه‌حل
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => applyPreset({ days: 0, percent: 50, cap: null, solutions: false })}
                    >
                      خاموش کردن (۰ روز)
                    </Button>
                  </div>
                </div>

                {notice && <Alert tone="success">{notice}</Alert>}
                {saveError && <Alert tone="danger">{saveError}</Alert>}

                <FieldRow>
                  <Field
                    label="مدت زمان دورهٔ رایگان (روز)"
                    hint="عدد ۰ دورهٔ رایگان را خاموش می‌کند. کاربران جدید از لحظهٔ ثبت‌نام تا این تعداد روز دسترسی رایگان دارند (۰ تا ۳۶۵)."
                    error={!validDays ? "عددی بین ۰ تا ۳۶۵ وارد کنید." : undefined}
                    required
                  >
                    {(props) => (
                      <Input
                        {...props}
                        inputMode="numeric"
                        dir="ltr"
                        value={daysInput}
                        onChange={(event) => {
                          setDaysInput(event.target.value);
                          setNotice(null);
                        }}
                      />
                    )}
                  </Field>

                  <Field
                    label="درصد سؤالات قابل نمایش رایگان (۰ تا ۱۰۰٪)"
                    hint="به‌صورت یکنواخت و پایدار این درصد از سؤالات غیرنمونهٔ هر درس باز می‌شود (مثلاً ۵۰ = نصف سؤالات)."
                    error={!validPercent ? "عددی بین ۰ تا ۱۰۰ وارد کنید." : undefined}
                    required
                  >
                    {(props) => (
                      <Input
                        {...props}
                        inputMode="numeric"
                        dir="ltr"
                        value={percentInput}
                        onChange={(event) => {
                          setPercentInput(event.target.value);
                          setNotice(null);
                        }}
                      />
                    )}
                  </Field>
                </FieldRow>

                <FieldRow>
                  <Field
                    label="سقف تعداد سؤال رایگان در هر درس (اختیاری)"
                    hint="خالی = بدون سقف عددی (فقط درصد اعمال شود). برای عدد ثابت در هر درس (مثلاً ۲۰ تست رایگان)، درصد را ۱۰۰ و این فیلد را ۲۰ بگذارید."
                    error={!validCap ? "خالی بگذارید یا عددی بین ۱ تا ۱۰۰۰۰ وارد کنید." : undefined}
                  >
                    {(props) => (
                      <Input
                        {...props}
                        inputMode="numeric"
                        dir="ltr"
                        placeholder="خالی = بدون سقف"
                        value={capInput}
                        onChange={(event) => {
                          setCapInput(event.target.value);
                          setNotice(null);
                        }}
                      />
                    )}
                  </Field>

                  <Field
                    label="تاریخ شروع مبنا (برای حساب‌های قدیمی‌تر)"
                    hint={
                      parsedLaunchDate && validLaunch
                        ? `زمان تهران: ${formatTehranDateTime(parsedLaunchDate.toISOString())} — حساب‌هایی که قبل از این تاریخ ثبت‌نام کرده‌اند از این لحظه شمارش می‌شوند.`
                        : "تاریخ و ساعت معتبر انتخاب کنید."
                    }
                    error={!validLaunch ? "تاریخ و ساعت معتبر وارد کنید." : undefined}
                  >
                    {(props) => (
                      <div className="ds-row">
                        <Input
                          {...props}
                          type="datetime-local"
                          dir="ltr"
                          value={launchLocal}
                          onChange={(event) => {
                            setLaunchLocal(event.target.value);
                            setNotice(null);
                          }}
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          onClick={() => {
                            setLaunchLocal(toDatetimeLocalValue(new Date().toISOString()));
                            setNotice(null);
                          }}
                        >
                          همین الان
                        </Button>
                      </div>
                    )}
                  </Field>
                </FieldRow>

                <label
                  className="ds-row"
                  style={{
                    padding: "var(--sp-3) var(--sp-4)",
                    borderRadius: "var(--radius-md)",
                    border: "1px solid var(--border)",
                    background: "var(--surface-muted, #f8fafc)",
                    cursor: "pointer",
                    alignItems: "flex-start",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={showSolutions}
                    onChange={(event) => {
                      setShowSolutions(event.target.checked);
                      setNotice(null);
                    }}
                    style={{ marginTop: "0.25rem" }}
                  />
                  <span>
                    <strong style={{ display: "block" }}>نمایش راه‌حل تشریحی، راهنما و راه سریع در دورهٔ رایگان</strong>
                    <span className="ds-hint">
                      اگر تیک نخورده باشد (حالت پیشنهادی)، در دورهٔ رایگان فقط متن سؤال، گزینه‌ها و کلید درست نمایش داده می‌شود و راه‌حل تشریحی مخصوص خریداران نسخهٔ پولی است.
                    </span>
                  </span>
                </label>

                <div className="ds-stack-sm">
                  <div className="ds-row-between">
                    <span className="ds-label">پیش‌نمایش نوار اطلاع‌رسانی برای بازدیدکنندگان</span>
                    {isDirty && <Badge tone="warning">تغییرات ذخیره نشده</Badge>}
                  </div>
                  {draftDays > 0 && draftPercent > 0 ? (
                    <BankTrialNote trial={previewTrial} />
                  ) : (
                    <Alert tone="info">
                      با تنظیمات فعلی، نوار دورهٔ رایگان در بانک سؤال نمایش داده نمی‌شود و فقط سؤال‌های «نمونهٔ عمومی» رایگان هستند.
                    </Alert>
                  )}
                </div>

                <div className="ds-row" style={{ justifyContent: "flex-end" }}>
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={!isDirty || saving}
                    onClick={() => {
                      hydrate(data);
                      setSaveError(null);
                      setNotice(null);
                    }}
                  >
                    بازگردانی
                  </Button>
                  <Button type="submit" variant="primary" loading={saving} disabled={!validDays || !validPercent || !validCap || !validLaunch}>
                    ذخیرهٔ تنظیمات
                  </Button>
                </div>
              </form>
            </Card>

            <Card>
              <div className="ds-stack">
                <div className="ds-row-between" style={{ flexWrap: "wrap", gap: "var(--sp-2)" }}>
                  <div>
                    <h2 className="ds-title" style={{ fontSize: "var(--text-lg)" }}>تأثیر روی سؤالات هر درس</h2>
                    <p className="ds-hint" style={{ margin: 0 }}>
                      تعداد دقیق سؤال‌های قابل مشاهده در هر درس برای کاربری که در دورهٔ رایگان است (بدون خرید نسخهٔ پولی).
                    </p>
                  </div>
                  {isDirty ? (
                    <Badge tone="warning">برآورد تقریبی (پس از ذخیره عدد دقیق محاسبه می‌شود)</Badge>
                  ) : (
                    <Badge tone="success">تعداد دقیق فعلی</Badge>
                  )}
                </div>

                <TableWrap>
                  <thead>
                    <tr>
                      <th>درس</th>
                      <th>کل سؤالات</th>
                      <th>نمونهٔ عمومی</th>
                      <th>غیرنمونه</th>
                      <th>باز در دورهٔ رایگان</th>
                      <th>مجموع رایگان</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.subjects.map((row) => {
                      const estByPercent = draftDays <= 0 ? 0 : Math.round((row.nonSample * draftPercent) / 100);
                      const shownTrialOpen = !isDirty
                        ? row.trialOpen
                        : draftCap === null
                          ? estByPercent
                          : Math.min(estByPercent, draftCap);
                      const shownFree = row.samples + shownTrialOpen;
                      return (
                        <tr key={row.subjectCode}>
                          <td>
                            <strong>{subjectTitles.get(row.subjectCode) ?? row.subjectCode}</strong>
                            <div className="ds-hint" dir="ltr" style={{ textAlign: "right" }}>
                              {row.subjectCode}
                            </div>
                          </td>
                          <td>{toPersianDigits(row.total)}</td>
                          <td>{toPersianDigits(row.samples)}</td>
                          <td>{toPersianDigits(row.nonSample)}</td>
                          <td>
                            <Badge tone={shownTrialOpen > 0 ? "info" : "neutral"}>
                              {toPersianDigits(shownTrialOpen)}
                            </Badge>
                          </td>
                          <td>
                            <strong>{toPersianDigits(shownFree)}</strong>{" "}
                            <span className="ds-hint">
                              ({row.total > 0 ? toPersianDigits(Math.round((shownFree / row.total) * 100)) : "۰"}٪)
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                    {data.subjects.length === 0 && (
                      <tr>
                        <td colSpan={6} style={{ textAlign: "center" }}>
                          هنوز سؤالی در بانک منتشر نشده است.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </TableWrap>
              </div>
            </Card>
          </div>
        )}
      </DataState>
    </>
  );
}
