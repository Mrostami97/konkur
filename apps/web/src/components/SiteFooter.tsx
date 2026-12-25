import Image from "next/image";
import Link from "next/link";
import { GUIDES_MENU, LEARN_MENU, TELEGRAM_URL, TOOLS_MENU } from "../lib/site-nav";
import { SoonMark } from "./SoonMark";
import { Glyph, SubjectGlyph } from "./SubjectIcon";

interface FooterSubject {
  slug: string;
  title: string;
}

/**
 * The eNamad trust seal, exactly as eNamad issued it. It is a government
 * mark: the markup must not be altered, so it goes in as raw HTML rather
 * than as JSX (which would rewrite referrerpolicy, style and the code
 * attribute), and the logo must come from trustseal.enamad.ir, never a copy.
 * The one change is its alt text, empty as issued: without it the link has
 * no name for search engines or screen readers (found 2026-11-14).
 */
const ENAMAD_SEAL =
  "<a referrerpolicy='origin' target='_blank' href='https://trustseal.enamad.ir/?id=8034011&Code=D6ko9wgWRFm7gNOcrh1yVzcWr2aTpeAq'><img referrerpolicy='origin' src='https://trustseal.enamad.ir/logo.aspx?id=8034011&Code=D6ko9wgWRFm7gNOcrh1yVzcWr2aTpeAq' alt='نماد اعتماد الکترونیکی کنکور کامپیوتر' style='cursor:pointer' code='D6ko9wgWRFm7gNOcrh1yVzcWr2aTpeAq'></a>";

const TRUST_LINKS = [
  { href: "/about", label: "دربارهٔ محمد رستمی" },
  { href: "/evidence", label: "مستندات تدریس و نتایج" },
  { href: "/editorial-policy", label: "نویسندهٔ مطالب" },
  { href: "/source-policy", label: "سیاست منبع و حق نشر" },
  { href: "/corrections", label: "سیاست اصلاح" },
];

/**
 * The footer is the second site map: every column reads the same nav data as
 * the header, so a destination added there shows up here too. It closes the
 * page on the two things the brand is built on -- the Telegram channel the
 * classes started from, and where the numbers on the site come from.
 */
export function SiteFooter({ subjects }: { subjects: FooterSubject[] }) {
  const learn = LEARN_MENU.columns.flatMap((column) => column.links);
  const guides = [
    ...GUIDES_MENU.columns[0].links,
    ...GUIDES_MENU.columns[2].links.slice(0, 5),
    ...GUIDES_MENU.columns[1].links.slice(0, 2),
  ];
  const tools = TOOLS_MENU.columns.flatMap((column) => column.links).filter((link) => link.href !== "/evidence");

  return (
    <footer className="ft">
      <div className="ft-cta">
        <div>
          <p className="ft-cta-kicker">کانال رسمی کنکور کامپیوتر</p>
          <h2>نتایج، جزوه‌ها و خبرهای کنکور را از کانال رسمی بگیر</h2>
          <p>هر رتبه‌ای که در سایت می‌بینی اول همان‌جا منتشر شده و اطلاعیه‌های سنجش هم با منبع رسمی می‌آید.</p>
        </div>
        <a className="ft-cta-btn" href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
          <svg viewBox="0 0 24 24" aria-hidden><path d="M21 4 3 11l6 2 2 6 3-4 5 4z" /><path d="m9 13 8-6" /></svg>
          عضویت در ‎@kunkurcomputer
        </a>
      </div>

      <div className="ft-grid">
        <div className="ft-brand">
          <Link href="/" className="ft-logo" aria-label="کنکور کامپیوتر، صفحهٔ اصلی">
            <Image src="/brand/logo-128.webp" alt="لوگوی کنکور کامپیوتر" width={56} height={56} unoptimized />
            <span>
              <strong>کنکور کامپیوتر</strong>
              <small>مرجع کنکور ارشد کامپیوتر ۱۴۰۶</small>
            </span>
          </Link>
          <p>کلاس درس‌به‌درس، ویدیوی رایگان، راهنمای رسمی ۱۴۰۶ و ابزار انتخاب رشته برای ارشد و دکتری مهندسی کامپیوتر، IT و علوم کامپیوتر.</p>
          <ul className="ft-badges">
            <li><Glyph name="shield" /> هر عدد همراه با سند</li>
            <li><Glyph name="trophy" /> انتشار رتبه فقط با رضایت خود داوطلب</li>
          </ul>
          <div className="ft-enamad" dangerouslySetInnerHTML={{ __html: ENAMAD_SEAL }} />
        </div>

        <nav className="ft-col" aria-label="یادگیری">
          <strong>یادگیری</strong>
          {learn.map((link) => <Link key={link.href} href={link.href}>{link.label}<SoonMark href={link.href} /></Link>)}
          <Link href="/results">نتایج شاگردان<SoonMark href="/results" /></Link>
        </nav>

        <nav className="ft-col" aria-label="درس‌ها">
          <strong>درس‌ها</strong>
          {subjects.map((subject) => (
            <Link key={subject.slug} href={`/subjects/${subject.slug}`} className="ft-subject">
              <SubjectGlyph slug={subject.slug} />
              {subject.title}
            </Link>
          ))}
          <Link href="/subjects" className="ft-more">همهٔ درس‌ها ←</Link>
        </nav>

        <nav className="ft-col" aria-label="راهنما و ابزار">
          <strong>راهنمای ۱۴۰۶</strong>
          {guides.map((link) => <Link key={link.href} href={link.href}>{link.label}</Link>)}
          <Link href="/guides">همهٔ راهنماها ←</Link>
          <strong className="ft-sub">ابزارها</strong>
          {tools.map((link) => <Link key={link.href} href={link.href}>{link.label}<SoonMark href={link.href} /></Link>)}
        </nav>

        <nav className="ft-col" aria-label="اعتماد و شفافیت">
          <strong>اعتماد و شفافیت</strong>
          {TRUST_LINKS.map((link) => <Link key={link.href} href={link.href}>{link.label}</Link>)}
          <Link href="/articles">مقاله‌ها</Link>
          <Link href="/search">جست‌وجو در سایت</Link>
          <a href="/rss.xml">خوراک RSS</a>
        </nav>
      </div>

      <div className="ft-bottom">
        <span>© ۱۴۰۵ کنکور کامپیوتر · مرجع کنکور ارشد و دکتری کامپیوتر</span>
        <span>پیش از ثبت‌نام و انتخاب رشته، اطلاعیهٔ رسمی سنجش را هم ببین.</span>
      </div>
    </footer>
  );
}
