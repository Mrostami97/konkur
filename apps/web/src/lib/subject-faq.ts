import { plainMathText } from "./faq-schema";
import { toPersianDigits } from "./format";

export interface SubjectFaqItem {
  question: string;
  answer: string;
}

export interface SubjectFaqInput {
  title: string;
  quickAnswer?: string | null;
  placementSummaries: string[];
  syllabusTitles: string[];
  prerequisiteTitles: string[];
  sampleCount: number;
  hasBank: boolean;
}

/**
 * Builds 100% data-backed FAQs for a subject hub (/subjects/<slug>) from its
 * official 1406 placement, syllabus chapters, prerequisites and sample/bank
 * availability. Rendered visibly on the page and mirrored verbatim in FAQPage JSON-LD.
 */
export function buildSubjectFaq(input: SubjectFaqInput): SubjectFaqItem[] {
  const items: SubjectFaqItem[] = [];
  const cleanQuick = input.quickAnswer ? plainMathText(input.quickAnswer) : "";

  if (input.placementSummaries.length > 0 || cleanQuick) {
    const placementLead = input.placementSummaries.length > 0
      ? `در ساختار کنکور ارشد ۱۴۰۶، درس ${input.title} در ${input.placementSummaries.join(" و ")} قرار دارد.`
      : "";
    const answer = placementLead && cleanQuick && !cleanQuick.startsWith(placementLead)
      ? `${placementLead} ${cleanQuick}`
      : cleanQuick || placementLead;
    if (answer) {
      items.push({
        question: `جایگاه و ضریب ${input.title} در کنکور ارشد ۱۴۰۶ چیست؟`,
        answer,
      });
    }
  }

  if (input.syllabusTitles.length > 0) {
    items.push({
      question: `سرفصل ${input.title} برای کنکور ۱۴۰۶ شامل چند فصل است؟`,
      answer: `سرفصل مرجع ${input.title} شامل ${toPersianDigits(input.syllabusTitles.length)} فصل است: ${input.syllabusTitles.join("، ")}.`,
    });
  }

  items.push({
    question: `پیش‌نیازهای مطالعهٔ ${input.title} کدام درس‌ها هستند؟`,
    answer: input.prerequisiteTitles.length > 0
      ? `برای یادگیری منظم ${input.title}، تسلط بر ${input.prerequisiteTitles.join(" و ")} پیش‌نیاز اصلی است و بهتر است پیش از شروع یا هم‌زمان مرور شود.`
      : `${input.title} پیش‌نیاز اجباری دیگری ندارد و می‌توان آن را از ابتدای برنامهٔ مطالعاتی هم‌زمان با سایر دروس پایه شروع کرد.`,
  });

  items.push({
    question: `از کجا تست‌های کنکور ${input.title} را با پاسخ تشریحی تمرین کنم؟`,
    answer: input.sampleCount > 0 && input.hasBank
      ? `در همین صفحه ${toPersianDigits(input.sampleCount)} تست کنکور ارشد ${input.title} با پاسخ تشریحی رایگان قرار دارد. برای تمرین فصل‌به‌فصل همهٔ تست‌های سال‌های گذشته می‌توانی به بانک سؤال فصل‌به‌فصل ${input.title} بروی.`
      : input.hasBank
        ? `تست‌های کنکور سال‌های گذشتهٔ ${input.title} به تفکیک فصل‌های سرفصل ۱۴۰۶ در بانک سؤال فصل‌به‌فصل این درس قابل تمرین است.`
        : input.sampleCount > 0
          ? `در همین صفحه ${toPersianDigits(input.sampleCount)} تست کنکور ارشد ${input.title} با پاسخ تشریحی رایگان قرار دارد و برای آزمون کامل می‌توانی از شبیه‌ساز کنکورهای سال‌های گذشته استفاده کنی.`
          : `می‌توانی تست‌های مرتبط با ${input.title} را در شبیه‌ساز دفترچه‌های سال‌های گذشته و بانک سؤال کنکور کامپیوتر مرور کنی.`,
  });

  return items;
}
