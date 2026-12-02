// Data-driven Phase 17B bespoke 1200x675 Persian RTL editorial charts for the
// 8 Master's 1406 decision, specialization, scorecard, and university-selection guides.
// Every set code, coefficient, syllabus fact, and 1400-1405 report-card metric is
// verified strictly against Sanjesh 1406 notices, grad-cse.pdf, grad-it.pdf, and live report-card analyses.

const SHARED_CSS = `
  .b-wrap { flex: 1; display: flex; flex-direction: column; gap: 12px; min-height: 0; }
  .b-kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 11px; }
  .b-kpis.k3 { grid-template-columns: repeat(3, 1fr); }
  .b-kpi { background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 13px; padding: 9px 13px; display: flex; flex-direction: column; gap: 3px; }
  .b-kpi span { font-size: 11.5px; font-weight: 700; color: #64748b; }
  .b-kpi b { font-size: 15.5px; font-weight: 900; color: #0f766e; }
  .b-kpi b.blue { color: #1d4ed8; }
  .b-kpi b.amber { color: #b45309; }
  .b-split { display: grid; gap: 15px; flex: 1; min-height: 0; }
  .b-panel { background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 15px; padding: 14px 17px; display: flex; flex-direction: column; min-height: 0; box-shadow: 0 3px 12px rgba(15,23,42,0.04); }
  .b-ptitle { font-size: 14.5px; font-weight: 800; color: #0f172a; margin-bottom: 10px; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .b-pill { font-size: 11.5px; font-weight: 800; padding: 3px 10px; border-radius: 999px; background: #ccfbf1; color: #115e59; white-space: nowrap; }
  .b-pill.blue { background: #dbeafe; color: #1e40af; }
  .b-pill.amber { background: #fef3c7; color: #92400e; }
  .b-pill.rose { background: #ffe4e6; color: #9f1239; }
  .b-tbl { width: 100%; border-collapse: separate; border-spacing: 0; font-size: 12.3px; }
  .b-tbl th { background: #f1f5f9; color: #334155; font-weight: 800; text-align: right; padding: 7px 10px; border-bottom: 1.5px solid #cbd5e1; }
  .b-tbl th:first-child { border-top-right-radius: 9px; }
  .b-tbl th:last-child { border-top-left-radius: 9px; }
  .b-tbl td { padding: 7.5px 10px; border-bottom: 1px solid #e2e8f0; color: #1e293b; font-weight: 600; vertical-align: middle; line-height: 1.4; }
  .b-tbl tr:last-child td { border-bottom: none; }
  .b-chip { display: inline-block; padding: 2px 8px; border-radius: 7px; font-size: 11.6px; font-weight: 800; background: #f0fdfa; color: #0f766e; border: 1px solid #99f6e4; white-space: nowrap; }
  .b-chip.blue { background: #eff6ff; color: #1d4ed8; border-color: #bfdbfe; }
  .b-chip.amber { background: #fffbeb; color: #b45309; border-color: #fde68a; }
  .b-chip.rose { background: #fff1f2; color: #be123c; border-color: #fecdd3; }
  .b-chip.slate { background: #f1f5f9; color: #475569; border-color: #cbd5e1; }
  .b-step { background: #f8fafc; border: 1px solid #e2e8f0; border-right: 4px solid #0d9488; border-radius: 10px; padding: 9px 12px; display: flex; flex-direction: column; gap: 3px; }
  .b-step.blue { border-right-color: #2563eb; background: #f8fbff; }
  .b-step.amber { border-right-color: #d97706; background: #fffdf7; }
  .b-step.rose { border-right-color: #e11d48; background: #fff8f9; }
  .b-step b { font-size: 12.8px; font-weight: 800; color: #0f172a; }
  .b-step small { font-size: 11.5px; font-weight: 600; color: #475569; line-height: 1.42; }
  .b-stack { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 9px; }
  .b-foot { margin-top: auto; padding-top: 8px; border-top: 1px dashed #cbd5e1; font-size: 11.7px; font-weight: 700; color: #475569; }
  .b-bar { background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 9px 15px; display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 12px; font-weight: 600; color: #334155; }
`;

export function buildPhase17bCharts({ baseHtml }) {
  return [
    // 1. Computer vs IT vs CS Comparison
    {
      slug: "computer-it-cs-comparison",
      alt: "جدول مقایسهٔ سه مجموعه ارشد مهندسی کامپیوتر (۱۲۷۷)، فناوری اطلاعات (۱۲۷۶) و علوم کامپیوتر (۱۲۰۹) در کنکور ۱۴۰۶",
      caption: "مقایسهٔ ساختاری مواد رسمی، ضرایب، عمق ریاضی و تفاوت دروس اختصاصی در سه مجموعهٔ ۱۲۷۷، ۱۲۷۶ و ۱۲۰۹ کنکور کارشناسی ارشد ۱۴۰۶.",
      spec: () => baseHtml({
        badge: "انتخاب مسیر ارشد ۱۴۰۶ · مقایسهٔ ۱۲۷۷، ۱۲۷۶ و ۱۲۰۹",
        title: "مهندسی کامپیوتر، فناوری اطلاعات یا علوم کامپیوتر؟ مقایسهٔ ۱۴۰۶",
        subtitle: "مقایسهٔ مستقیم ساختار مواد رسمی، ضرایب و جنس مسئله‌های سه مجموعهٔ کامپیوتر در کنکور ارشد ۱۴۰۶",
        source: "اطلاعیهٔ مجموعه‌های امتحانی کارشناسی ارشد ۱۴۰۶ سنجش و سرفصل‌های مرجع grad-cse.pdf و grad-it.pdf",
        bodyHtml: `<div class="b-wrap">
          <div class="b-split" style="grid-template-columns: repeat(3, 1fr)">
            <div class="b-panel" style="border-top: 4px solid #0d9488">
              <div class="b-ptitle"><span>مهندسی و علم کامپیوتر</span><span class="b-pill">کد ۱۲۷۷</span></div>
              <div class="b-stack">
                <div class="b-step"><b>زبان (ضریب ۱) + ریاضی (ضریب ۲)</b><small>گسسته · آمار و احتمال مهندسی · جبر خطی (حذف ریاضی عمومی)</small></div>
                <div class="b-step"><b>تخصصی یکپارچه (ضریب ۴ · ۷ درس)</b><small>برنامه‌سازی · مدار منطقی · معماری · داده‌ساختار و الگوریتم · نظریه · سیستم‌عامل · هوش مصنوعی</small></div>
                <div class="b-step blue"><b>مزیت و نقطهٔ تمایز</b><small>بیشترین تنوع گرایش و دانشگاه (هوش، نرم‌افزار، معماری، شبکه، امنیت)؛ بدون شبکه و پایگاه داده در آزمون ۱۴۰۶.</small></div>
              </div>
            </div>
            <div class="b-panel" style="border-top: 4px solid #2563eb">
              <div class="b-ptitle"><span>مهندسی فناوری اطلاعات</span><span class="b-pill blue">کد ۱۲۷۶</span></div>
              <div class="b-stack">
                <div class="b-step blue"><b>زبان (ضریب ۱) + ریاضی (ضریب ۲)</b><small>گسسته · آمار و احتمال مهندسی (بدون ریاضی عمومی و جبر خطی)</small></div>
                <div class="b-step blue"><b>تخصصی یکپارچه (ضریب ۴ · ۶ درس)</b><small>برنامه‌سازی · داده‌ساختار و الگوریتم · سیستم‌عامل · شبکه‌های کامپیوتری · طراحی پایگاه داده‌ها · هوش مصنوعی</small></div>
                <div class="b-step amber"><b>مزیت و نقطهٔ تمایز</b><small>حضور مستقیم شبکه و پایگاه داده؛ بدون مدار منطقی، معماری، نظریهٔ زبان‌ها و عنوان‌های مدیریتی قدیمی.</small></div>
              </div>
            </div>
            <div class="b-panel" style="border-top: 4px solid #d97706">
              <div class="b-ptitle"><span>علوم کامپیوتر</span><span class="b-pill amber">کد ۱۲۰۹</span></div>
              <div class="b-stack">
                <div class="b-step amber"><b>پنج گروه درسی در ۲ کد ضریب</b><small>زبان (۲) · پایهٔ ریاضی ۶ درس (۳) · ساختمان داده، الگوریتم و نظریهٔ محاسبه (۴)</small></div>
                <div class="b-step amber"><b>تفاوت کلیدی کد ۱ و کد ۲</b><small>کد ۱: منطق (۲) + گسسته (۲) · کد ۲: منطق (۰) + گسسته و ترکیبات (۴؛ سهم ۳۱٪)</small></div>
                <div class="b-step"><b>مزیت و نقطهٔ تمایز</b><small>مناسب علاقه‌مندان به اثبات، ریاضیات، الگوریتم و محاسبات علمی؛ بدون دروس سخت‌افزاری و سیستمی.</small></div>
              </div>
            </div>
          </div>
          <div class="b-bar">
            <span><b>فصل مشترک ۱۲۷۷ و ۱۲۷۶:</b> زبان، گسسته، آمار و احتمال، برنامه‌سازی، داده‌ساختار و الگوریتم، سیستم‌عامل و هوش مصنوعی</span>
            <span class="b-chip">انتخاب بر پایهٔ مواد + مسئله</span>
          </div>
        </div>`,
        extraCss: SHARED_CSS,
      }),
    },

    // 2. Computer Engineering Master Specializations
    {
      slug: "computer-engineering-master-specializations",
      alt: "مقایسهٔ ۶ گرایش اصلی ارشد مهندسی کامپیوتر (۱۲۷۷): کانون مسائل و رقابت ورودی کارنامه‌های ۱۴۰۰ تا ۱۴۰۴",
      caption: "نمای کلی شش خانوادهٔ گرایشی ارشد مهندسی کامپیوتر همراه با میانهٔ رتبه‌های روزانه در دانشگاه‌های نمونه و چهار محور انتخاب گرایش.",
      spec: () => baseHtml({
        badge: "شناخت گرایش · ارشد مهندسی کامپیوتر (۱۲۷۷)",
        title: "مقایسهٔ گرایش‌های ارشد مهندسی کامپیوتر: از مسئله تا رقابت ورودی",
        subtitle: "کانون درسی و پژوهشی ۶ خانوادهٔ گرایشی + چهار معیار تصمیم برای مقایسه درون هر دانشگاه",
        source: "سرفصل مرجع grad-cse.pdf و تحلیل ۷۱۲ کارنامهٔ قبولی روزانهٔ ۱۴۰۰–۱۴۰۴ کنکور کامپیوتر",
        bodyHtml: `<div class="b-wrap">
          <div class="b-split" style="grid-template-columns: 1.48fr 1fr">
            <div class="b-panel">
              <div class="b-ptitle"><span>گرایش‌های اصلی ارشد مهندسی کامپیوتر</span><span class="b-pill">نمونهٔ رقابت ۱۴۰۰–۱۴۰۴</span></div>
              <table class="b-tbl">
                <thead><tr><th>گرایش</th><th>کانون مسئله و پژوهش</th><th>شدت رقابت ورودی (میانهٔ روزانه)</th></tr></thead>
                <tbody>
                  <tr><td><span class="b-chip">هوش مصنوعی</span></td><td>یادگیری ماشین، بینایی، NLP و استدلال</td><td>بالاترین رقابت (شریف ~۱۵، تهران ~۴۲، امیرکبیر ~۹۶)</td></tr>
                  <tr><td><span class="b-chip blue">نرم‌افزار</span></td><td>سامانه‌های مقیاس‌پذیر، توزیع‌شده و آزمون</td><td>دومین پرتقاضا (شریف ~۴۱، تهران ~۹۶، امیرکبیر ~۱۳۸)</td></tr>
                  <tr><td><span class="b-chip">شبکه‌های کامپیوتری</span></td><td>زیرساخت شبکه، کلود، IoT و SDN</td><td>متعادل در دانشگاه‌های برتر و مراکز استان</td></tr>
                  <tr><td><span class="b-chip amber">معماری سیستم‌ها</span></td><td>پردازنده، FPGA، نهفته و شتاب‌دهنده</td><td>در دسترس‌تر در همان دانشگاه (شریف ~۱۱۹، امیرکبیر ~۲۵۷)</td></tr>
                  <tr><td><span class="b-chip rose">رایانش امن</span></td><td>رمزنگاری، امنیت سیستم و تحلیل بدافزار</td><td>طیف گسترده از دانشگاه‌های تهران تا مراکز استان</td></tr>
                  <tr><td><span class="b-chip slate">الگوریتم / علم داده</span></td><td>الگوریتم، پیچیدگی و کلان‌داده</td><td>ظرفیت محدود در دانشگاه‌های منتخب (الگوریتم تهران ~۱۸۴)</td></tr>
                </tbody>
              </table>
            </div>
            <div class="b-panel">
              <div class="b-ptitle"><span>چهار محور ارزیابی قبل از انتخاب</span><span class="b-pill blue">فراتر از عنوان</span></div>
              <div class="b-stack">
                <div class="b-step"><b>۱. هستهٔ درسی واقعی</b><small>چارت اجباری و جبرانی هر گرایش در دانشگاه مقصد را دقیق ببین.</small></div>
                <div class="b-step blue"><b>۲. استادان فعال ۲ سال اخیر</b><small>دو استاد هم‌راستا از عنوان پرزرق‌وبرق گرایش مهم‌ترند.</small></div>
                <div class="b-step amber"><b>۳. موضوع پایان‌نامه‌های اخیر</b><small>نظری، داده‌محور یا سیستمی بودن پژوهش واقعی گروه را بسنج.</small></div>
                <div class="b-step"><b>۴. انعطاف دروس انتخابی</b><small>امکان برداشتن واحد یا استاد راهنما از گرایش‌های هم‌جوار.</small></div>
              </div>
            </div>
          </div>
          <div class="b-bar">
            <span><b>یادآوری مهم:</b> رتبه‌های میانهٔ بالا صرفاً شدت رقابت ورود در کارنامه‌های منتشرشده را نشان می‌دهند، نه برتری علمی یک گرایش.</span>
            <span class="b-chip">۱۲۷۷ ۱۴۰۶: تخصصی یکپارچه ضریب ۴</span>
          </div>
        </div>`,
        extraCss: SHARED_CSS,
      }),
    },

    // 3. Information Technology Specializations & Careers
    {
      slug: "information-technology-specializations-careers",
      alt: "تفکیک سه خانوادهٔ مسئله در گرایش‌های ارشد مهندسی فناوری اطلاعات (۱۲۷۶) و ساختار ۹ درس رسمی ۱۴۰۶",
      caption: "ساختار دو‌لایهٔ ارشد فناوری اطلاعات (لایهٔ فنی در برابر لایهٔ سازمانی)، سه خانوادهٔ مسئله و جدول ۹ عنوان رسمی آزمون ۱۴۰۶ مجموعهٔ ۱۲۷۶.",
      spec: () => baseHtml({
        badge: "شناخت گرایش · ارشد مهندسی فناوری اطلاعات (۱۲۷۶)",
        title: "گرایش‌ها و مسیرهای ارشد فناوری اطلاعات: لایهٔ فنی در برابر سازمانی",
        subtitle: "سه خانوادهٔ اصلی مسئله در سرفصل مرجع IT + مواد کاملاً فنی آزمون کارشناسی ارشد ۱۴۰۶ (۱۲۷۶)",
        source: "سرفصل مرجع grad-it.pdf و اطلاعیهٔ مجموعه‌های امتحانی کارشناسی ارشد ۱۴۰۶ سنجش",
        bodyHtml: `<div class="b-wrap">
          <div class="b-split" style="grid-template-columns: repeat(3, 1fr)">
            <div class="b-panel" style="border-top: 4px solid #0d9488">
              <div class="b-ptitle"><span>۱. زیرساخت و امنیت</span><span class="b-pill">لایهٔ فنی</span></div>
              <div class="b-stack">
                <div class="b-step"><b>پرسش محوری</b><small>سامانه چگونه پایدار، مقیاس‌پذیر و در برابر نفوذ امن می‌ماند؟</small></div>
                <div class="b-step blue"><b>شاهد درسی دانشگاه</b><small>شبکه‌های پیشرفته، امنیت اطلاعات، رایانش ابری و سیستم‌های توزیع‌شده.</small></div>
              </div>
              <div class="b-foot">مسیر نزدیک: شبکه، کلود، DevOps و امنیت.</div>
            </div>
            <div class="b-panel" style="border-top: 4px solid #2563eb">
              <div class="b-ptitle"><span>۲. داده و اطلاعات</span><span class="b-pill blue">لایهٔ فنی-تحلیلی</span></div>
              <div class="b-stack">
                <div class="b-step blue"><b>پرسش محوری</b><small>داده چگونه ذخیره، بازیابی، مدل‌سازی و به تصمیم تبدیل می‌شود؟</small></div>
                <div class="b-step"><b>شاهد درسی دانشگاه</b><small>طراحی پایگاه داده، بازیابی اطلاعات، داده‌کاوی و سامانه‌های هوشمند.</small></div>
              </div>
              <div class="b-foot">مسیر نزدیک: مهندسی داده، تحلیل و BI.</div>
            </div>
            <div class="b-panel" style="border-top: 4px solid #d97706">
              <div class="b-ptitle"><span>۳. خدمات و سازمان</span><span class="b-pill amber">لایهٔ سازمانی</span></div>
              <div class="b-stack">
                <div class="b-step amber"><b>پرسش محوری</b><small>فناوری چگونه فرایند سازمانی و تجربهٔ خدمت را بازطراحی می‌کند؟</small></div>
                <div class="b-step amber"><b>شاهد درسی دانشگاه</b><small>معماری سازمانی، تجارت الکترونیکی، مدیریت خدمات و حاکمیت IT.</small></div>
              </div>
              <div class="b-foot">مسیر نزدیک: تحلیل سیستم و مدیریت محصول.</div>
            </div>
          </div>
          <div class="b-bar">
            <span><b>آزمون کتبی ۱۴۰۶ (مجموعهٔ ۱۲۷۶):</b> زبان (۱) · گسسته و آمار و احتمال (۲) · برنامه‌سازی، داده‌ساختار، سیستم‌عامل، شبکه، پایگاه داده و هوش (۴)</span>
            <span class="b-chip blue">حذف دروس مدیریتی از آزمون ۱۴۰۶</span>
          </div>
        </div>`,
        extraCss: SHARED_CSS,
      }),
    },

    // 4. Computer Science Specializations & Research
    {
      slug: "computer-science-specializations-research",
      alt: "وزن پنج گروه درسی دو کد ضریب ارشد علوم کامپیوتر (۱۲۰۹) در ۱۴۰۶ و سه شاخهٔ پژوهشی علوم کامپیوتر",
      caption: "مقایسهٔ سهم درصدی پنج گروه درسی در کد ضریب ۱ و کد ضریب ۲ مجموعهٔ ۱۲۰۹ همراه با سه شاخهٔ پژوهشی نظریه، الگوریتم و محاسبات علمی.",
      spec: () => baseHtml({
        badge: "شناخت گرایش و پژوهش · ارشد علوم کامپیوتر (۱۲۰۹)",
        title: "ارشد علوم کامپیوتر ۱۴۰۶: دو کد ضریب ۱۲۰۹ و سه شاخهٔ پژوهشی",
        subtitle: "وزن واقعی گروه‌های درسی در کد ۱ و کد ۲ + چارچوب شناخت مسئله و ارزیابی گروه پژوهشی",
        source: "اطلاعیهٔ کارشناسی ارشد ۱۴۰۶ سنجش (مجموعه ۱۲۰۹)، grad-cse.pdf و رکورد کتابخانهٔ دانشگاه شریف",
        bodyHtml: `<div class="b-wrap">
          <div class="b-split" style="grid-template-columns: 1.32fr 1fr">
            <div class="b-panel" style="border-top: 4px solid #0d9488">
              <div class="b-ptitle"><span>وزن ۵ گروه درسی مجموعهٔ ۱۲۰۹ در ۱۴۰۶</span><span class="b-pill">دو کد ضریب</span></div>
              <table class="b-tbl">
                <thead><tr><th>گروه درسی</th><th>کد ضریب ۱</th><th>کد ضریب ۲</th></tr></thead>
                <tbody>
                  <tr><td><b>۱. زبان عمومی و تخصصی</b></td><td>ضریب ۲ (۱۵٪)</td><td>ضریب ۲ (۱۵٪)</td></tr>
                  <tr><td><b>۲. دروس پایهٔ ریاضی (۶ درس)</b></td><td>ضریب ۳ (۲۳٪)</td><td>ضریب ۳ (۲۳٪)</td></tr>
                  <tr style="background:#f0fdfa"><td><b>۳. ساختمان داده، الگوریتم، نظریهٔ محاسبه</b></td><td><span class="b-chip">ضریب ۴ (۳۱٪)</span></td><td><span class="b-chip">ضریب ۴ (۳۱٪)</span></td></tr>
                  <tr><td><b>۴. مبانی منطق و نظریهٔ مجموعه‌ها</b></td><td>ضریب ۲ (۱۵٪)</td><td><span class="b-chip slate">ضریب ۰</span></td></tr>
                  <tr><td><b>۵. ریاضیات گسسته و مبانی ترکیبات</b></td><td>ضریب ۲ (۱۵٪)</td><td><span class="b-chip blue">ضریب ۴ (۳۱٪)</span></td></tr>
                </tbody>
              </table>
              <div class="b-foot">در کد ۲، دو گروه الگوریتم/نظریه و گسسته/ترکیبات روی هم حدود ۶۲٪ وزن آزمون را می‌سازند.</div>
            </div>
            <div class="b-panel" style="border-top: 4px solid #2563eb">
              <div class="b-ptitle"><span>سه شاخهٔ پژوهشی علوم کامپیوتر</span><span class="b-pill blue">بر پایهٔ نوع مسئله</span></div>
              <div class="b-stack">
                <div class="b-step"><b>۱. نظریهٔ محاسبه و منطق</b><small>مرز تصمیم‌پذیری، منطق‌های صوری، راستی‌آزمایی و پیچیدگی.</small></div>
                <div class="b-step blue"><b>۲. الگوریتم و بهینه‌سازی</b><small>الگوریتم‌های دقیق، تقریبی، تصادفی و بهینه‌سازی شبکه و گراف.</small></div>
                <div class="b-step amber"><b>۳. محاسبات علمی، داده و هوش</b><small>آنالیز عددی، مدل‌های آماری، یادگیری ماشین و محاسبات نرم.</small></div>
              </div>
              <div class="b-foot">خودسنجی پیش از انتخاب: یک اثبات کوتاه + یک طراحی الگوریتم + یک تمرین جبر/احتمال.</div>
            </div>
          </div>
        </div>`,
        extraCss: SHARED_CSS,
      }),
    },

    // 5. How to Read Master Scorecard
    {
      slug: "how-to-read-master-scorecard",
      alt: "چک‌لیست پنج‌لایهٔ خواندن کارنامهٔ کنکور ارشد کامپیوتر و چهار شرط مقایسهٔ سالم دو کارنامه",
      caption: "پنج لایهٔ اطلاعاتی کارنامهٔ اولیهٔ ارشد (هویت، درصد خام، تراز و معدل، رتبه در سهمیه و وضعیت مجاز بودن) و چهار شرط مقایسهٔ درست.",
      spec: () => baseHtml({
        badge: "راهنمای کارنامه · کنکور کارشناسی ارشد کامپیوتر",
        title: "کارنامهٔ کنکور ارشد را چگونه درست بخوانیم؟ (۵ لایه و ۴ شرط مقایسه)",
        subtitle: "تفکیک درصد خام، اثر حذفی‌ها و معدل (۰٫۶–۰٫۹٪)، تراز، رتبه در سهمیه و ستون مجاز بودن",
        source: "ساختار کارنامهٔ سازمان سنجش و تحلیل ۱٬۵۶۰ کارنامهٔ واقعی ۱۴۰۰–۱۴۰۵ در کنکور کامپیوتر",
        bodyHtml: `<div class="b-wrap">
          <div class="b-split" style="grid-template-columns: 1.4fr 1fr">
            <div class="b-panel">
              <div class="b-ptitle"><span>پنج لایهٔ کارنامهٔ اولیهٔ کارشناسی ارشد</span><span class="b-pill">خوانش مرحله‌ای</span></div>
              <table class="b-tbl">
                <thead><tr><th>لایه</th><th>پرسش کلیدی</th><th>تلهٔ رایج</th></tr></thead>
                <tbody>
                  <tr><td><span class="b-chip">۱. هویت آزمون</span></td><td>سال، کد مجموعه و کد ضریب؟</td><td>مقایسهٔ کد ضریب‌های متفاوت</td></tr>
                  <tr><td><span class="b-chip blue">۲. درصد خام</span></td><td>چند درست/غلط و سؤال حذفی؟</td><td>فراموشی نمرهٔ منفی و حذفی‌ها</td></tr>
                  <tr><td><span class="b-chip">۳. تراز و معدل</span></td><td>نمرهٔ کل و صحت ثبت معدل؟</td><td>مقایسهٔ درصد خام به‌جای تراز</td></tr>
                  <tr><td><span class="b-chip amber">۴. رتبهٔ سهمیه</span></td><td>رتبه در سهمیه در برابر رتبهٔ کل؟</td><td>خلط رتبهٔ ۵٪ با سهمیهٔ آزاد</td></tr>
                  <tr><td><span class="b-chip slate">۵. مجاز بودن</span></td><td>مجاز در روزانه، شبانه یا آزاد؟</td><td>تعبیر «مجاز» به‌معنای قبولی</td></tr>
                </tbody>
              </table>
            </div>
            <div class="b-panel">
              <div class="b-ptitle"><span>چهار شرط مقایسهٔ سالم دو کارنامه</span><span class="b-pill blue">پرهیز از خطا</span></div>
              <div class="b-stack">
                <div class="b-step"><b>۱. یکسان بودن سال و ساختار آزمون</b><small>۴۰٪ در سال سخت ۱۴۰۱ با ۴۰٪ در سال ۱۴۰۴ کاملاً متفاوت است.</small></div>
                <div class="b-step blue"><b>۲. یکسان بودن کد مجموعه و کد ضریب</b><small>مقایسهٔ دو کد ضریب یا دو مجموعهٔ متفاوت بی‌اعتبار است.</small></div>
                <div class="b-step amber"><b>۳. تفکیک کامل سهمیه</b><small>سهمیهٔ آزاد و سهمیهٔ ۵٪ دو توزیع کاملاً مجزا دارند.</small></div>
                <div class="b-step rose"><b>۴. نگاه به بازه به‌جای تک‌کارنامه</b><small>اثر هر ۱ نمره معدل حدود ۰٫۶ تا ۰٫۹٪ وزنی بوده؛ چارک ۱ تا ۳ را ببین.</small></div>
              </div>
            </div>
          </div>
          <div class="b-bar">
            <span><b>فرمول درصد خام سنجش:</b> (۳ × درست − غلط) ÷ (۳ × کل سؤالات مؤثر پس از حذفی) × ۱۰۰</span>
            <span class="b-chip">ملاک نهایی: راهنمای کارنامهٔ همان سال</span>
          </div>
        </div>`,
        extraCss: SHARED_CSS,
      }),
    },

    // 6. Percent-Rank Scenarios
    {
      slug: "percent-rank-scenarios",
      alt: "نمودار نوسان ۱۶ درصدی میانگین وزنی لازم برای رتبه‌های ۱۰، ۳۰، ۱۰۰ و ۳۰۰ در شش سال ۱۴۰۰ تا ۱۴۰۵ و مدل سه سناریو",
      caption: "مقایسهٔ واقعی میانگین وزنی لازم برای یک رتبهٔ ثابت در سال سخت ۱۴۰۱، میانی ۱۴۰۳ و سال‌های ۱۴۰۴–۱۴۰۵ به همراه چارچوب سه سناریوی تحلیلی.",
      spec: () => baseHtml({
        badge: "تحلیل بازه‌ای درصد و رتبه · بر پایهٔ ۱٬۵۶۰ کارنامه (۱۴۰۰–۱۴۰۵)",
        title: "سناریوهای درصد و رتبه: چرا تک‌عدد شکست می‌خورد؟",
        subtitle: "نوسان ۱۴ تا ۱۷ واحد درصدی برای یک رتبهٔ ثابت بین ۱۴۰۱ تا ۱۴۰۵ + چارچوب سه سناریوی تصمیم",
        source: "تحلیل ۱٬۵۶۰ کارنامهٔ واقعی ارشد مهندسی کامپیوتر (۱۴۰۰–۱۴۰۵) در کنکور کامپیوتر",
        bodyHtml: `<div class="b-wrap">
          <div class="b-split" style="grid-template-columns: 1.32fr 1fr">
            <div class="b-panel" style="border-top: 4px solid #0d9488">
              <div class="b-ptitle"><span>میانگین وزنی لازم برای رتبهٔ ثابت (۱۴۰۰ تا ۱۴۰۵)</span><span class="b-pill rose">نوسان تا ۱۷٪</span></div>
              <table class="b-tbl">
                <thead><tr><th>رتبهٔ شاخص</th><th>سال سخت (۱۴۰۱)</th><th>میانی (۱۴۰۳)</th><th>کف بالا (۱۴۰۴–۱۴۰۵)</th><th>دامنه</th></tr></thead>
                <tbody>
                  <tr><td><b>رتبهٔ ۱۰</b></td><td>۴۲٪</td><td>۴۷٪</td><td>۵۵ تا ۵۹٪</td><td><span class="b-chip rose">۱۷٪</span></td></tr>
                  <tr><td><b>رتبهٔ ۳۰</b></td><td>۳۶٪</td><td>۴۲٪</td><td>۵۱ تا ۵۲٪</td><td><span class="b-chip amber">۱۶٪</span></td></tr>
                  <tr style="background:#f0fdfa"><td><b>رتبهٔ ۱۰۰</b></td><td><b>۲۷٪</b></td><td><b>۳۵٪</b></td><td><b>۴۳٪</b></td><td><span class="b-chip">۱۶٪</span></td></tr>
                  <tr><td><b>رتبهٔ ۳۰۰</b></td><td>۲۰٪</td><td>۲۵٪</td><td>۳۲ تا ۳۴٪</td><td><span class="b-chip blue">۱۴٪</span></td></tr>
                </tbody>
              </table>
              <div class="b-foot">نمونه: میانگین وزنی ۳۵٪ در سال ۱۴۰۱ نزدیک رتبهٔ ۳۰ بود، اما در ۱۴۰۴–۱۴۰۵ نزدیک رتبهٔ ۳۰۰ قرار گرفت!</div>
            </div>
            <div class="b-panel" style="border-top: 4px solid #2563eb">
              <div class="b-ptitle"><span>سه سناریو به‌جای پیش‌بینی تک‌عددی</span><span class="b-pill blue">مدیریت ریسک</span></div>
              <div class="b-stack">
                <div class="b-step rose"><b>۱. سناریوی محافظه‌کارانه (شبیه ۱۴۰۴–۱۴۰۵)</b><small>کف ایمن هدف‌گذاری مطالعه و انتخاب‌های مطمئن پایین فرم.</small></div>
                <div class="b-step"><b>۲. سناریوی میانه (مرکز چند سال)</b><small>مبنای اصلی وزن‌دهی انتخاب‌های واقع‌بینانهٔ میانهٔ فرم.</small></div>
                <div class="b-step blue"><b>۳. سناریوی خوش‌بینانه (شبیه ۱۴۰۱–۱۴۰۳)</b><small>شناخت سقف نمونه برای کدهای رؤیایی بالای فرم؛ نه تضمین قبولی.</small></div>
              </div>
              <div class="b-foot">چهار شرط قرارداد داده: تفکیک سال، کد ضریب، سهمیه و نمایش حجم نمونه.</div>
            </div>
          </div>
        </div>`,
        extraCss: SHARED_CSS,
      }),
    },

    // 7. Compare Computer Universities
    {
      slug: "compare-computer-universities",
      alt: "ماتریس شش‌معیارهٔ مقایسهٔ دانشگاه‌های ارشد کامپیوتر و تفکیک رقابت ورودی از تناسب آموزشی",
      caption: "شش معیار قابل راستی‌آزمایی برای مقایسهٔ دانشگاه‌های کامپیوتر (چارت، استاد، دروس ارائه‌شده، آزمایشگاه، شهر و دوره) و نقشهٔ وزن‌دهی شخصی.",
      spec: () => baseHtml({
        badge: "مقایسهٔ مستند دانشگاه‌ها · بدون رتبه‌بندی نمایشی",
        title: "ماتریس ۶ معیاره برای مقایسهٔ دانشگاه‌های ارشد کامپیوتر",
        subtitle: "چگونه «شدت رقابت ورودی» را از «تناسب واقعی چارت، استاد، آزمایشگاه و هزینه» جدا کنیم",
        source: "سرفصل‌های مرجع grad-cse.pdf و grad-it.pdf و تحلیل ۷۱۲ کارنامهٔ روزانهٔ ۱۴۰۰–۱۴۰۴",
        bodyHtml: `<div class="b-wrap">
          <div class="b-split" style="grid-template-columns: 1.45fr 1fr">
            <div class="b-panel">
              <div class="b-ptitle"><span>شش معیار قابل راستی‌آزمایی در ماتریس شخصی</span><span class="b-pill">با URL و تاریخ</span></div>
              <table class="b-tbl">
                <thead><tr><th>معیار</th><th>منبع معتبر بررسی</th><th>علامت خطر</th></tr></thead>
                <tbody>
                  <tr><td><b>۱. چارت رسمی</b></td><td>سایت دانشکده و سرفصل گرایش</td><td>فهرست قدیمی بدون تاریخ</td></tr>
                  <tr><td><b>۲. استادان فعال</b></td><td>گوگل‌اسکالر و پایان‌نامه‌های ۲ سال اخیر</td><td>اتکا به شهرت ۱۰ سال قبل</td></tr>
                  <tr><td><b>۳. دروس ارائه‌شده</b></td><td>برنامهٔ کلاسی ۲ تا ۳ ترم اخیر</td><td>فرض ارائهٔ همهٔ انتخابی‌ها</td></tr>
                  <tr><td><b>۴. آزمایشگاه</b></td><td>سایت آزمایشگاه و خروجی واقعی</td><td>قضاوت صرف از روی نام کلی</td></tr>
                  <tr><td><b>۵. شهر و هزینه</b></td><td>برآورد مسکن، رفت‌وآمد و شغل</td><td>نادیده گرفتن فرسایش مسیر</td></tr>
                  <tr><td><b>۶. نوع دوره</b></td><td>دفترچهٔ رسمی (روزانه/شبانه/پردیس)</td><td>خلط شرایط خوابگاه و شهریه</td></tr>
                </tbody>
              </table>
            </div>
            <div class="b-panel">
              <div class="b-ptitle"><span>روش وزن‌دهی بی‌سوگیری</span><span class="b-pill blue">قبل از امتیازدهی</span></div>
              <div class="b-stack">
                <div class="b-step"><b>گام ۱: تعیین سه شرط غیرقابل‌مذاکره</b><small>مثلاً سقف شهریه، شهر مجاز، یا وجود دست‌کم ۲ استاد هم‌راستا.</small></div>
                <div class="b-step blue"><b>گام ۲: قفل کردن وزن معیارها (جمع ۱۰۰)</b><small>وزن پژوهش/استاد در برابر شهر/هزینه را پیش از دیدن امتیازها ثبت کن.</small></div>
                <div class="b-step amber"><b>گام ۳: برچسب «نامشخص» به‌جای صفر</b><small>اطلاعات ناقص را صفر نگذار؛ با پرسش از دانشجویان فعلی کاملش کن.</small></div>
                <div class="b-step"><b>گام ۴: تفکیک رقابت از کیفیت</b><small>رتبهٔ میانهٔ ورودی فقط شانس قبولی را نشان می‌دهد، نه بهترین تناسب شخصی.</small></div>
              </div>
            </div>
          </div>
        </div>`,
        extraCss: SHARED_CSS,
      }),
    },

    // 8. Master Field Selection Guide
    {
      slug: "master-field-selection-guide",
      alt: "فرایند سه‌فهرستی انتخاب‌رشتهٔ ارشد کامپیوتر ۱۴۰۶، رفع پنج خطای پرهزینه و آزمون زوجی ترتیب نهایی",
      caption: "معماری فرم انتخاب‌رشتهٔ ارشد کامپیوتر: تفکیک ترجیح واقعی، شرایط دفترچه و بازه‌های ریسک، همراه با ۵ خطای رایج و آزمون زوجی.",
      spec: () => baseHtml({
        badge: "انتخاب‌رشتهٔ ارشد کامپیوتر ۱۴۰۶ · فرایند گام‌به‌گام",
        title: "اصول انتخاب‌رشتهٔ ارشد کامپیوتر: ۳ فهرست و ۵ خطای پرهزینه",
        subtitle: "تبدیل کارنامه و علاقهٔ واقعی به ترتیب انتخاب منطقی با آزمون زوجی (Pairwise Check)",
        source: "ضوابط دفترچهٔ انتخاب‌رشتهٔ سازمان سنجش و تحلیل کارنامه‌های واقعی کنکور کامپیوتر",
        bodyHtml: `<div class="b-wrap">
          <div class="b-kpis k3">
            <div class="b-kpi"><span>فهرست ۱ · ترجیح خالص</span><b>اگر همه قبول شوند کدام اول است؟</b></div>
            <div class="b-kpi"><span>فهرست ۲ · فیلتر شرایط</span><b class="blue">مجاز بودن، شهریه و حذف ناخواسته‌ها</b></div>
            <div class="b-kpi"><span>فهرست ۳ · تعادل ریسک</span><b class="amber">خوش‌بینانه + واقع‌بینانه + ایمن</b></div>
          </div>
          <div class="b-split" style="grid-template-columns: 1.45fr 1fr">
            <div class="b-panel">
              <div class="b-ptitle"><span>پنج خطای پرهزینه و اصلاح فوری آن‌ها</span><span class="b-pill rose">قبل از ثبت نهایی</span></div>
              <table class="b-tbl">
                <thead><tr><th>خطای رایج</th><th>اصلاح عملی</th></tr></thead>
                <tbody>
                  <tr><td>مرتب‌سازی فقط بر اساس رتبهٔ قبولی پارسال</td><td>ملاک ترتیب: ترجیح واقعی (گرایش، استاد، شهر و هزینه)</td></tr>
                  <tr><td>حذف انتخاب محبوب به‌خاطر تخمین بدبینانه</td><td>حفظ چند کد خوش‌بینانه در بالای فرم بدون تنگ کردن کد ایمن</td></tr>
                  <tr><td>تکیه بر یک تک‌کارنامهٔ پراکنده</td><td>بررسی بازهٔ چند کارنامه (چارک ۱ تا ۳) هم‌سهمیه و هم‌کد</td></tr>
                  <tr><td>پر کردن فرم با کدهای روزانهٔ ناخواسته</td><td>وارد نکردن هیچ کدی که در صورت قبولی حاضر به رفتن نیستی</td></tr>
                  <tr><td>استفاده از کدهای دفترچهٔ سال گذشته</td><td>کنترل کد رشته‌محل با آخرین نسخه و اصلاحیه‌های همان سال</td></tr>
                </tbody>
              </table>
            </div>
            <div class="b-panel" style="border-top: 4px solid #0d9488">
              <div class="b-ptitle"><span>آزمون زوجی (Pairwise Check)</span><span class="b-pill">کنترل نهایی</span></div>
              <div class="b-stack">
                <div class="b-step"><b>۱. بررسی جفت‌به‌جفت از ۱ تا آخر</b><small>برای هر دو انتخاب متوالی بپرس: اگر هر دو قبول شوند، واقعاً اولی را می‌روم؟</small></div>
                <div class="b-step blue"><b>۲. جایگزینی شبانه در جای واقعی خودش</b><small>اگر شبانهٔ A را به روزانهٔ B ترجیح می‌دهی و توان شهریه داری، بالاتر بگذار.</small></div>
                <div class="b-step amber"><b>۳. ثبت زودهنگام و ذخیرهٔ رسید ۱۵ رقمی</b><small>تطبیق نهایی کدها، دوره و شهر پیش از شلوغی ساعات پایانی سامانه.</small></div>
              </div>
              <div class="b-foot">هیچ تخمینی تضمین قبولی نیست؛ دفترچهٔ رسمی همان سال ملاک نهایی است.</div>
            </div>
          </div>
        </div>`,
        extraCss: SHARED_CSS,
      }),
    },
  ];
}
