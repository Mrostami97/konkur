import type { ReactNode } from "react";
import Link from "next/link";
import { REGISTRATION_1406_FAQS, REGISTRATION_NOTICE } from "../../lib/registration-notice";
import { EXAM_DATES, daysUntil } from "../../lib/exam-dates";
import { toPersianDigits } from "../../lib/format";
import { Glyph } from "../SubjectIcon";

export function RegistrationNotice({ calendar }: { calendar: boolean }) {
  const masterDays = calendar ? daysUntil(EXAM_DATES.master1406.iso) : 0;
  const phdDays = calendar ? daysUntil(EXAM_DATES.phd1406.iso) : 0;
  return (
    <aside className="rd-schedule" id="registration-update" aria-labelledby="registration-update-title">
      <strong id="registration-update-title"><Glyph name="calendar" /> {calendar ? "پاسخ سریع و روزشمار کنکور ارشد و دکتری ۱۴۰۶" : "زمان ثبت‌نام ارشد ۱۴۰۶ تغییر کرد"}</strong>
      <p>
        طبق <a href={REGISTRATION_NOTICE.source} target="_blank" rel="noopener noreferrer">اطلاعیهٔ ۱۵ آذر سازمان سنجش</a>،
        بازهٔ ثبت‌نام <b>{REGISTRATION_NOTICE.period}</b> است. دفترچهٔ راهنما هم‌زمان با شروع ثبت‌نام منتشر می‌شود.
      </p>
      {calendar && (
        <dl>
          <div>
            <dt>برگزاری آزمون ارشد (روزشمار)</dt>
            <dd>
              {EXAM_DATES.master1406.dateLabel}
              {masterDays > 0 ? ` · ${toPersianDigits(masterDays)} روز مانده` : " · روز آزمون"}
            </dd>
          </div>
          <div>
            <dt>برگزاری آزمون دکتری (روزشمار)</dt>
            <dd>
              {EXAM_DATES.phd1406.dateLabel}
              {phdDays > 0 ? ` · ${toPersianDigits(phdDays)} روز مانده` : " · روز آزمون"}
            </dd>
          </div>
        </dl>
      )}
      <small>
        تاریخ ثبت‌نام در تقویم اولیه تغییر کرده است. ملاک نهایی،{" "}
        <a href="https://www.sanjesh.org/" target="_blank" rel="noopener noreferrer">آخرین اطلاعیه‌های سنجش</a> است.
        {calendar && <> همچنین <a href={REGISTRATION_NOTICE.phdExtension}>مهلت ثبت‌نام دکتری تمدید شد</a>.</>}
      </small>
    </aside>
  );
}

// Answer readers who arrive via a question anchor without silently rewriting the reviewed text.
function ScheduleAnswer({ slug, text }: { slug: string; text: string }) {
  const { period } = REGISTRATION_NOTICE;
  if (slug === "questions-and-coefficients") {
    return <p>{text.includes("ضریب ۴") && "ضریب ۴ برای کل بستهٔ تخصصی است. "}برای تعداد سؤال‌های هر درس، دفترچهٔ سال ۱۴۰۶ را بررسی کن. طبق برنامهٔ جدید، دفترچه هم‌زمان با آغاز ثبت‌نام در بازهٔ {period} منتشر می‌شود.</p>;
  }
  if (text.includes("۳ تا ۹ آبان") && !text.includes("۲۲ آذر")) {
    return <p><a href={REGISTRATION_NOTICE.phdExtension}>مهلت اولیهٔ ثبت‌نام دکتری تمدید شد</a>. زمان برگزاری آزمون دکتری {EXAM_DATES.phd1406.dateLabel} است.</p>;
  }
  return (
    <p>
      طبق <a href={REGISTRATION_NOTICE.source}>اطلاعیهٔ جدید سنجش</a>، برای ثبت‌نام ارشد ۱۴۰۶ از {period}، یعنی هفت روز، فرصت داری.
      {text.includes("دکتری") && <> آزمون ارشد در {EXAM_DATES.master1406.dateLabel} و آزمون دکتری در {EXAM_DATES.phd1406.dateLabel} برگزار می‌شود.</>}
    </p>
  );
}

export function PreviousCalendar({ children, slug, text }: { children: ReactNode; slug?: string; text?: string }) {
  return (
    <div className="rd-previous">
      {slug && text && <ScheduleAnswer slug={slug} text={text} />}
      <div data-nosnippet="">
        <details>
          <summary>تقویم اولیه پیش از تغییر تاریخ ثبت‌نام</summary>
          <p>این بخش مربوط به برنامهٔ قبلی است. <a href="#registration-update">تاریخ‌های اصلاح‌شده را ببین.</a></p>
          {children}
        </details>
      </div>
    </div>
  );
}

export function RegistrationCalendarFaq() {
  return (
    <section className="rd-block editorial-faq" id="registration-1406-faq" aria-labelledby="registration-1406-faq-title">
      <div className="rd-block-head">
        <span className="eyebrow">تقویم اصلاح‌شدهٔ ۱۴۰۶</span>
        <h2 id="registration-1406-faq-title">پرسش‌های پرتکرار ثبت‌نام و روزشمار کنکور ارشد ۱۴۰۶</h2>
      </div>
      {REGISTRATION_1406_FAQS.map((item) => (
        <div key={item.question}>
          <h3>{item.question}</h3>
          <p>{item.answer}</p>
        </div>
      ))}
      <p style={{ marginTop: "0.75rem" }}>
        <Link href="/study-planner" className="text-link">ورود به برنامه‌ریز هوشمند و روزشمار ۱۶ اردیبهشت ۱۴۰۶ ←</Link>
      </p>
    </section>
  );
}
