import Link from "next/link";
import { courseFormat, courseShortTitle, type CourseCatalogItem } from "../app/courses/catalog";
import { coursePublishers, courseSubject, courseSubjectTitle, courseTone } from "../app/courses/course-visual";
import { AddToCartButton } from "./AddToCartButton";
import { CourseCover } from "./CourseCover";
import { formatDuration, formatToman, toPersianDigits } from "../lib/format";
import { Glyph } from "./SubjectIcon";
import "./course-card.css";
import { PriceTag } from "./PriceTag";

/**
 * One course in the catalogue and on the homepage: its cover (an uploaded
 * image, or a plain one in the subject's colour), what kind of course it is,
 * how much is inside, who publishes it, and the price.
 */
export function CourseCard({
  item,
  headingLevel = 3,
  priority = false,
  withCart = false,
}: {
  item: CourseCatalogItem;
  headingLevel?: 2 | 3;
  priority?: boolean;
  withCart?: boolean;
}) {
  const { course, product } = item;
  const amountRial = product?.prices?.[0]?.amountRial;
  const subject = courseSubject(course);
  const subjectTitle = courseSubjectTitle(course);
  const format = courseFormat(course);
  const publishers = coursePublishers(course);
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const facts = [
    course.durationMinutes ? formatDuration(course.durationMinutes) : null,
    course.moduleCount ? `${toPersianDigits(course.moduleCount)} فصل` : null,
    course.lessonCount ? `${toPersianDigits(course.lessonCount)} درس` : null,
  ].filter(Boolean);

  return (
    <article className="ccd" data-tone={courseTone(course)} data-format={format === "حل تست" ? "tests" : "lessons"}>
      <div className="ccd-cover">
        <span className="ccd-grid" aria-hidden="true" />
        <CourseCover
          coverUrl={course.coverUrl}
          subject={subject}
          label={subjectTitle ?? courseShortTitle(course.title)}
          alt={`دورهٔ ${courseShortTitle(course.title)} — ${subjectTitle ?? "کنکور ارشد کامپیوتر ۱۴۰۶"}`}
          priority={priority}
        />
        <span className="ccd-format">
          <Glyph name={format === "حل تست" ? "target" : "book"} className="ccd-format-icon" />
          {format}
        </span>
        {course.hasVideo && (
          <span className="ccd-video">
            <Glyph name="play" className="ccd-format-icon" />
            ویدیویی
          </span>
        )}
      </div>

      <div className="ccd-body">
        {subjectTitle && <p className="ccd-subject">{subjectTitle}</p>}
        <Heading className="ccd-title">
          <Link href={item.href}>{courseShortTitle(course.title)}</Link>
        </Heading>
        <p className="ccd-desc">{course.description}</p>

        <ul className="ccd-facts">
          {facts.length > 0 ? facts.map((fact) => <li key={fact}>{fact}</li>) : <li>سرفصل‌ها در حال انتشار</li>}
          {(course.previewCount ?? 0) > 0 && (
            <li className="ccd-free">
              <Link href={`${item.href}#course-preview`} aria-label={`نمونهٔ رایگان ${courseShortTitle(course.title)}`}>
                <Glyph name="play" />{toPersianDigits(course.previewCount!)} درس نمونهٔ رایگان
              </Link>
            </li>
          )}
        </ul>

        <p className="ccd-teachers">
          <span className="ccd-avatars" aria-hidden="true">
            {publishers.slice(0, 3).map((person) =>
              person.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={person.displayName} src={person.avatarUrl} alt={`تصویر ${person.displayName}`} width={28} height={28} loading="lazy" />
              ) : (
                <span key={person.displayName}>{person.displayName.slice(0, 1)}</span>
              ),
            )}
          </span>
          <span>ناشر: {publishers.map((person) => person.displayName).join("، ")}</span>
        </p>

        <div className="ccd-foot">
          <strong className={item.hasPrice ? "ccd-price tnum" : "ccd-price ccd-price-soon"}>
            {item.sale ? <PriceTag amountRial={item.sale.amountRial} compareAtRial={item.sale.compareAtRial} /> : item.priceLabel}
            {typeof amountRial === "number" && <small>معادل {formatToman(amountRial)}</small>}
          </strong>
          <span className="ccd-cta" aria-hidden="true">
            {item.ctaLabel}
            <span className="ccd-arrow">←</span>
          </span>
        </div>
        {withCart && product && amountRial !== undefined && (
          <div className="ccd-buy">
            <AddToCartButton productId={product.id} title={product.title} amountRial={amountRial} />
          </div>
        )}
      </div>
    </article>
  );
}
