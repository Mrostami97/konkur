// Data-driven Phase 17 bespoke 1200x675 Persian RTL editorial charts for the
// 10 new PhD 1406 study, interview, CV, and specialist roadmap guides.
// Every figure, exam set code, subject title, and 1403-1405 question count comes
// strictly from Sanjesh regphd1406.pdf, Graduate Admissions Law, and track_stats.json.

const SHARED_CSS = `
  .p17-wrap { flex: 1; display: flex; flex-direction: column; gap: 12px; min-height: 0; }
  .p17-kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 11px; }
  .p17-kpis.k3 { grid-template-columns: repeat(3, 1fr); }
  .p17-kpi { background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 13px; padding: 9px 13px; display: flex; flex-direction: column; gap: 3px; }
  .p17-kpi span { font-size: 11.5px; font-weight: 700; color: #64748b; }
  .p17-kpi b { font-size: 15.5px; font-weight: 900; color: #0f766e; }
  .p17-kpi b.blue { color: #1d4ed8; }
  .p17-kpi b.amber { color: #b45309; }
  .p17-split { display: grid; gap: 15px; flex: 1; min-height: 0; }
  .p17-panel { background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 15px; padding: 14px 17px; display: flex; flex-direction: column; min-height: 0; box-shadow: 0 3px 12px rgba(15,23,42,0.04); }
  .p17-ptitle { font-size: 14.5px; font-weight: 800; color: #0f172a; margin-bottom: 10px; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .p17-pill { font-size: 11.5px; font-weight: 800; padding: 3px 10px; border-radius: 999px; background: #ccfbf1; color: #115e59; white-space: nowrap; }
  .p17-pill.blue { background: #dbeafe; color: #1e40af; }
  .p17-pill.amber { background: #fef3c7; color: #92400e; }
  .p17-pill.rose { background: #ffe4e6; color: #9f1239; }
  .p17-tbl { width: 100%; border-collapse: separate; border-spacing: 0; font-size: 12.5px; }
  .p17-tbl th { background: #f1f5f9; color: #334155; font-weight: 800; text-align: right; padding: 7px 10px; border-bottom: 1.5px solid #cbd5e1; }
  .p17-tbl th:first-child { border-top-right-radius: 9px; }
  .p17-tbl th:last-child { border-top-left-radius: 9px; }
  .p17-tbl td { padding: 7.5px 10px; border-bottom: 1px solid #e2e8f0; color: #1e293b; font-weight: 600; vertical-align: middle; line-height: 1.4; }
  .p17-tbl tr:last-child td { border-bottom: none; }
  .p17-chip { display: inline-block; padding: 2px 8px; border-radius: 7px; font-size: 11.8px; font-weight: 800; background: #f0fdfa; color: #0f766e; border: 1px solid #99f6e4; white-space: nowrap; }
  .p17-chip.blue { background: #eff6ff; color: #1d4ed8; border-color: #bfdbfe; }
  .p17-chip.amber { background: #fffbeb; color: #b45309; border-color: #fde68a; }
  .p17-chip.rose { background: #fff1f2; color: #be123c; border-color: #fecdd3; }
  .p17-chip.slate { background: #f1f5f9; color: #475569; border-color: #cbd5e1; }
  .p17-step { background: #f8fafc; border: 1px solid #e2e8f0; border-right: 4px solid #0d9488; border-radius: 10px; padding: 9px 12px; display: flex; flex-direction: column; gap: 3px; }
  .p17-step.blue { border-right-color: #2563eb; background: #f8fbff; }
  .p17-step.amber { border-right-color: #d97706; background: #fffdf7; }
  .p17-step.rose { border-right-color: #e11d48; background: #fff8f9; }
  .p17-step b { font-size: 13px; font-weight: 800; color: #0f172a; }
  .p17-step small { font-size: 11.7px; font-weight: 600; color: #475569; line-height: 1.45; }
  .p17-stack { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 9px; }
  .p17-foot { margin-top: auto; padding-top: 8px; border-top: 1px dashed #cbd5e1; font-size: 11.8px; font-weight: 700; color: #475569; }
  .p17-bar { background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 9px 15px; display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 12px; font-weight: 600; color: #334155; }
`;

export function buildPhase17Charts({ baseHtml }) {
  return [
    // 1. PhD Written Exam Study Plan
    {
      slug: "phd-written-exam-study-plan",
      alt: "نقشهٔ برنامه‌ریزی آزمون کتبی دکتری کامپیوتر و IT ۱۴۰۶ برای سه مجموعه ۲۳۵۴، ۲۳۵۸ و ۲۲۴۷ با چرخه چهارمرحله‌ای مطالعه",
      caption: "ساختار انتخاب مجموعهٔ رسمی (۲۳۵۴، ۲۳۵۸ و ۲۲۴۷) و چرخهٔ چهارمرحله‌ای یادگیری، بازیابی، تمرین ترکیبی و سنجش زمان‌دار برای آزمون ۱۶ بهمن ۱۴۰۵.",
      spec: () => baseHtml({
        badge: "برنامه‌ریزی دکتری ۱۴۰۶ · مجموعه‌های ۲۳۵۴، ۲۳۵۸ و ۲۲۴۷",
        title: "نقشهٔ برنامه‌ریزی آزمون کتبی دکتری کامپیوتر و فناوری اطلاعات ۱۴۰۶",
        subtitle: "انتخاب کد درست در هفتهٔ صفر + چرخهٔ چهارمرحله‌ای مطالعهٔ مبتنی بر شواهد یادگیری تا روز آزمون (۱۶ بهمن ۱۴۰۵)",
        source: "دفترچهٔ مجموعه‌های امتحانی دکتری ۱۴۰۶ سنجش و پژوهش‌های یادگیری (Dunlosky 2013, Karpicke 2011, Cepeda 2006)",
        bodyHtml: `<div class="p17-wrap">
          <div class="p17-kpis">
            <div class="p17-kpi"><span>تاریخ آزمون دکتری ۱۴۰۶</span><b>۱۶ بهمن ۱۴۰۵</b></div>
            <div class="p17-kpi"><span>سه مجموعهٔ کامپیوتر</span><b class="blue">۲۳۵۴ · ۲۳۵۸ · ۲۲۴۷</b></div>
            <div class="p17-kpi"><span>ضرایب ۲۳۵۴ و ۲۳۵۸</span><b>زبان ۱ · ریاضی و تخصصی ۵</b></div>
            <div class="p17-kpi"><span>تقویم مصاحبه و رزومه</span><b class="amber">جدا از برنامهٔ کتبی</b></div>
          </div>
          <div class="p17-split" style="grid-template-columns: 1.25fr 1fr">
            <div class="p17-panel">
              <div class="p17-ptitle"><span>گام صفر: تثبیت دقیق کد مجموعه و ترکیب دروس</span><span class="p17-pill">جدول رسمی ۱۴۰۶</span></div>
              <table class="p17-tbl">
                <thead><tr><th>کد</th><th>رشته / ترکیب</th><th>گروه‌های امتحانی</th><th>رشته‌های مجاز</th></tr></thead>
                <tbody>
                  <tr><td><span class="p17-chip">۲۳۵۴</span></td><td>مهندسی و علم کامپیوتر</td><td>زبان + ۳ ریاضی + ۷ تخصصی</td><td>۱۹ رشتهٔ مشخص</td></tr>
                  <tr><td><span class="p17-chip blue">۲۳۵۸</span></td><td>مهندسی فناوری اطلاعات</td><td>زبان + ۲ ریاضی + ۶ تخصصی</td><td>تمامی رشته‌ها</td></tr>
                  <tr><td><span class="p17-chip amber">۲۲۴۷</span></td><td>علوم کامپیوتر (ترکیب ۱)</td><td>زبان + ۴ کارشناسی + الگوریتم ارشد</td><td>تمامی رشته‌ها</td></tr>
                  <tr><td><span class="p17-chip slate">۲۲۴۷</span></td><td>بیوانفورماتیک (ترکیب ۲)</td><td>زبان + گروه ۴ (زیست، آمار، الگوریتم، گسسته)</td><td>تمامی رشته‌ها</td></tr>
                </tbody>
              </table>
              <div class="p17-foot">قاعدهٔ اجرایی: هم‌زمان بیش از دو شکاف پایه باز نکن و سهم هر درس را با آزمون تشخیصی هر دو هفته اصلاح کن.</div>
            </div>
            <div class="p17-panel">
              <div class="p17-ptitle"><span>چرخهٔ چهارمرحله‌ای هر هفته</span><span class="p17-pill blue">مبتنی بر شواهد</span></div>
              <div class="p17-stack">
                <div class="p17-step"><b>۱. یادگیری هدفمند</b><small>فهم فرض‌ها و حل مثال پایه روی کاغذ ← خلاصهٔ کوتاه مسئله‌محور</small></div>
                <div class="p17-step blue"><b>۲. بازیابی بدون جزوه</b><small>بازسازی تعریف، اثبات یا الگوریتم از حافظه ← فهرست دقیق شکاف‌ها</small></div>
                <div class="p17-step amber"><b>۳. تمرین ترکیبی ناهمگون</b><small>حل تست بدون برچسب فصل ← دفتر خطا (مفهوم / محاسبه / بی‌دقتی)</small></div>
                <div class="p17-step"><b>۴. سنجش زمان‌دار دوهفته‌ای</b><small>آزمون شبیه‌سازی‌شده ← اصلاح برنامه بر پایهٔ دقت و زمان واقعی</small></div>
              </div>
            </div>
          </div>
        </div>`,
        extraCss: SHARED_CSS,
      }),
    },

    // 2. PhD Interview Preparation
    {
      slug: "phd-interview-preparation",
      alt: "چک‌لیست چهارمحوری آمادگی مصاحبهٔ دکتری کامپیوتر: ارائه سه‌دقیقه‌ای پایان‌نامه و گفت‌وگوی پژوهشی",
      caption: "چارچوب صادقانهٔ آمادگی مرحلهٔ ارزیابی دانشگاه در دکتری کامپیوتر: چهار ستون ارائهٔ پایان‌نامه و چهار محور گفت‌وگوی علمی با داوران.",
      spec: () => baseHtml({
        badge: "مرحلهٔ دوم پذیرش دکتری · ارزیابی تخصصی دانشگاه",
        title: "آمادگی مصاحبهٔ دکتری کامپیوتر: از ارائهٔ پایان‌نامه تا گفت‌وگوی پژوهشی",
        subtitle: "چهار ستون ارائهٔ سه‌دقیقه‌ای + چهار پرسش بنیادی داوران و چک‌لیست تطبیق با فراخوان هر دانشگاه",
        source: "قانون سنجش و پذیرش دانشجو در دوره‌های تحصیلات تکمیلی و ضوابط اعلامی دانشگاه‌ها",
        bodyHtml: `<div class="p17-wrap">
          <div class="p17-split" style="grid-template-columns: 1fr 1.25fr">
            <div class="p17-panel" style="border-top: 4px solid #0d9488">
              <div class="p17-ptitle"><span>ارائهٔ سه‌دقیقه‌ای پایان‌نامه و پژوهش</span><span class="p17-pill">۴ ستون اصلی</span></div>
              <div class="p17-stack">
                <div class="p17-step"><b>۱. صورت مسئله در یک جمله</b><small>خلأ واقعی و گلوگاه روش‌های قبلی را بدون مقدمهٔ کلی بگو.</small></div>
                <div class="p17-step blue"><b>۲. روش و معاملهٔ مهندسی (Trade-off)</b><small>دلیل ترجیح روش انتخابی و هزینهٔ آن در برابر جایگزین‌ها.</small></div>
                <div class="p17-step amber"><b>۳. معیار ارزیابی و محدودیت</b><small>نتیجهٔ واقعی روی داده + جایی که روش تو ضعیف عمل می‌کند.</small></div>
                <div class="p17-step"><b>۴. مرز شفاف سهم شخصی</b><small>تفکیک صادقانهٔ کار مستقیم خودت از کد آماده، ابزار یا هم‌تیمی‌ها.</small></div>
              </div>
            </div>
            <div class="p17-panel" style="border-top: 4px solid #2563eb">
              <div class="p17-ptitle"><span>چهار محور گفت‌وگوی پژوهشی با هیئت داوران</span><span class="p17-pill blue">پرهیز از کلی‌گویی</span></div>
              <table class="p17-tbl">
                <thead><tr><th>پرسش بنیادی</th><th>هدف علمی داور</th><th>خطای رایج داوطلب</th></tr></thead>
                <tbody>
                  <tr><td><b>چرا این مسئله؟</b></td><td>درک خلأ پژوهشی و مسئله‌شناسی</td><td>کلی‌گویی دربارهٔ اهمیت فناوری</td></tr>
                  <tr><td><b>چرا این روش؟</b></td><td>تسلط بر مبانی و مقایسهٔ گزینه‌ها</td><td>نام بردن از ابزار بدون استدلال</td></tr>
                  <tr><td><b>محدودیت کار چیست؟</b></td><td>بلوغ علمی و نقدپذیری</td><td>ادعای بی‌نقص بودن یا حالت دفاعی</td></tr>
                  <tr><td><b>گام بعدی چیست؟</b></td><td>توان تعریف فرضیه برای دورهٔ دکتری</td><td>فهرست عنوان‌های پراکنده و بی‌ربط</td></tr>
                </tbody>
              </table>
              <div class="p17-foot">چک‌لیست دانشگاه مقصد: ۱) خوانش فراخوان رسمی · ۲) شناخت خط پژوهشی استادان · ۳) پروندهٔ مستند · ۴) مرور مبانی پایه.</div>
            </div>
          </div>
          <div class="p17-bar">
            <span><b>مرز قانونی:</b> مجاز شدن در آزمون کتبی به‌تنهایی قبولی نهایی نیست و رزومه نیز جای نمرهٔ کتبی را نمی‌گیرد.</span>
            <span class="p17-chip amber">معیار دقیق: فراخوان رسمی همان دانشگاه</span>
          </div>
        </div>`,
        extraCss: SHARED_CSS,
      }),
    },

    // 3. PhD Research CV Guide
    {
      slug: "phd-research-cv-guide",
      alt: "ساختار رزومهٔ پژوهشی دکتری کامپیوتر: تبدیل پنج بخش پرونده از ادعا به شاهد قابل بررسی",
      caption: "نقشهٔ چیدمان پنج بخش اصلی رزومهٔ دکتری کامپیوتر (تحصیلات، پایان‌نامه، مقاله، پروژه و آموزش) با شاهد قابل راستی‌آزمایی و چهار خطای ممنوع.",
      spec: () => baseHtml({
        badge: "پروندهٔ پژوهشی دکتری · مرحلهٔ ارزیابی دانشگاه",
        title: "راهنمای رزومهٔ پژوهشی دکتری: تبدیل هر ادعا به شاهد قابل بررسی",
        subtitle: "پنج بخش اصلی پروندهٔ دکتری کامپیوتر + ساختار پوشهٔ مدارک و چهار خطای رایج در نگارش رزومه",
        source: "قانون سنجش و پذیرش تحصیلات تکمیلی و درگاه اطلاع‌رسانی سازمان سنجش",
        bodyHtml: `<div class="p17-wrap">
          <div class="p17-split" style="grid-template-columns: 1.42fr 1fr">
            <div class="p17-panel">
              <div class="p17-ptitle"><span>پنج ستون پروندهٔ مستند دکتری</span><span class="p17-pill">ادعا ← شاهد</span></div>
              <table class="p17-tbl">
                <thead><tr><th>بخش</th><th>اطلاعات ضروری</th><th>شاهد قابل ارائه</th></tr></thead>
                <tbody>
                  <tr><td><span class="p17-chip">تحصیلات</span></td><td>رشته، گرایش، دانشگاه، سال و معدل</td><td>ریزنمرات رسمی یا گواهی معتبر</td></tr>
                  <tr><td><span class="p17-chip blue">پایان‌نامه</span></td><td>عنوان، مسئله، روش و سهم شخصی</td><td>صفحهٔ عنوان، چکیده و صورت‌جلسه دفاع</td></tr>
                  <tr><td><span class="p17-chip">مقالات</span></td><td>نویسندگان به ترتیب، نشریه و وضعیت دقیق</td><td>نسخهٔ چاپی، DOI یا نامهٔ پذیرش</td></tr>
                  <tr><td><span class="p17-chip amber">پروژه و کد</span></td><td>مسئله، نقش دقیق، خروجی و محدودیت</td><td>مخزن عمومی، گزارش یا تأییدیهٔ مجاز</td></tr>
                  <tr><td><span class="p17-chip slate">آموزش</span></td><td>نام درس، مقطع، نقش و نیم‌سال</td><td>گواهی گروه آموزشی یا حکم معتبر</td></tr>
                </tbody>
              </table>
              <div class="p17-foot">نسخهٔ فارسی و انگلیسی (۲ تا ۳ صفحه PDF خوانا) را آماده کن و برای هر دانشگاه مطابق فراخوان همان دانشکده تطبیق بده.</div>
            </div>
            <div class="p17-panel">
              <div class="p17-ptitle"><span>چهار خطای کاهش‌دهندهٔ اعتبار رزومه</span><span class="p17-pill rose">پرهیز کن</span></div>
              <div class="p17-stack">
                <div class="p17-step rose"><b>۱. بزرگ‌نمایی وضعیت مقاله</b><small>مقالهٔ ارسال‌شده (Submitted) را هرگز پذیرفته‌شده ننویس.</small></div>
                <div class="p17-step rose"><b>۲. خلط نقش تیمی با طراحی کل پروژه</b><small>دقیقاً بخش واقعی مسئولیت خودت را ثبت کن تا در پرسش فنی غافلگیر نشوی.</small></div>
                <div class="p17-step amber"><b>۳. ردیف کردن ابزارها بدون کاربرد</b><small>نام فریم‌ورک بدون پیوند به پروژه یا مسئلهٔ واقعی ارزش ارزیابی ندارد.</small></div>
                <div class="p17-step amber"><b>۴. اسکن ناخوانا یا افشای دادهٔ خصوصی</b><small>پوشه‌بندی ۰۱ تا ۰۵ بساز و مدرک محرمانه بدون مجوز عمومی نکن.</small></div>
              </div>
            </div>
          </div>
          <div class="p17-bar">
            <span><b>یادآوری:</b> هیچ جدول امتیاز ثابت و یکسانی برای همهٔ دانشگاه‌ها وجود ندارد؛ ملاک نهایی، فراخوان رسمی هر دانشگاه است.</span>
            <span class="p17-chip">۵ پوشهٔ منظم دیجیتال و چاپی</span>
          </div>
        </div>`,
        extraCss: SHARED_CSS,
      }),
    },

    // 4. PhD English Study Guide
    {
      slug: "phd-english-study-guide",
      alt: "برنامهٔ مطالعهٔ زبان انگلیسی دکتری ۱۴۰۶ در مجموعه‌های ۲۳۵۴، ۲۳۵۸ و ۲۲۴۷ با مسیر سه‌مرحله‌ای درک مطلب",
      caption: "جایگاه زبان انگلیسی در سه مجموعهٔ دکتری ۱۴۰۶ و روش سه‌مرحله‌ای تسلط بر درک مطلب و بازیابی واژگان متن‌محور.",
      spec: () => baseHtml({
        badge: "زبان انگلیسی دکتری ۱۴۰۶ · مشترک در ۲۳۵۴، ۲۳۵۸ و ۲۲۴۷",
        title: "راهنمای زبان انگلیسی دکتری ۱۴۰۶: واژه در متن و درک مطلب زمان‌دار",
        subtitle: "جایگاه رسمی زبان در هر سه مجموعهٔ کامپیوتر + مسیر سه‌گانهٔ آموزشی، نیمه‌زمان‌دار و آزمونی",
        source: "دفترچهٔ مجموعه‌های امتحانی دکتری ۱۴۰۶ سنجش، Karpicke (2011) و Cepeda (2006)",
        bodyHtml: `<div class="p17-wrap">
          <div class="p17-kpis k3">
            <div class="p17-kpi"><span>مجموعه‌های ۲۳۵۴ و ۲۳۵۸</span><b>گروه ۱ · ضریب ۱ (در برابر ۵)</b></div>
            <div class="p17-kpi"><span>مجموعهٔ ۲۲۴۷ (علوم کامپیوتر و بیو)</span><b class="blue">گروه ۱ · مشترک هر دو ترکیب</b></div>
            <div class="p17-kpi"><span>الگوی مؤثر روزانه</span><b class="amber">۳۰ تا ۴۵ دقیقه پیوسته</b></div>
          </div>
          <div class="p17-split" style="grid-template-columns: 1.25fr 1fr">
            <div class="p17-panel">
              <div class="p17-ptitle"><span>مسیر سه‌مرحله‌ای تسلط بر درک مطلب و گرامر</span><span class="p17-pill">از دقت به سرعت</span></div>
              <table class="p17-tbl">
                <thead><tr><th>مرحله</th><th>تمرکز اصلی</th><th>ثبت در دفتر خطا</th></tr></thead>
                <tbody>
                  <tr><td><span class="p17-chip">۱. آموزشی</span></td><td>ساختار پاراگراف، مرجع ضمیر و قیدهای ربط</td><td>دلیل درستی پاسخ و علت رد هر گزینهٔ غلط</td></tr>
                  <tr><td><span class="p17-chip blue">۲. نیمه‌زمان‌دار</span></td><td>حفظ دقت در خواندن با محدودیت ملایم</td><td>زمان هر متن و جمله‌های ایجادکنندهٔ مکث</td></tr>
                  <tr><td><span class="p17-chip amber">۳. آزمونی</span></td><td>ترکیب واژه، گرامر و چند متن بدون توقف</td><td>نسبت دقت به زمان و خطاهای تصمیم‌گیری</td></tr>
                </tbody>
              </table>
              <div class="p17-foot">نکتهٔ ۲۲۴۷: از شمارهٔ گروه ۱ در جدول ۲۲۴۷ ضریب عددی استنتاج نکن؛ ملاک نهایی دفترچه و اطلاعیه‌های سنجش است.</div>
            </div>
            <div class="p17-panel">
              <div class="p17-ptitle"><span>چهار اصل یادگیری واژگان متن‌محور</span><span class="p17-pill blue">بازیابی و فاصله</span></div>
              <div class="p17-stack">
                <div class="p17-step"><b>۱. ثبت واژه داخل جمله</b><small>نقش دستوری و هم‌نشین‌های رایج، نه ترجمهٔ تک‌کلمه‌ای بی‌بافت.</small></div>
                <div class="p17-step blue"><b>۲. بازیابی فعال پیش از دیدن پاسخ</b><small>تلاش برای به یاد آوردن معنا در بافت، ماندگاری را چند برابر می‌کند.</small></div>
                <div class="p17-step amber"><b>۳. اولویت واژگان آکادمیک و خطادار</b><small>مرور زودتر لغت‌هایی که در تست غلط زده‌ای به‌جای فهرست‌های حجیم.</small></div>
                <div class="p17-step"><b>۴. تنظیم سهم بر پایهٔ تشخیص</b><small>پایهٔ قوی: ۲۰–۳۰ دقیقه نگهدارنده · پایهٔ ضعیف: ۴۵ دقیقه منظم روزانه.</small></div>
              </div>
            </div>
          </div>
        </div>`,
        extraCss: SHARED_CSS,
      }),
    },

    // 5. PhD Software & Algorithms Study Guide
    {
      slug: "phd-software-algorithms-study-guide",
      alt: "نقشهٔ هستهٔ مشترک نرم‌افزار و الگوریتم دکتری ۱۴۰۶ با آمار تست‌های ۱۴۰۳ تا ۱۴۰۵ و تفکیک مسیر ۲۳۵۴ و ۲۳۵۸",
      caption: "سهم ثابت داده‌ساختار و الگوریتم در دفترچه‌های دکتری ۱۴۰۳ تا ۱۴۰۵ (۲۰ تست در ۲۳۵۴ و ۱۲ تست در ۲۳۵۸ و ۲۲۴۷) و مسیر اتصال به درس‌های بعدی هر مجموعه.",
      spec: () => baseHtml({
        badge: "راهنمای تخصصی دکتری ۱۴۰۶ · هستهٔ مشترک ۲۳۵۴ و ۲۳۵۸",
        title: "نرم‌افزار و الگوریتم دکتری ۱۴۰۶: هستهٔ مشترک و انشعاب دو مجموعه",
        subtitle: "تعداد واقعی تست‌های داده‌ساختار در دفترچه‌های ۱۴۰۳–۱۴۰۵ + اتصال بعدی در ۲۳۵۴ و ۲۳۵۸",
        source: "دفترچهٔ مجموعه‌های دکتری ۱۴۰۶ سنجش و بانک سؤال دکتری کنکور کامپیوتر (۱۴۰۳–۱۴۰۵)",
        bodyHtml: `<div class="p17-wrap">
          <div class="p17-split" style="grid-template-columns: 1.15fr 1.15fr">
            <div class="p17-panel" style="border-top: 4px solid #0d9488">
              <div class="p17-ptitle"><span>سهم داده‌ساختار و الگوریتم در ۳ سال اخیر</span><span class="p17-pill">بانک سؤال ۱۴۰۳–۱۴۰۵</span></div>
              <table class="p17-tbl">
                <thead><tr><th>مجموعهٔ دکتری</th><th>۱۴۰۳</th><th>۱۴۰۴</th><th>۱۴۰۵</th></tr></thead>
                <tbody>
                  <tr><td><b>۲۳۵۴ مهندسی و علم کامپیوتر</b></td><td><span class="p17-chip">۲۰</span></td><td><span class="p17-chip">۲۰</span></td><td><span class="p17-chip">۲۰</span></td></tr>
                  <tr><td><b>۲۳۵۸ مهندسی فناوری اطلاعات</b></td><td><span class="p17-chip blue">۱۲</span></td><td><span class="p17-chip blue">۱۲</span></td><td><span class="p17-chip blue">۱۲</span></td></tr>
                  <tr><td><b>۲۲۴۷ علوم کامپیوتر (پایه + پیشرفته)</b></td><td><span class="p17-chip amber">۱۲+۱۰</span></td><td><span class="p17-chip amber">۱۲+۱۰</span></td><td><span class="p17-chip amber">۱۲+۱۰</span></td></tr>
                </tbody>
              </table>
              <div class="p17-stack" style="margin-top:10px">
                <div class="p17-step"><b>یافتهٔ کلیدی ۱٬۱۷۵ تست دکتری</b><small>تکرار مستقیم سؤال ارشد در دکتری بسیار نادر است؛ تست ارشد پلهٔ اول است، نه جایگزین دفترچهٔ دکتری.</small></div>
              </div>
            </div>
            <div class="p17-panel" style="border-top: 4px solid #2563eb">
              <div class="p17-ptitle"><span>پس از هستهٔ مشترک به کدام درس‌ها وصل شویم؟</span><span class="p17-pill blue">انشعاب ۲۳۵۴ و ۲۳۵۸</span></div>
              <div class="p17-stack">
                <div class="p17-step"><b>هستهٔ مشترک آغازین</b><small>مبانی برنامه‌سازی (ردگیری کد و بازگشت) + داده‌ساختار و الگوریتم (پیچیدگی، ساختار داده، گراف، DP و NP-کامل)</small></div>
                <div class="p17-step blue"><b>ادامه برای مجموعهٔ ۲۳۵۴</b><small>نظریهٔ زبان‌ها و ماشین‌ها · سیستم‌عامل · مدار منطقی · معماری · هوش مصنوعی (بدون شبکه و پایگاه داده)</small></div>
                <div class="p17-step amber"><b>ادامه برای مجموعهٔ ۲۳۵۸</b><small>طراحی پایگاه داده‌ها (درخت B+، SQL) · شبکه‌های کامپیوتری (مسیریابی) · سیستم‌عامل · هوش مصنوعی</small></div>
              </div>
              <div class="p17-foot">در جدول ۲۳۵۴ ۱۴۰۶، عنوان مستقل «مهندسی نرم‌افزار» یا «کامپایلر» وجود ندارد.</div>
            </div>
          </div>
          <div class="p17-bar">
            <span><b>چرخهٔ هفتگی:</b> ۱ نوبت یادگیری + ۱ نوبت بازیابی بدون جزوه + ۱ نوبت تست ترکیبی از مباحث هفته‌های قبل</span>
            <span class="p17-chip">ثبات کامل در ۳ سال پیاپی</span>
          </div>
        </div>`,
        extraCss: SHARED_CSS,
      }),
    },

    // 6. PhD Computer Architecture Study Guide
    {
      slug: "phd-computer-architecture-study-guide",
      alt: "زنجیرهٔ مطالعهٔ مدار منطقی، معماری کامپیوتر و سیستم‌عامل در مجموعه ۲۳۵۴ دکتری ۱۴۰۶ با آمار تست‌های ۱۴۰۳ تا ۱۴۰۵",
      caption: "زنجیرهٔ سه‌پله‌ای سخت‌افزار و سیستم در مجموعهٔ ۲۳۵۴ و شمارش دقیق ۲۰ تست سالانهٔ مدار منطقی و معماری کامپیوتر در دفترچه‌های ۱۴۰۳ تا ۱۴۰۵.",
      spec: () => baseHtml({
        badge: "راهنمای تخصصی دکتری ۱۴۰۶ · زنجیرهٔ سخت‌افزار و سیستم (۲۳۵۴)",
        title: "معماری سیستم‌های کامپیوتری دکتری ۱۴۰۶: از مدار منطقی تا سیستم‌عامل",
        subtitle: "سه پلهٔ پیش‌نیاز در گروه تخصصی ضریب ۵ مجموعهٔ ۲۳۵۴ + آمار واقعی تست‌های ۱۴۰۳ تا ۱۴۰۵",
        source: "دفترچهٔ دکتری ۱۴۰۶ سنجش (مجموعه ۲۳۵۴) و بانک سؤال دفترچه‌های ۱۴۰۳–۱۴۰۵",
        bodyHtml: `<div class="p17-wrap">
          <div class="p17-split" style="grid-template-columns: 1.32fr 1fr">
            <div class="p17-panel" style="border-top: 4px solid #0d9488">
              <div class="p17-ptitle"><span>زنجیرهٔ سه‌پله‌ای مطالعه (بدون حفظ جزیره‌ای)</span><span class="p17-pill">گروه ۳ · ۲۳۵۴</span></div>
              <div class="p17-stack">
                <div class="p17-step"><b>پلهٔ ۱ · مدارهای منطقی</b><small>نمایش اعداد، مدار ترکیبی، شمارنده و ثبات ← نشانهٔ عبور: تحلیل مدار و جدول حالت بدون حفظ شکل</small></div>
                <div class="p17-step blue"><b>پلهٔ ۲ · معماری کامپیوتر</b><small>مسیر داده، خط لوله، مخاطره‌ها و حافظهٔ نهان ← نشانهٔ عبور: رسم سیکل‌به‌سیکل تأخیر و نرخ برخورد کش</small></div>
                <div class="p17-step amber"><b>پلهٔ ۳ · سیستم‌های عامل</b><small>زمان‌بندی، هم‌روندی، بن‌بست و حافظهٔ مجازی ← نشانهٔ عبور: پیوند سخت‌افزار (TLB و وقفه) با مدیریت منابع</small></div>
              </div>
              <div class="p17-foot">نکتهٔ ۲۳۵۸: مدار منطقی و معماری در ۲۳۵۸ نیستند؛ فقط سیستم‌های عامل مشترک است.</div>
            </div>
            <div class="p17-panel" style="border-top: 4px solid #2563eb">
              <div class="p17-ptitle"><span>آمار مدار منطقی و معماری در ۲۳۵۴</span><span class="p17-pill blue">جمع ثابت: ۲۰ تست</span></div>
              <table class="p17-tbl">
                <thead><tr><th>درس در ۲۳۵۴</th><th>۱۴۰۳</th><th>۱۴۰۴</th><th>۱۴۰۵</th></tr></thead>
                <tbody>
                  <tr><td><b>مدارهای منطقی</b></td><td>۹</td><td>۱۰</td><td>۱۱</td></tr>
                  <tr><td><b>معماری کامپیوتر</b></td><td>۱۱</td><td>۱۰</td><td>۹</td></tr>
                  <tr style="background:#f0fdfa"><td><b>مجموع دو درس</b></td><td><span class="p17-chip">۲۰</span></td><td><span class="p17-chip">۲۰</span></td><td><span class="p17-chip">۲۰</span></td></tr>
                </tbody>
              </table>
              <div class="p17-stack" style="margin-top:10px">
                <div class="p17-step rose"><b>عنوان‌های خارج از جدول ۲۳۵۴</b><small>الکترونیک دیجیتال، سیگنال‌ها و سیستم‌ها و ریزپردازنده در مواد رسمی دکتری ۱۴۰۶ نیستند.</small></div>
              </div>
            </div>
          </div>
          <div class="p17-bar">
            <span><b>روش تمرین:</b> بازسازی جدول حالت، خط لوله و ماتریس بانکدار از صفر بدون جزوه + تفکیک خطای مفهوم، محاسبه و بی‌دقتی</span>
            <span class="p17-chip amber">پژوهش معماری = مرحلهٔ مصاحبه</span>
          </div>
        </div>`,
        extraCss: SHARED_CSS,
      }),
    },

    // 7. PhD Artificial Intelligence Study Guide
    {
      slug: "phd-artificial-intelligence-study-guide",
      alt: "مدل سه‌لایهٔ مطالعهٔ هوش مصنوعی برای آزمون دکتری ۱۴۰۶ در مجموعه‌های ۲۳۵۴ و ۲۳۵۸ و اتصال به پیش‌نیازها",
      caption: "جایگاه رسمی هوش مصنوعی در سه مجموعهٔ دکتری ۱۴۰۶ همراه با مدل سه‌لایهٔ مطالعه (مفهوم، محاسبه، انتخاب روش) و پیوند با آمار، منطق و الگوریتم.",
      spec: () => baseHtml({
        badge: "راهنمای تخصصی دکتری ۱۴۰۶ · هوش مصنوعی (۲۳۵۴ و ۲۳۵۸)",
        title: "راهنمای مطالعهٔ هوش مصنوعی دکتری ۱۴۰۶: مدل سه‌لایه و پیش‌نیازها",
        subtitle: "جایگاه رسمی در ۲۳۵۴، ۲۳۵۸ و ۲۲۴۷ + خودسنجی در سه لایهٔ مفهوم، اجرای دستی و تشخیص روش",
        source: "دفترچهٔ دکتری ۱۴۰۶ سنجش و پژوهش‌های یادگیری (Dunlosky 2013, Karpicke 2011)",
        bodyHtml: `<div class="p17-wrap">
          <div class="p17-kpis k3">
            <div class="p17-kpi"><span>مجموعهٔ ۲۳۵۴</span><b>درس رسمی گروه ۳ (ضریب ۵)</b></div>
            <div class="p17-kpi"><span>مجموعهٔ ۲۳۵۸</span><b class="blue">درس رسمی گروه ۳ (ضریب ۵)</b></div>
            <div class="p17-kpi"><span>مجموعهٔ ۲۲۴۷ (علوم کامپیوتر)</span><b class="amber">گرایش محاسبات نرم و هوش (ترکیب ۱)</b></div>
          </div>
          <div class="p17-split" style="grid-template-columns: 1.35fr 1fr">
            <div class="p17-panel">
              <div class="p17-ptitle"><span>مدل سه‌لایهٔ مطالعه و خودسنجی بدون جزوه</span><span class="p17-pill">هوش مصنوعی</span></div>
              <table class="p17-tbl">
                <thead><tr><th>لایه</th><th>کار عملی</th><th>آزمون خودسنجی</th></tr></thead>
                <tbody>
                  <tr><td><span class="p17-chip">۱. مفهوم</span></td><td>تعریف مسئله، فرض‌ها و تضمین روش</td><td>مقایسهٔ دو روش نزدیک (مثلاً پذیرفتنی در برابر سازگار در A*)</td></tr>
                  <tr><td><span class="p17-chip blue">۲. محاسبه</span></td><td>اجرای دستی روی مثال کوچک</td><td>بازسازی هرس آلفا-بتا، AC-3 یا استنتاج شبکهٔ بیزی بدون پرش</td></tr>
                  <tr><td><span class="p17-chip amber">۳. انتخاب</span></td><td>تشخیص روش مناسب و محدودیت</td><td>رد گزینهٔ نزدیک اما غلط با مثال نقض در سؤال ترکیبی</td></tr>
                </tbody>
              </table>
              <div class="p17-foot">نکتهٔ ۲۳۵۴: گرایش «رایانش و هوش مصنوعی» علوم شناختی نیز دقیقاً با همین ترکیب ۱ مجموعهٔ ۲۳۵۴ پذیرش دارد.</div>
            </div>
            <div class="p17-panel">
              <div class="p17-ptitle"><span>اتصال به چهار پیش‌نیاز اصلی</span><span class="p17-pill blue">هم‌افزایی درسی</span></div>
              <div class="p17-stack">
                <div class="p17-step"><b>داده‌ساختار و الگوریتم</b><small>پیچیدگی درخت جست‌وجو، صف اولویت و الگوریتم‌های BFS/UCS/A*.</small></div>
                <div class="p17-step blue"><b>آمار و احتمال مهندسی</b><small>قاعدهٔ بیز، استقلال شرطی و امید ریاضی در شبکه‌های بیزی.</small></div>
                <div class="p17-step amber"><b>ریاضیات گسسته و منطق</b><small>منطق گزاره‌ای، مرتبهٔ اول، یکسان‌سازی و روش توافق.</small></div>
                <div class="p17-step"><b>جبر خطی (در ۲۳۵۴)</b><small>بردارها، ماتریس‌ها و گرادیان در مبانی یادگیری ماشین.</small></div>
              </div>
            </div>
          </div>
        </div>`,
        extraCss: SHARED_CSS,
      }),
    },

    // 8. PhD Networks & Secure Computing Study Guide
    {
      slug: "phd-networks-secure-computing-study-guide",
      alt: "مرز رسمی شبکه‌های کامپیوتری، امنیت شبکه و مهندسی دفاع سایبری در مجموعه‌های ۲۳۵۸ و ۲۳۵۴ دکتری ۱۴۰۶",
      caption: "تفکیک روشن درس کتبی «شبکه‌های کامپیوتری» در مجموعهٔ ۲۳۵۸ از نبود آن در ۲۳۵۴ و مرز عنوان‌های پژوهشی امنیت و مهندسی دفاع سایبری.",
      spec: () => baseHtml({
        badge: "راهنمای تخصصی دکتری ۱۴۰۶ · مرز درس کتبی و گرایش پژوهشی",
        title: "شبکه و رایانش امن در دکتری ۱۴۰۶: مرز دقیق ۲۳۵۸ با ۲۳۵۴",
        subtitle: "تفاوت «شبکه‌های کامپیوتری» در آزمون کتبی ۲۳۵۸ با حوزه‌های پژوهشی امنیت و دفاع سایبری",
        source: "جداول مجموعه‌های ۲۳۵۴ و ۲۳۵۸ و پانویس مهندسی دفاع سایبری در دفترچهٔ دکتری ۱۴۰۶",
        bodyHtml: `<div class="p17-wrap">
          <div class="p17-split" style="grid-template-columns: 1.25fr 1fr">
            <div class="p17-panel" style="border-top: 4px solid #0284c7">
              <div class="p17-ptitle"><span>جدول تفکیک رسمی در دکتری ۱۴۰۶</span><span class="p17-pill blue">۲۳۵۸ در برابر ۲۳۵۴</span></div>
              <table class="p17-tbl">
                <thead><tr><th>عنوان</th><th>مجموعهٔ ۲۳۵۴</th><th>مجموعهٔ ۲۳۵۸</th></tr></thead>
                <tbody>
                  <tr><td><b>شبکه‌های کامپیوتری</b></td><td><span class="p17-chip rose">در جدول نیست</span></td><td><span class="p17-chip">مادهٔ رسمی (ضریب ۵)</span></td></tr>
                  <tr><td><b>امنیت شبکه (درس مستقل)</b></td><td><span class="p17-chip slate">درس مستقل نیست</span></td><td><span class="p17-chip slate">درس مستقل نیست</span></td></tr>
                  <tr><td><b>مهندسی دفاع سایبری</b></td><td><span class="p17-chip amber">رشتهٔ پذیرش (امام حسین ع)</span></td><td><span class="p17-chip slate">در ۲۳۵۸ نیست</span></td></tr>
                  <tr><td><b>سیستم‌های عامل</b></td><td><span class="p17-chip">مادهٔ رسمی (ضریب ۵)</span></td><td><span class="p17-chip">مادهٔ رسمی (ضریب ۵)</span></td></tr>
                </tbody>
              </table>
              <div class="p17-foot">قانون طلایی: نام گرایش یا عنوان پژوهشی را به فهرست مواد آزمون کتبی تبدیل نکن؛ امنیت را برای رزومه و مصاحبه آماده کن.</div>
            </div>
            <div class="p17-panel" style="border-top: 4px solid #0d9488">
              <div class="p17-ptitle"><span>چهار لایهٔ مطالعهٔ شبکه برای ۲۳۵۸</span><span class="p17-pill">مسئله‌محور</span></div>
              <div class="p17-stack">
                <div class="p17-step"><b>۱. تأخیر و ساختار لایه‌ای</b><small>محاسبهٔ تأخیر انتقال، انتشار، صف و قطعه‌بندی بسته روی لینک.</small></div>
                <div class="p17-step blue"><b>۲. پیوند داده و دسترسی چندگانه</b><small>کدهای خطا، ALOHA، CSMA/CD و جدول یادگیری سوئیچ.</small></div>
                <div class="p17-step amber"><b>۳. شبکه، CIDR و مسیریابی</b><small>زیرشبکه‌بندی IPv4 و اجرای دستی بلمن-فورد و دایکسترا.</small></div>
                <div class="p17-step"><b>۴. انتقال (TCP/UDP) و کاربرد</b><small>پنجرهٔ لغزان، کنترل جریان، کنترل ازدحام (cwnd)، DNS و HTTP.</small></div>
              </div>
            </div>
          </div>
          <div class="p17-bar">
            <span><b>هشدار برای داوطلب ۲۳۵۴:</b> اگر ارشدت شبکه بوده ولی در ۲۳۵۴ شرکت می‌کنی، شبکه را در برنامهٔ کتبی نگذار.</span>
            <span class="p17-chip">بدون حدس بودجه‌بندی امنیت</span>
          </div>
        </div>`,
        extraCss: SHARED_CSS,
      }),
    },

    // 9. PhD Information Technology Study Guide
    {
      slug: "phd-information-technology-study-guide",
      alt: "نقشهٔ سه‌ستونی مطالعهٔ ۹ درس رسمی مجموعه ۲۳۵۸ دکتری مهندسی فناوری اطلاعات ۱۴۰۶ و کنترل دامنه",
      caption: "دسته‌بندی ۹ عنوان رسمی مجموعهٔ ۲۳۵۸ در سه ستون هم‌افزا به همراه فهرست عنوان‌های قدیمی حذف‌شده از آزمون کتبی ۱۴۰۶.",
      spec: () => baseHtml({
        badge: "راهنمای تخصصی دکتری ۱۴۰۶ · نقشهٔ مطالعهٔ مجموعه ۲۳۵۸ (IT)",
        title: "راهنمای تخصصی فناوری اطلاعات ۱۴۰۶: سه ستون مطالعه در مجموعهٔ ۲۳۵۸",
        subtitle: "ترتیب پیش‌نیاز ۹ عنوان رسمی (مجاز برای تمامی رشته‌ها) و کنترل دامنهٔ عنوان‌های قدیمی",
        source: "دفترچهٔ دکتری ۱۴۰۶ سنجش (مجموعه ۲۳۵۸) و بانک سؤال دفترچه‌های ۱۴۰۳–۱۴۰۵",
        bodyHtml: `<div class="p17-wrap">
          <div class="p17-kpis">
            <div class="p17-kpi"><span>کد مجموعه</span><b>۲۳۵۸ (IT)</b></div>
            <div class="p17-kpi"><span>شرط رشتهٔ ارشد</span><b class="blue">تمامی رشته‌ها</b></div>
            <div class="p17-kpi"><span>ترکیب مواد رسمی</span><b>۱ زبان + ۲ ریاضی + ۶ تخصصی</b></div>
            <div class="p17-kpi"><span>داده‌ساختار (۱۴۰۳–۱۴۰۵)</span><b class="amber">۱۲ تست ثابت سالانه</b></div>
          </div>
          <div class="p17-split" style="grid-template-columns: repeat(3, 1fr)">
            <div class="p17-panel" style="border-top: 4px solid #0d9488">
              <div class="p17-ptitle"><span>ستون ۱ · حل مسئله</span><span class="p17-pill">۲ درس</span></div>
              <div class="p17-stack">
                <div class="p17-step"><b>مبانی کامپیوتر و برنامه‌سازی</b><small>ردگیری کد، بازگشت و حافظه.</small></div>
                <div class="p17-step"><b>داده‌ساختارها و الگوریتم‌ها</b><small>پیچیدگی، ساختار داده و الگوریتم.</small></div>
              </div>
              <div class="p17-foot">پلهٔ شروع برای تغییررشته‌ای‌ها.</div>
            </div>
            <div class="p17-panel" style="border-top: 4px solid #2563eb">
              <div class="p17-ptitle"><span>ستون ۲ · سیستم و داده</span><span class="p17-pill blue">۳ درس</span></div>
              <div class="p17-stack">
                <div class="p17-step blue"><b>سیستم‌های عامل</b><small>فرایند، هم‌روندی و حافظه.</small></div>
                <div class="p17-step blue"><b>شبکه‌های کامپیوتری</b><small>لایه‌بندی، مسیریابی و TCP.</small></div>
                <div class="p17-step blue"><b>طراحی پایگاه داده‌ها</b><small>ER، جبر رابطه‌ای، SQL، B+ و تراکنش.</small></div>
              </div>
            </div>
            <div class="p17-panel" style="border-top: 4px solid #d97706">
              <div class="p17-ptitle"><span>ستون ۳ · مدل‌سازی</span><span class="p17-pill amber">۳ درس + زبان</span></div>
              <div class="p17-stack">
                <div class="p17-step amber"><b>ریاضیات گسسته و آمار و احتمال</b><small>پایهٔ صوری و احتمالاتی (بدون جبر خطی).</small></div>
                <div class="p17-step amber"><b>هوش مصنوعی + زبان انگلیسی</b><small>جست‌وجو و استدلال + زبان پیوستهٔ روزانه.</small></div>
              </div>
            </div>
          </div>
          <div class="p17-bar">
            <span><b>خارج از آزمون کتبی ۲۳۵۸:</b> بازیابی اطلاعات، داده‌کاوی، تجارت الکترونیکی، آموزش الکترونیکی، مدار منطقی، معماری، نظریه و جبر خطی</span>
            <span class="p17-chip rose">حذف از برنامهٔ کتبی</span>
          </div>
        </div>`,
        extraCss: SHARED_CSS,
      }),
    },

    // 10. PhD Computer Science & Bioinformatics Research Path
    {
      slug: "phd-computer-science-research-path",
      alt: "مقایسهٔ دو مسیر مطالعهٔ مستقل مجموعه ۲۲۴۷ دکتری ۱۴۰۶: ترکیب ۱ علوم کامپیوتر و ترکیب ۲ بیوانفورماتیک",
      caption: "نقشهٔ دوگانهٔ مجموعهٔ ۲۲۴۷ (علوم کامپیوتر در ترکیب ۱ و بیوانفورماتیک در ترکیب ۲) با آمار تست‌های ۱۴۰۳ تا ۱۴۰۵ و جداسازی تقویم پژوهشی.",
      spec: () => baseHtml({
        badge: "راهنمای تخصصی دکتری ۱۴۰۶ · دو مسیر مجزای مجموعه ۲۲۴۷",
        title: "مسیر دکتری علوم کامپیوتر و بیوانفورماتیک ۱۴۰۶: دو نقشهٔ مستقل",
        subtitle: "مجموعهٔ ۲۲۴۷ (مجاز برای تمامی رشته‌ها) — تفکیک کامل ترکیب ۱ و ترکیب ۲ + پروندهٔ پژوهشی",
        source: "دفترچهٔ دکتری ۱۴۰۶ سنجش (مجموعه ۲۲۴۷) و بانک سؤال دفترچه‌های ۱۴۰۳–۱۴۰۵",
        bodyHtml: `<div class="p17-wrap">
          <div class="p17-split" style="grid-template-columns: 1.08fr 1fr">
            <div class="p17-panel" style="border-top: 4px solid #0d9488">
              <div class="p17-ptitle"><span>مسیر ۱ · علوم کامپیوتر (ترکیب ۱)</span><span class="p17-pill">گروه‌های ۱ + ۲ + ۳</span></div>
              <div class="p17-stack">
                <div class="p17-step"><b>گروه ۱ (مشترک): زبان انگلیسی</b><small>مطالعهٔ روزانهٔ کوتاه و پیوستهٔ واژگان و درک مطلب.</small></div>
                <div class="p17-step"><b>گروه ۲ (سطح کارشناسی · ۴ عنوان)</b><small>ساختمان داده و الگوریتم · مبانی منطق · مبانی ترکیبیات · جبر خطی عددی</small></div>
                <div class="p17-step blue"><b>گروه ۳ (سطح کارشناسی ارشد · ۱ عنوان)</b><small>نظریه الگوریتم پیشرفته (تصادفی، تقریبی، جریان، NP-کامل)</small></div>
              </div>
              <div class="p17-foot">آمار ۱۴۰۳–۱۴۰۵: ۱۲ تست داده‌ساختار + ۱۰ تست الگوریتم پیشرفته · پوشش همهٔ ۵ ردیف گرایش علوم کامپیوتر.</div>
            </div>
            <div class="p17-panel" style="border-top: 4px solid #2563eb">
              <div class="p17-ptitle"><span>مسیر ۲ · بیوانفورماتیک (ترکیب ۲)</span><span class="p17-pill blue">گروه‌های ۱ + ۴</span></div>
              <div class="p17-stack">
                <div class="p17-step blue"><b>گروه ۱ (مشترک): زبان انگلیسی</b><small>حفظ پیوستگی تمرین متن‌های علمی و دانشگاهی.</small></div>
                <div class="p17-step blue"><b>گروه ۴ (۴ عنوان اختصاصی بیوانفورماتیک)</b><small>زیست‌شناسی سلولی و مولکولی · آمار و احتمال · ساختمان داده و الگوریتم · ریاضیات گسسته</small></div>
                <div class="p17-step amber"><b>بدون گروه‌های ۲ و ۳</b><small>منطق، ترکیبیات، جبر خطی عددی و الگوریتم پیشرفته در ترکیب ۲ نیستند.</small></div>
              </div>
              <div class="p17-foot">آمار ۱۴۰۳–۱۴۰۵: ۱۰ تا ۱۲ تست داده‌ساختار · تعادل میان زیست مولکولی و سه درس محاسباتی کلید موفقیت است.</div>
            </div>
          </div>
          <div class="p17-bar">
            <span><b>یادآوری ۲۲۴۷:</b> شمارهٔ گروه‌های ۱ تا ۴ ضریب عددی نیستند؛ تقویم پژوهش و مصاحبهٔ دانشگاه را جدا از مطالعهٔ کتبی ثبت کن.</span>
            <span class="p17-chip">فصل مشترک: زبان + داده‌ساختار</span>
          </div>
        </div>`,
        extraCss: SHARED_CSS,
      }),
    },
  ];
}
