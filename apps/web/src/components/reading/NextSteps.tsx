import Link from "next/link";
import { SYLLABUS } from "../../lib/syllabus";
import { Glyph, type GlyphName } from "../SubjectIcon";

/** Where a reader of an article or guide can go next, from the subject it is about. */
export function readingNextSteps(subject?: { slug: string; shortTitle: string }): NextStep[] {
  const hasBank = Boolean(subject && SYLLABUS[subject.slug]);
  return [
    subject
      ? { href: `/subjects/${subject.slug}`, icon: "book", title: `صفحهٔ درس ${subject.shortTitle}`, text: "سرفصل، جایگاه در کنکور ۱۴۰۶ و مسیر شروع", tone: "teal" }
      : { href: "/", icon: "compass", title: "مرجع کنکور ارشد کامپیوتر ۱۴۰۶", text: "اول رایگان امتحان کن: دروس ۱-۲-۴، کارنامه و ۱۳ ابزار", tone: "teal" },
    ...(hasBank && subject
      ? [{ href: `/questions/subjects/${subject.slug}`, icon: "target" as const, title: `بانک تست ${subject.shortTitle}`, text: "تست‌های فصل‌به‌فصل کنکور با پاسخ تشریحی", tone: "blue" as const }]
      : [{ href: "/articles/master-computer-references-1406", icon: "book" as const, title: "منابع کنکور ارشد کامپیوتر ۱۴۰۶", text: "فهرست کتاب مرجع، جزوه و منابع رایگان هر ۱۱ درس", tone: "blue" as const }]),
    { href: "/free-videos", icon: "play", title: "ویدیوی رایگان هر درس", text: "اول رایگان ببین و کیفیت تدریس را بسنج", tone: "blue" },
    { href: "/courses", icon: "trophy", title: "دوره‌های تک‌درس با حداقل هزینه", text: "فقط همان درسی را که نیاز داری پس از تست رایگان بخر", tone: "violet" },
    { href: "/consultations", icon: "chat", title: "مشاوره تک‌جلسه‌ای با مدرس", text: "برنامهٔ شخصی‌شده و رفع اشکال بدون اجبار پکیج", tone: "amber" },
  ];
}

export interface NextStep {
  href: string;
  icon: GlyphName;
  title: string;
  text: string;
  /** A publisher's page, opened in a new tab. */
  external?: boolean;
  tone?: "teal" | "blue" | "violet" | "amber";
}

/**
 * Where a reader goes after the last paragraph: the free video, the course,
 * a practice exam or a consultation for what they just read about. A page
 * that ends on its sources leaves the reader nowhere to go.
 */
export function NextSteps({ title = "قدم بعدی تو", lead, steps }: { title?: string; lead?: string; steps: NextStep[] }) {
  if (steps.length === 0) return null;
  return (
    <section className="rd-next" aria-labelledby="rd-next-title">
      <div className="rd-next-head">
        <h2 id="rd-next-title">{title}</h2>
        {lead && <p>{lead}</p>}
      </div>
      <div className="rd-next-grid">
        {steps.map((step) => {
          const body = (
            <>
              <span className="rd-next-icon"><Glyph name={step.icon} /></span>
              <strong>{step.title}</strong>
              <small>{step.text}</small>
              <span className="rd-next-go">{step.external ? "رفتن به صفحهٔ درس ↗" : "شروع ←"}</span>
            </>
          );
          const className = `rd-next-card rd-next-${step.tone ?? "blue"}`;
          return step.external ? (
            <a key={step.href} href={step.href} className={className} target="_blank" rel="noopener noreferrer">{body}</a>
          ) : (
            <Link key={step.href} href={step.href} className={className}>{body}</Link>
          );
        })}
      </div>
    </section>
  );
}
