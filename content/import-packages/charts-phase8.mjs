// Data-driven Phase 8 bespoke 1200x675 Persian RTL editorial charts (final 15 live pages).
// Achieves 159/159 (100%) custom Discover-grade image coverage across the entire live site:
//   - 12 Flagship CS Lesson-Note Visual Cheat-Sheet & Quantitative Data Charts
//   - 3 Official PhD 1406 Exam-Set Guides (Sets 2354, 2247, 2358)
// Every number, formula, table row, and exam subject comes verbatim from each page's
// verified live tables and content_blocks (zero fabricated data; zero raw LaTeX `$`).

const ltr = (s) => `<bdi dir="ltr" class="m-ltr">${s}</bdi>`;

const SHARED_CSS = `
  .m-ltr { direction: ltr; unicode-bidi: isolate; display: inline-block; margin: 0 2px; font-family: 'Vazirmatn', ui-monospace, monospace; font-weight: 800; }
  .p8-split { display: grid; gap: 18px; flex: 1; min-height: 0; }
  .p8-panel { background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 16px; padding: 15px 18px; display: flex; flex-direction: column; min-height: 0; box-shadow: 0 3px 12px rgba(15,23,42,0.04); }
  .p8-ptitle { font-size: 15px; font-weight: 800; color: #0f172a; margin-bottom: 10px; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .p8-pill { font-size: 11.5px; font-weight: 800; padding: 3px 10px; border-radius: 999px; background: #ccfbf1; color: #115e59; white-space: nowrap; }
  .p8-pill.blue { background: #dbeafe; color: #1e40af; }
  .p8-pill.amber { background: #fef3c7; color: #92400e; }
  .p8-pill.rose { background: #ffe4e6; color: #9f1239; }
  .p8-tbl { width: 100%; border-collapse: separate; border-spacing: 0; font-size: 12.8px; }
  .p8-tbl th { background: #f1f5f9; color: #334155; font-weight: 800; text-align: right; padding: 7px 10px; border-bottom: 1.5px solid #cbd5e1; }
  .p8-tbl th:first-child { border-top-right-radius: 9px; }
  .p8-tbl th:last-child { border-top-left-radius: 9px; }
  .p8-tbl td { padding: 7.5px 10px; border-bottom: 1px solid #e2e8f0; color: #1e293b; font-weight: 600; vertical-align: middle; }
  .p8-tbl tr:last-child td { border-bottom: none; }
  .p8-chip { display: inline-block; padding: 2px 8px; border-radius: 7px; font-size: 12px; font-weight: 800; background: #f0fdfa; color: #0f766e; border: 1px solid #99f6e4; white-space: nowrap; }
  .p8-chip.slate { background: #f1f5f9; color: #334155; border-color: #cbd5e1; }
  .p8-chip.rose { background: #fff1f2; color: #be123c; border-color: #fecdd3; }
  .p8-chip.blue { background: #eff6ff; color: #1d4ed8; border-color: #bfdbfe; }
  .p8-chip.amber { background: #fffbeb; color: #b45309; border-color: #fde68a; }
  .p8-foot { margin-top: auto; padding-top: 9px; border-top: 1px dashed #cbd5e1; font-size: 12px; font-weight: 700; color: #475569; }
`;

export function buildPhase8Charts({ baseHtml, fa, esc }) {
  return [
    // 1. Recurrences & Master Theorem
    {
      slug: "recurrences-master-theorem",
      alt: "جدول تصمیم رابطه‌های بازگشتی و سه حالت قضیهٔ اصلی برای کنکور ارشد کامپیوتر",
      caption: "راهنمای سریع انتخاب روش حل ۶ شکل رایج رابطهٔ بازگشتی به همراه سه حالت قضیهٔ اصلی (شامل حالت گسترش‌یافته).",
      spec: () => baseHtml({
        badge: "درس‌نامهٔ داده‌ساختار و الگوریتم · جدول تصمیم و قضیهٔ اصلی",
        title: "رابطهٔ بازگشتی و قضیهٔ اصلی: از شکل رابطه به روش درست",
        subtitle: "۶ الگوی پرتکرار کنکوری و مقایسهٔ f(n) با هزینهٔ برگ‌ها در سه حالت قضیهٔ اصلی",
        source: "درس‌نامهٔ رابطه‌های بازگشتی کنکور کامپیوتر و MIT 6.046J Master Theorem",
        bodyHtml: `<div class="p8-split" style="grid-template-columns: 1.48fr 1fr">
          <div class="p8-panel">
            <div class="p8-ptitle"><span>جدول تصمیم: این شکل رابطه، این روش</span><span class="p8-pill">۶ الگوی اصلی</span></div>
            <table class="p8-tbl">
              <thead><tr><th>شکل رابطه</th><th>روش حل</th><th>مثال</th><th>جواب</th></tr></thead>
              <tbody>
                <tr><td>${ltr("aT(n/b) + f(n)")}</td><td>قضیهٔ اصلی</td><td>${ltr("2T(n/2) + n")}</td><td><span class="p8-chip">${ltr("Θ(n log n)")}</span></td></tr>
                <tr><td>${ltr("T(n−1) + f(n)")}</td><td>باز کردن و جمع زدن</td><td>${ltr("T(n−1) + n")}</td><td><span class="p8-chip">${ltr("Θ(n²)")}</span></td></tr>
                <tr><td>${ltr("aT(n−1) + c (a > 1)")}</td><td>باز کردن؛ رشد نمایی</td><td>${ltr("2T(n−1) + 1")}</td><td><span class="p8-chip rose">${ltr("Θ(2ⁿ)")}</span></td></tr>
                <tr><td>${ltr("T(n−1) + T(n−2)")}</td><td>معادلهٔ مشخصه</td><td>فیبوناچی</td><td><span class="p8-chip blue">${ltr("Θ(φⁿ), φ ≈ 1.618")}</span></td></tr>
                <tr><td>${ltr("T(√n) + f(n)")}</td><td>تغییر متغیر ${ltr("m = log n")}</td><td>${ltr("T(√n) + 1")}</td><td><span class="p8-chip">${ltr("Θ(log log n)")}</span></td></tr>
                <tr><td>${ltr("T(αn) + T(βn) + n")}</td><td>درخت بازگشت</td><td>${ltr("T(n/3) + T(2n/3) + n")}</td><td><span class="p8-chip">${ltr("Θ(n log n)")}</span></td></tr>
              </tbody>
            </table>
            <div class="p8-foot">تلهٔ رایج: روی ${ltr("T(n−1)")} و ${ltr("2T(n/2) + n/log n")} قضیهٔ اصلی کار نمی‌کند (جواب دومی: ${ltr("Θ(n log log n)")}).</div>
          </div>
          <div class="p8-panel">
            <div class="p8-ptitle"><span>قضیهٔ اصلی در یک نگاه</span><span class="p8-pill blue">${ltr("p = log_b a")}</span></div>
            <div class="mt-cases">
              <div class="mt-case c1">
                <div class="mt-top"><b>حالت ۱: برگ‌ها غالب‌اند</b><span class="p8-chip">${ltr("Θ(n^p)")}</span></div>
                <div class="mt-cond">شرط: ${ltr("f(n) = O(n^(p−ε))")} برای یک ${ltr("ε > 0")}</div>
                <div class="mt-ex">مثال استراسن: ${ltr("7T(n/2) + n² ⇒ Θ(n^(log₂ 7))")}</div>
              </div>
              <div class="mt-case c2">
                <div class="mt-top"><b>حالت ۲: هم‌اندازه (گسترش‌یافته)</b><span class="p8-chip blue">${ltr("Θ(n^p log^(k+1) n)")}</span></div>
                <div class="mt-cond">شرط: ${ltr("f(n) = Θ(n^p log^k n)")} با ${ltr("k ≥ 0")}</div>
                <div class="mt-ex">مثال: ${ltr("2T(n/2) + n log n ⇒ Θ(n log² n)")}</div>
              </div>
              <div class="mt-case c3">
                <div class="mt-top"><b>حالت ۳: ریشه غالب است</b><span class="p8-chip amber">${ltr("Θ(f(n))")}</span></div>
                <div class="mt-cond">شرط: ${ltr("f(n) = Ω(n^(p+ε))")} + شرط نظم ${ltr("a·f(n/b) ≤ c·f(n)")}</div>
                <div class="mt-ex">مثال: ${ltr("3T(n/4) + n log n ⇒ Θ(n log n)")}</div>
              </div>
            </div>
          </div>
        </div>`,
        extraCss: SHARED_CSS + `
          .mt-cases { flex: 1; display: flex; flex-direction: column; gap: 11px; justify-content: center; }
          .mt-case { border-radius: 12px; padding: 11px 13px; border: 1.5px solid #e2e8f0; background: #f8fafc; display: flex; flex-direction: column; gap: 5px; }
          .mt-case.c1 { border-right: 5px solid #0d9488; }
          .mt-case.c2 { border-right: 5px solid #2563eb; }
          .mt-case.c3 { border-right: 5px solid #d97706; }
          .mt-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 13.5px; color: #0f172a; }
          .mt-cond { font-size: 12.2px; color: #334155; font-weight: 600; }
          .mt-ex { font-size: 11.8px; color: #64748b; font-weight: 600; }
        `,
      }),
    },

    // 2. Hashing & Longest Chain
    {
      slug: "hashing-longest-chain",
      alt: "نمودار مقایسهٔ تعداد کاوش در آدرس‌دهی باز و رشد طول طولانی‌ترین زنجیره در جدول درهم‌سازی",
      caption: "مقایسهٔ کران نظری 1/(1−α)، درهم‌سازی دوگانه و کاوش خطی در ضرایب بار ۰٫۵ تا ۰٫۹ همراه با شبیه‌سازی طول طولانی‌ترین زنجیره برای ۱۰۰ تا ۱۰۰٬۰۰۰ کلید.",
      spec: () => {
        const probeRows = [
          { alpha: "α = 0.5", dbl: 2, lin: 2.5, dDisp: "حدود ۲", lDisp: "حدود ۲٫۵" },
          { alpha: "α = 0.75", dbl: 4, lin: 9, dDisp: "حدود ۴", lDisp: "حدود ۹" },
          { alpha: "α = 0.9", dbl: 10, lin: 50, dDisp: "حدود ۱۰", lDisp: "حدود ۵۰" },
        ];
        const chainRows = [
          { n: "۱۰۰", longest: 4.3, disp: "۴٫۳" },
          { n: "۱٬۰۰۰", longest: 5.6, disp: "۵٫۶" },
          { n: "۱۰٬۰۰۰", longest: 6.5, disp: "۶٫۵" },
          { n: "۱۰۰٬۰۰۰", longest: 7.8, disp: "۷٫۸" },
        ];
        const probeHtml = probeRows.map((r) => `
          <div class="pr-group">
            <div class="pr-alpha">${ltr(r.alpha)}</div>
            <div class="pr-bars">
              <div class="pr-line"><span class="pr-lbl">کران ${ltr("1/(1−α)")} و دوگانه</span><div class="pr-track"><div class="pr-fill teal" style="width:${(r.dbl / 50) * 100}%"></div></div><b>${esc(r.dDisp)}</b></div>
              <div class="pr-line"><span class="pr-lbl">کاوش خطی (خوشه‌بندی)</span><div class="pr-track"><div class="pr-fill rose" style="width:${(r.lin / 50) * 100}%"></div></div><b class="${r.lin >= 50 ? "hot" : ""}">${esc(r.lDisp)}</b></div>
            </div>
          </div>`).join("");
        const chainHtml = chainRows.map((r) => `
          <div class="ch-row">
            <div class="ch-n">${esc(r.n)} کلید</div>
            <div class="ch-track">
              <div class="ch-avg" style="width:${(1 / 9) * 100}%"></div>
              <div class="ch-max" style="width:${(r.longest / 9) * 100}%"><span>حدود ${esc(r.disp)}</span></div>
            </div>
          </div>`).join("");
        return baseHtml({
          badge: "درس‌نامهٔ داده‌ساختار و الگوریتم · داده‌های شبیه‌سازی درهم‌سازی",
          title: "درهم‌سازی در کنکور: جهش کاوش خطی و رشد طولانی‌ترین زنجیره",
          subtitle: "مقایسهٔ کاوش ناموفق در آدرس‌دهی باز (سمت راست) و تفاوت میانگین با حداکثر طول زنجیره (سمت چپ)",
          source: "شبیه‌سازی جدول‌های درس‌نامهٔ درهم‌سازی کنکور کامپیوتر، Princeton COS226 و MIT 6.006",
          bodyHtml: `<div class="p8-split" style="grid-template-columns: 1.28fr 1fr">
            <div class="p8-panel">
              <div class="p8-ptitle"><span>آدرس‌دهی باز: میانگین کاوش ناموفق</span><span class="p8-pill rose">جهش ۵ برابری در ${ltr("α = 0.9")}</span></div>
              <div class="pr-list">${probeHtml}</div>
              <div class="p8-foot">در ${ltr("α = 0.9")}، درهم‌سازی دوگانه نزدیک کران نظری (${fa(10)}) می‌ماند، ولی خوشه‌بندی اولیه کاوش خطی را به حدود ${fa(50)} می‌رساند.</div>
            </div>
            <div class="p8-panel">
              <div class="p8-ptitle"><span>طولانی‌ترین زنجیره (${ltr("n")} کلید در ${ltr("n")} خانه)</span><span class="p8-pill">${ltr("Θ(lg n / lg lg n)")}</span></div>
              <div class="ch-leg">
                <span><i style="background:#94a3b8"></i>میانگین طول هر زنجیره (همیشه ۱)</span>
                <span><i style="background:#0284c7"></i>میانگین طولانی‌ترین زنجیره (شبیه‌سازی)</span>
              </div>
              <div class="ch-list">${chainHtml}</div>
              <div class="p8-foot">در زنجیره‌سازی جست‌وجو به‌طور میانگین ${ltr("Θ(1+α)")} و درج در ابتدای لیست ${ltr("O(1)")} است؛ ولی بدترین زنجیره با ۱۰۰٬۰۰۰ کلید به حدود ۷٫۸ می‌رسد.</div>
            </div>
          </div>`,
          extraCss: SHARED_CSS + `
            .pr-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 14px; }
            .pr-group { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 10px 14px; display: flex; align-items: center; gap: 13px; }
            .pr-alpha { width: 84px; flex-shrink: 0; font-size: 13.5px; font-weight: 800; color: #0f172a; background: #e2e8f0; border-radius: 9px; padding: 8px 4px; text-align: center; }
            .pr-bars { flex: 1; display: flex; flex-direction: column; gap: 8px; }
            .pr-line { display: flex; align-items: center; gap: 10px; }
            .pr-lbl { width: 152px; flex-shrink: 0; font-size: 12px; font-weight: 700; color: #334155; }
            .pr-track { flex: 1; height: 20px; background: #e2e8f0; border-radius: 6px; overflow: hidden; }
            .pr-fill { height: 100%; border-radius: 6px; }
            .pr-fill.teal { background: linear-gradient(90deg, #0d9488, #14b8a6); }
            .pr-fill.rose { background: linear-gradient(90deg, #e11d48, #fb7185); }
            .pr-line b { width: 68px; flex-shrink: 0; font-size: 12.5px; color: #0f172a; white-space: nowrap; }
            .pr-line b.hot { color: #be123c; font-size: 13.5px; }
            .ch-leg { display: flex; gap: 14px; font-size: 11.5px; font-weight: 700; color: #475569; margin-bottom: 10px; flex-wrap: wrap; }
            .ch-leg i { display: inline-block; width: 11px; height: 11px; border-radius: 3px; margin-left: 5px; vertical-align: middle; }
            .ch-list { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 14px; }
            .ch-row { display: flex; align-items: center; gap: 10px; }
            .ch-n { width: 92px; flex-shrink: 0; font-size: 13px; font-weight: 800; color: #0f172a; }
            .ch-track { flex: 1; height: 28px; background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 8px; position: relative; overflow: hidden; }
            .ch-avg { position: absolute; right: 0; top: 0; bottom: 0; background: #cbd5e1; z-index: 2; border-left: 2px dashed #475569; }
            .ch-max { position: absolute; right: 0; top: 0; bottom: 0; background: linear-gradient(90deg, #0284c7, #0d9488); border-radius: 7px; display: flex; align-items: center; justify-content: flex-end; padding-left: 10px; z-index: 1; }
            .ch-max span { color: #ffffff; font-size: 12.5px; font-weight: 800; }
          `,
        });
      },
    },

    // 3. Union-Find & Linear Sorting
    {
      slug: "union-find-linear-sorting",
      alt: "نمودار پیچیدگی یونیون‌فایند، کران پایین مرتب‌سازی مقایسه‌ای و مرتب‌سازی‌های زمان خطی",
      caption: "رشد کران پایین مقایسه‌ای ⌈log₂(n!)⌉ برای n تا ۱۰، خلاصهٔ پیچیدگی سه مرتب‌سازی خطی و سه سطح بهینه‌سازی یونیون‌فایند.",
      spec: () => {
        const cmpRows = [
          { n: "3", fact: "۶", lb: 3 },
          { n: "4", fact: "۲۴", lb: 5 },
          { n: "5", fact: "۱۲۰", lb: 7 },
          { n: "10", fact: "۳٬۶۲۸٬۸۰۰", lb: 22 },
        ];
        return baseHtml({
          badge: "درس‌نامهٔ داده‌ساختار و الگوریتم · یونیون‌فایند و مرتب‌سازی خطی",
          title: "یونیون‌فایند و مرتب‌سازی خطی: کران‌های کلیدی در یک نگاه",
          subtitle: "مقایسهٔ سه سطح پیچیدگی مجموعه‌های مجزا، کران پایین مقایسه‌ای و سه الگوریتم مرتب‌سازی خطی",
          source: "درس‌نامهٔ یونیون‌فایند کنکور کامپیوتر، MIT 6.046J (Lec 16) و MIT 6.006 (Lec 7)",
          bodyHtml: `<div class="p8-split" style="grid-template-columns: 1fr 1.28fr">
            <div class="p8-panel">
              <div class="p8-ptitle"><span>یونیون‌فایند (مجموعه‌های مجزا)</span><span class="p8-pill">${ltr("α(n) ≤ 4")}</span></div>
              <div class="uf-steps">
                <div class="uf-card">
                  <div class="uf-h"><span>۱. پیاده‌سازی ساده (بدون ترفند)</span><span class="p8-chip rose">${ltr("O(n)")}</span></div>
                  <p>درخت می‌تواند به زنجیرهٔ خطی تبدیل شود.</p>
                </div>
                <div class="uf-card">
                  <div class="uf-h"><span>۲. ادغام بر اساس رتبه (به‌تنهایی)</span><span class="p8-chip blue">${ltr("O(log n)")}</span></div>
                  <p>حداکثر ارتفاع درخت ${ltr("⌊log₂ n⌋")} می‌ماند (برای ۲۰۰۰ عنصر: حداکثر ۱۰).</p>
                </div>
                <div class="uf-card best">
                  <div class="uf-h"><span>۳. ادغام بر اساس رتبه + فشرده‌سازی مسیر</span><span class="p8-chip">${ltr("O(m · α(n))")}</span></div>
                  <p>برای ${ltr("m")} عمل تقریباً خطی (کران سرشکن)؛ ${ltr("α(n)")} در عمل حداکثر ۴ است.</p>
                </div>
              </div>
              <div class="p8-foot">تلهٔ کنکوری: ادغام بر اساس رتبه به‌تنهایی ${ltr("O(log n)")} است؛ کران ${ltr("α(n)")} فقط با هر دو ترفند به دست می‌آید.</div>
            </div>
            <div class="p8-panel">
              <div class="p8-ptitle"><span>کران پایین مقایسه‌ای و مرتب‌سازی‌های خطی</span><span class="p8-pill blue">${ltr("Ω(n log n)")}</span></div>
              <div class="lb-box">
                <div class="lb-hdr">کمترین تعداد مقایسه در بدترین حالت برای ${ltr("n")} عنصر متمایز (${ltr("⌈log₂(n!)⌉")})</div>
                ${cmpRows.map((r) => `<div class="lb-row">
                  <span class="lb-n">${ltr(`n = ${r.n}`)} <small>(${r.fact} جایگشت)</small></span>
                  <div class="lb-track"><div class="lb-fill" style="width:${(r.lb / 22) * 100}%"></div></div>
                  <b>${fa(r.lb)} مقایسه</b>
                </div>`).join("")}
              </div>
              <div class="ls-grid">
                <div class="ls-card"><b>شمارشی (Counting)</b><span class="p8-chip">${ltr("O(n + k)")}</span><small>پایدار · وابسته به بازهٔ کلید ${ltr("k")}</small></div>
                <div class="ls-card"><b>مبنایی (Radix)</b><span class="p8-chip blue">${ltr("O(d(n + k))")}</span><small>نیازمند زیرالگوریتم پایدار</small></div>
                <div class="ls-card"><b>سطلی (Bucket)</b><span class="p8-chip amber">${ltr("O(n)")} میانگین</span><small>ورودی یکنواخت · بدترین حالت ${ltr("O(n²)")}</small></div>
              </div>
            </div>
          </div>`,
          extraCss: SHARED_CSS + `
            .uf-steps { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 11px; }
            .uf-card { background: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 11px 13px; display: flex; flex-direction: column; gap: 5px; }
            .uf-card.best { background: #f0fdfa; border-color: #5eead4; }
            .uf-h { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 13px; font-weight: 800; color: #0f172a; }
            .uf-card p { font-size: 12px; color: #475569; font-weight: 600; line-height: 1.45; }
            .lb-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 12px 14px; display: flex; flex-direction: column; gap: 9px; margin-bottom: 14px; }
            .lb-hdr { font-size: 12.2px; font-weight: 800; color: #334155; }
            .lb-row { display: flex; align-items: center; gap: 10px; }
            .lb-n { width: 174px; flex-shrink: 0; font-size: 12.5px; font-weight: 800; color: #0f172a; }
            .lb-n small { font-size: 11px; color: #64748b; font-weight: 600; }
            .lb-track { flex: 1; height: 20px; background: #e2e8f0; border-radius: 6px; overflow: hidden; }
            .lb-fill { height: 100%; background: linear-gradient(90deg, #0284c7, #0d9488); border-radius: 6px; }
            .lb-row b { width: 72px; flex-shrink: 0; font-size: 12.5px; color: #0f766e; }
            .ls-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 11px; margin-top: auto; }
            .ls-card { background: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 13px 12px; display: flex; flex-direction: column; align-items: flex-start; justify-content: center; gap: 9px; }
            .ls-card b { font-size: 13px; color: #0f172a; }
            .ls-card small { font-size: 11.3px; color: #475569; font-weight: 600; line-height: 1.4; }
          `,
        });
      },
    },

    // 4. Amortized Analysis
    {
      slug: "amortized-analysis",
      alt: "نمودار مقایسهٔ تعداد کپی آرایهٔ پویا و تعداد بیت‌های عوض‌شدهٔ شمارندهٔ دودویی در تحلیل سرشکن",
      caption: "مقایسهٔ واقعی تعداد کپی‌ها در ۱۰٬۰۰۰ درج آرایهٔ پویا (رشد ۲× و ۱٫۵× در برابر رشد ثابت +۱۰) به همراه داده‌های شمارندهٔ دودویی (کمتر از 2n).",
      spec: () => baseHtml({
        badge: "درس‌نامهٔ داده‌ساختار و الگوریتم · تحلیل سرشکن با عدد واقعی",
        title: "تحلیل سرشکن: رشد ضریبی در برابر رشد ثابت در آرایهٔ پویا",
        subtitle: "چرا رشد ۲× و ۱٫۵× هزینهٔ سرشکن O(1) دارند ولی اضافه کردن ۱۰ خانهٔ ثابت در ۱۰٬۰۰۰ درج حدود ۵ میلیون کپی می‌سازد",
        source: "محاسبه‌های عددی درس‌نامهٔ تحلیل سرشکن کنکور کامپیوتر و MIT 6.046J (Lec 11)",
        bodyHtml: `<div class="p8-split" style="grid-template-columns: 1.38fr 1fr">
          <div class="p8-panel">
            <div class="p8-ptitle"><span>آرایهٔ پویا: کل کپی‌ها در ۱٬۰۰۰ و ۱۰٬۰۰۰ درج</span><span class="p8-pill rose">۳۰۵× تفاوت در ۱۰٬۰۰۰ درج</span></div>
            <table class="p8-tbl" style="margin-bottom:12px">
              <thead><tr><th>روش رشد ظرفیت</th><th>کپی در ۱٬۰۰۰ درج</th><th>کپی در ۱۰٬۰۰۰ درج</th><th>سرشکن هر درج</th></tr></thead>
              <tbody>
                <tr><td><b>دو برابر (${ltr("2×")})</b></td><td>۱٬۰۲۳</td><td><b>۱۶٬۳۸۳</b></td><td><span class="p8-chip">${ltr("O(1)")}</span></td></tr>
                <tr><td><b>یک‌ونیم برابر (${ltr("1.5×")})</b></td><td>۲٬۱۳۷</td><td><b>۲۴٬۲۸۴</b></td><td><span class="p8-chip blue">${ltr("O(1)")}</span></td></tr>
                <tr class="bad-row"><td><b>ده خانهٔ ثابت (${ltr("+10")})</b></td><td>۴۹٬۶۰۰</td><td><b style="color:#be123c">۴٬۹۹۶٬۰۰۰</b></td><td><span class="p8-chip rose">${ltr("Θ(n)")}</span></td></tr>
              </tbody>
            </table>
            <div class="am-bars">
              <div class="am-bar-row"><span class="am-lbl">رشد ${ltr("2×")}</span><div class="am-track"><div class="am-fill teal" style="width:1.5%"></div></div><b>۱۶٬۳۸۳ کپی</b></div>
              <div class="am-bar-row"><span class="am-lbl">رشد ${ltr("1.5×")}</span><div class="am-track"><div class="am-fill blue" style="width:2.2%"></div></div><b>۲۴٬۲۸۴ کپی</b></div>
              <div class="am-bar-row"><span class="am-lbl">ثابت ${ltr("+10")}</span><div class="am-track"><div class="am-fill rose" style="width:100%"></div></div><b style="color:#be123c">۴٬۹۹۶٬۰۰۰ کپی</b></div>
            </div>
            <div class="p8-foot">تحلیل سرشکن میانگین بدترین حالت است (بدون احتمال)؛ ۳ روش: جمعی، حسابداری، تابع پتانسیل.</div>
          </div>
          <div class="p8-panel">
            <div class="p8-ptitle"><span>شمارندهٔ دودویی (${ltr("n")} افزایش)</span><span class="p8-pill">همیشه کمتر از ${ltr("2n")}</span></div>
            <div class="bc-list">
              ${[
                { n: "8", flips: "۱۵", bound: "۱۶", pct: (15 / 16) * 100 },
                { n: "16", flips: "۳۱", bound: "۳۲", pct: (31 / 32) * 100 },
                { n: "1,000", flips: "۱٬۹۹۴", bound: "۲٬۰۰۰", pct: (1994 / 2000) * 100 },
              ].map((b) => `<div class="bc-item">
                <div class="bc-top"><b>${ltr(`n = ${b.n}`)} افزایش</b><span><b>${b.flips}</b> از سقف ${b.bound} (${ltr("2n")})</span></div>
                <div class="bc-track"><div class="bc-fill" style="width:${b.pct.toFixed(1)}%"></div></div>
              </div>`).join("")}
            </div>
            <div class="pot-box">
              <b>فرمول روش پتانسیل:</b>
              <span>${ltr("ĉᵢ = cᵢ + Φ(Dᵢ) − Φ(Dᵢ₋₁)")}</span>
              <small>شرط کلیدی: ${ltr("Φ(Dₙ) ≥ Φ(D₀)")} تا جمع سرشکن کران بالای هزینهٔ واقعی بماند.</small>
            </div>
          </div>
        </div>`,
        extraCss: SHARED_CSS + `
          .bad-row td { background: #fff1f2; }
          .am-bars { display: flex; flex-direction: column; gap: 11px; margin-top: 6px; }
          .am-bar-row { display: flex; align-items: center; gap: 10px; font-size: 12.5px; font-weight: 800; color: #334155; }
          .am-lbl { width: 96px; flex-shrink: 0; white-space: nowrap; }
          .am-track { flex: 1; height: 20px; background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 6px; overflow: hidden; }
          .am-fill { height: 100%; border-radius: 5px; }
          .am-fill.teal { background: #0d9488; }
          .am-fill.blue { background: #2563eb; }
          .am-fill.rose { background: linear-gradient(90deg, #e11d48, #f43f5e); }
          .am-bar-row b { width: 108px; flex-shrink: 0; font-size: 12.5px; white-space: nowrap; }
          .bc-list { display: flex; flex-direction: column; gap: 11px; margin-top: 4px; }
          .bc-item { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 10px 12px; }
          .bc-top { display: flex; justify-content: space-between; font-size: 12.5px; margin-bottom: 6px; color: #0f172a; }
          .bc-track { height: 12px; background: #e2e8f0; border-radius: 999px; overflow: hidden; }
          .bc-fill { height: 100%; background: linear-gradient(90deg, #0d9488, #38bdf8); border-radius: 999px; }
          .pot-box { margin-top: auto; background: #eff6ff; border: 1.5px solid #bfdbfe; border-radius: 12px; padding: 11px 13px; display: flex; flex-direction: column; gap: 4px; }
          .pot-box b { font-size: 12.5px; color: #1e40af; }
          .pot-box span { font-size: 14px; color: #0f172a; }
          .pot-box small { font-size: 11.3px; color: #334155; font-weight: 600; }
        `,
      }),
    },

    // 5. Context-Free Grammars & PDA
    {
      slug: "context-free-grammars-pda",
      alt: "ماتریس خواص بستاری زبان‌های منظم و مستقل از متن همراه با فرم نرمال چامسکی و CYK",
      caption: "مقایسهٔ بستار زبان‌های منظم و مستقل از متن (نقطهٔ اصلی اشتباه در تست‌های نظریه) همراه با قواعد فرم نرمال چامسکی (CNF) و زمان CYK.",
      spec: () => baseHtml({
        badge: "درس‌نامهٔ نظریه زبان‌ها و ماشین‌ها · گرامر مستقل از متن و PDA",
        title: "گرامر مستقل از متن، فرم نرمال چامسکی و ماتریس بستار",
        subtitle: "مقایسهٔ خواص بستاری منظم و مستقل از متن، قاعدهٔ ۲n−۱ گام در CNF و الگوریتم O(n³) عضویت CYK",
        source: "درس‌نامهٔ CFG و PDA کنکور کامپیوتر، MIT 18.404J (Lec 4) و UNLV CSC456",
        bodyHtml: `<div class="p8-split" style="grid-template-columns: 1.25fr 1fr">
          <div class="p8-panel">
            <div class="p8-ptitle"><span>ماتریس خواص بستاری (پرتست‌ترین تلهٔ نظریه)</span><span class="p8-pill rose">اشتراک و مکمل: بسته نیست</span></div>
            <table class="p8-tbl" style="margin-bottom:14px">
              <thead><tr><th>عمل روی زبان‌ها</th><th>زبان‌های منظم</th><th>زبان‌های مستقل از متن</th></tr></thead>
              <tbody>
                <tr><td><b>اجتماع، الحاق، ستاره</b></td><td><span class="p8-chip">✓ بسته</span></td><td><span class="p8-chip">✓ بسته</span></td></tr>
                <tr><td><b>اشتراک دو زبان</b></td><td><span class="p8-chip">✓ بسته</span></td><td><span class="p8-chip rose">✕ بسته نیست</span></td></tr>
                <tr><td><b>مکمل</b></td><td><span class="p8-chip">✓ بسته</span></td><td><span class="p8-chip rose">✕ بسته نیست</span></td></tr>
                <tr><td><b>اشتراک با یک زبان منظم</b></td><td><span class="p8-chip">✓ بسته</span></td><td><span class="p8-chip blue">✓ بسته</span></td></tr>
              </tbody>
            </table>
            <div class="cfg-kpis">
              <div class="cfg-kpi"><span>طول اشتقاق در CNF</span><b>${ltr("2n − 1")} گام</b><small>برای هر رشتهٔ غیرتهی به طول ${ltr("n ≥ 1")}</small></div>
              <div class="cfg-kpi"><span>الگوریتم عضویت CYK</span><b>${ltr("O(n³)")}</b><small>برنامه‌ریزی پویا برای گرامر ثابت در CNF</small></div>
              <div class="cfg-kpi"><span>قدرت ماشین پشته‌ای</span><b>${ltr("DPDA ⊊ NPDA")}</b><small>برخلاف DFA/NFA، قطعی و غیرقطعی هم‌ارز نیستند</small></div>
            </div>
          </div>
          <div class="p8-panel">
            <div class="p8-ptitle"><span>گرامر پرانتز متوازن در CNF</span><span class="p8-pill">${ltr("A → BC | a")}</span></div>
            <table class="p8-tbl">
              <thead><tr><th>متغیر</th><th>قاعده‌های فرم نرمال چامسکی</th></tr></thead>
              <tbody>
                <tr><td><b>${ltr("S₀")} (شروع)</b></td><td>${ltr("S S  |  L Y  |  L R  |  ε")}</td></tr>
                <tr><td><b>${ltr("S")}</b></td><td>${ltr("S S  |  L Y  |  L R")}</td></tr>
                <tr><td><b>${ltr("Y")}</b></td><td>${ltr("S R")}</td></tr>
                <tr><td><b>${ltr("L")}</b></td><td>${ltr("(")}</td></tr>
                <tr><td><b>${ltr("R")}</b></td><td>${ltr(")")}</td></tr>
              </tbody>
            </table>
            <div class="p8-foot">۵ قدم تبدیل به CNF: متغیر شروع تازه ← حذف ${ltr("ε")} ← حذف قاعده‌های یکانی ← شکستن قاعده‌های طولانی ← جداسازی پایانه‌ها.</div>
          </div>
        </div>`,
        extraCss: SHARED_CSS + `
          .cfg-kpis { display: grid; grid-template-columns: repeat(3, 1fr); gap: 11px; margin-top: auto; }
          .cfg-kpi { background: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 14px 12px; display: flex; flex-direction: column; justify-content: center; gap: 8px; }
          .cfg-kpi span { font-size: 12px; font-weight: 800; color: #475569; }
          .cfg-kpi b { font-size: 18px; font-weight: 900; color: #0f766e; }
          .cfg-kpi small { font-size: 11.2px; font-weight: 600; color: #64748b; line-height: 1.45; }
        `,
      }),
    },

    // 6. Huffman Code (Greedy)
    {
      slug: "huffman-code-greedy",
      alt: "نمودار طول کد هافمن برای وزن‌های سری هندسی و ترفند محاسبهٔ هزینه از مجموع ادغام‌ها",
      caption: "ساختار درخت زنجیری هافمن روی وزن‌های سری هندسی (۱، ۲، ۴، ۸، ۱۶) و مراحل ادغام صف اولویت با ترفند کنکوری هزینه = جمع گره‌های داخلی.",
      spec: () => {
        const geo = [
          { w: "۱۶", bits: 1, tag: "کوتاه‌ترین (۱ بیت)" },
          { w: "۸", bits: 2, tag: "۲ بیت" },
          { w: "۴", bits: 3, tag: "۳ بیت" },
          { w: "۲", bits: 4, tag: `۴ بیت (${ltr("n − 1")})` },
          { w: "۱", bits: 4, tag: `۴ بیت (${ltr("n − 1")})` },
        ];
        return baseHtml({
          badge: "درس‌نامهٔ داده‌ساختار و الگوریتم · الگوریتم حریصانهٔ هافمن",
          title: "کد هافمن در کنکور: درخت سری هندسی و ترفند هزینه",
          subtitle: "مراحل ادغام دو کم‌وزن‌تر، جمع گره‌های داخلی و الگوی ثابت طول کد برای وزن‌های توانی ۱، ۲، ۴، ۸، ۱۶",
          source: "مثال‌های عددی درس‌نامهٔ هافمن کنکور کامپیوتر و MIT 6.046J (Lec 19)",
          bodyHtml: `<div class="p8-split" style="grid-template-columns: 1.18fr 1fr">
            <div class="p8-panel">
              <div class="p8-ptitle"><span>حالت سری هندسی (${ltr("n = 5")} نماد): درخت کج زنجیری</span><span class="p8-pill blue">بیشترین طول: ${ltr("n − 1")}</span></div>
              <div class="hf-bars">
                ${geo.map((g, idx) => `<div class="hf-row">
                  <div class="hf-w">وزن <b>${g.w}</b></div>
                  <div class="hf-track"><div class="hf-fill ${idx === 0 ? "teal" : idx >= 3 ? "amber" : "blue"}" style="width:${(g.bits / 4) * 100}%"></div></div>
                  <div class="hf-b">${g.tag}</div>
                </div>`).join("")}
              </div>
              <div class="p8-foot">در وزن‌های سری هندسی (${ltr("1, 2, 4, 8, ...")})، بزرگ‌ترین وزن کد ۱‌بیتی و دو وزن کوچک‌تر کد ${ltr("n − 1")} بیتی می‌گیرند.</div>
            </div>
            <div class="p8-panel">
              <div class="p8-ptitle"><span>مثال ادغام وزن‌های ۱، ۲، ۴، ۸</span><span class="p8-pill">${ltr("O(n log n)")} با هیپ</span></div>
              <table class="p8-tbl">
                <thead><tr><th>قدم</th><th>دو کوچک‌ترین</th><th>گرهٔ تازه</th><th>صف پس از ادغام</th></tr></thead>
                <tbody>
                  <tr><td><b>۱</b></td><td>۱ و ۲</td><td><span class="p8-chip">۳</span></td><td>۳، ۴، ۸</td></tr>
                  <tr><td><b>۲</b></td><td>۳ و ۴</td><td><span class="p8-chip">۷</span></td><td>۷، ۸</td></tr>
                  <tr><td><b>۳</b></td><td>۷ و ۸</td><td><span class="p8-chip blue">۱۵</span></td><td>۱۵ (ریشه)</td></tr>
                </tbody>
              </table>
              <div class="hf-sum">
                <span>ترفند تستی: هزینهٔ کل = جمع گره‌های ادغام‌شده</span>
                <b>۳ + ۷ + ۱۵ = ۲۵ بیت</b>
                <small>بدون نیاز به کشیدن کدهای ۰ و ۱ برای هر نماد!</small>
              </div>
            </div>
          </div>`,
          extraCss: SHARED_CSS + `
            .hf-bars { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 14px; }
            .hf-row { display: flex; align-items: center; gap: 12px; }
            .hf-w { width: 82px; flex-shrink: 0; font-size: 13.5px; font-weight: 700; color: #334155; }
            .hf-w b { font-size: 15px; color: #0f172a; }
            .hf-track { flex: 1; height: 24px; background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 7px; overflow: hidden; }
            .hf-fill { height: 100%; border-radius: 6px; }
            .hf-fill.teal { background: #0d9488; }
            .hf-fill.blue { background: #0284c7; }
            .hf-fill.amber { background: #d97706; }
            .hf-b { width: 130px; flex-shrink: 0; font-size: 12.5px; font-weight: 800; color: #0f172a; white-space: nowrap; }
            .hf-sum { margin-top: auto; background: #f0fdfa; border: 1.5px solid #5eead4; border-radius: 12px; padding: 12px 14px; display: flex; flex-direction: column; gap: 4px; }
            .hf-sum span { font-size: 12.2px; font-weight: 700; color: #115e59; }
            .hf-sum b { font-size: 19px; font-weight: 900; color: #0f766e; }
            .hf-sum small { font-size: 11.5px; font-weight: 600; color: #475569; }
          `,
        });
      },
    },

    // 7. NP-Complete & Reductions
    {
      slug: "np-complete-reductions",
      alt: "زنجیرهٔ کاهش‌های مشهور NP-کامل و جدول ۶ جفت مسئلهٔ دوقلوی P در برابر NP-کامل",
      caption: "زنجیرهٔ کاهش چندجمله‌ای از SAT تا فروشندهٔ دوره‌گرد، قاعدهٔ جهت کاهش (A ≤ₚ B) و ۶ جفت مسئلهٔ دوقلو که یکی در P و دیگری NP-کامل است.",
      spec: () => {
        const chain = [ltr("SAT"), ltr("3-SAT"), "خوشه (Clique)", "مجموعهٔ مستقل", "پوشش رأسی", "دور همیلتونی", "فروشندهٔ دوره‌گرد"];
        const twins = [
          [ltr("2-SAT"), ltr("3-SAT")],
          ["۲-رنگ‌آمیزی (دوبخشی)", "۳-رنگ‌آمیزی"],
          ["کوتاه‌ترین مسیر", "بلندترین مسیر ساده"],
          ["دور اویلری", "دور همیلتونی"],
          [`برش کمینه (${ltr("Min-Cut")})`, `برش بیشینه (${ltr("Max-Cut")})`],
          ["تطابق بیشینه", "تطابق سه‌بعدی"],
        ];
        return baseHtml({
          badge: "درس‌نامهٔ طراحی الگوریتم و نظریه · پیچیدگی و کاهش‌ها",
          title: "NP-کامل و کاهش‌ها: زنجیرهٔ مشهور و مسئله‌های دوقلو",
          subtitle: "جهت درست اثبات NP-سختی (A ≤ₚ B) و مرز باریک بین مسئله‌های چندجمله‌ای (P) و سخت",
          source: "درس‌نامهٔ NP-کامل کنکور کامپیوتر و MIT 18.404J (Lec 15: NP-Completeness)",
          bodyHtml: `<div class="np-wrap">
            <div class="p8-panel np-top">
              <div class="p8-ptitle" style="margin-bottom:8px">
                <span>زنجیرهٔ کاهش‌های مشهور (از مسئلهٔ NP-کامل شناخته‌شده به مسئلهٔ جدید)</span>
                <span class="p8-pill amber">جهت اثبات: ${ltr("A ≤ₚ B")}</span>
              </div>
              <div class="np-chain">
                ${chain.map((n, i) => `<div class="np-node ${i <= 1 ? "root" : ""}">${n}</div>${i < chain.length - 1 ? `<div class="np-arr">←</div>` : ""}`).join("")}
              </div>
              <div class="np-sub">انشعاب‌های پرکاربرد از <b>${ltr("3-SAT")}</b>: کاهش به <b>جمع زیرمجموعه (${ltr("Subset Sum")})</b> و <b>۳-رنگ‌آمیزی گراف</b> · تعریف: <b>NP-کامل = ${ltr("NP ∩ NP-Hard")}</b></div>
            </div>
            <div class="p8-panel np-bot">
              <div class="p8-ptitle" style="margin-bottom:8px"><span>۶ جفت مسئلهٔ دوقلو: ظاهر شبیه، پیچیدگی کاملاً متفاوت</span><span class="p8-pill">در P در برابر NP-کامل</span></div>
              <div class="tw-grid">
                ${twins.map(([easy, hard]) => `<div class="tw-card">
                  <div class="tw-side ok"><span>P</span><b>${easy}</b></div>
                  <div class="tw-vs">در برابر</div>
                  <div class="tw-side hard"><span>NP-کامل</span><b>${hard}</b></div>
                </div>`).join("")}
              </div>
            </div>
          </div>`,
          extraCss: SHARED_CSS + `
            .np-wrap { flex: 1; display: flex; flex-direction: column; gap: 14px; min-height: 0; }
            .np-top { flex: 0 0 auto; padding: 13px 18px; }
            .np-bot { flex: 1; padding: 13px 18px; }
            .np-chain { display: flex; align-items: center; justify-content: space-between; gap: 5px; }
            .np-node { flex: 1; text-align: center; background: #f8fafc; border: 1.5px solid #cbd5e1; color: #0f172a; font-size: 12.2px; font-weight: 800; padding: 9px 6px; border-radius: 10px; }
            .np-node.root { background: #0f766e; border-color: #0f766e; color: #ffffff; }
            .np-arr { color: #0284c7; font-size: 16px; font-weight: 900; flex-shrink: 0; }
            .np-sub { margin-top: 8px; font-size: 11.8px; color: #475569; font-weight: 600; }
            .tw-grid { flex: 1; display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px 14px; align-content: center; }
            .tw-card { display: flex; align-items: center; gap: 8px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 11px; padding: 9px 11px; }
            .tw-side { flex: 1; display: flex; align-items: center; gap: 7px; }
            .tw-side span { font-size: 10.5px; font-weight: 800; padding: 2px 7px; border-radius: 999px; flex-shrink: 0; }
            .tw-side.ok span { background: #ccfbf1; color: #115e59; }
            .tw-side.hard span { background: #ffe4e6; color: #9f1239; }
            .tw-side b { font-size: 12.2px; color: #0f172a; font-weight: 800; }
            .tw-vs { font-size: 10.5px; color: #94a3b8; font-weight: 700; flex-shrink: 0; }
          `,
        });
      },
    },

    // 8. Turing Machines & Decidability
    {
      slug: "turing-machines-decidability",
      alt: "جدول تصمیم‌پذیری برای DFA، گرامر مستقل از متن و ماشین تورینگ همراه با نقشهٔ زبان‌ها",
      caption: "وضعیت تصمیم‌پذیری ۴ مسئلهٔ کلاسیک (پذیرش، تهی بودن، هم‌ارزی و Σ*) در سه مدل محاسباتی همراه با ۶ طبقهٔ نقشهٔ زبان‌ها و قضیهٔ رایس.",
      spec: () => baseHtml({
        badge: "درس‌نامهٔ نظریه زبان‌ها و ماشین‌ها · تصمیم‌پذیری و قضیهٔ رایس",
        title: "ماشین تورینگ و تصمیم‌پذیری: ماتریس سه ماشین و نقشهٔ زبان‌ها",
        subtitle: "مقایسهٔ دقیق مرز تصمیم‌پذیری در DFA، CFG و ماشین تورینگ به همراه ۶ طبقهٔ سلسله‌مراتب زبان‌ها",
        source: "درس‌نامهٔ ماشین تورینگ کنکور کامپیوتر و MIT 18.404J (Lec 8: Undecidability)",
        bodyHtml: `<div class="p8-split" style="grid-template-columns: 1.45fr 1fr">
          <div class="p8-panel">
            <div class="p8-ptitle"><span>جدول مسئله‌های تصمیم برای سه نوع ماشین</span><span class="p8-pill rose">قضیهٔ رایس</span></div>
            <table class="p8-tbl" style="margin-bottom:10px">
              <thead><tr><th>مسئله</th><th>DFA</th><th>گرامر مستقل از متن</th><th>ماشین تورینگ</th></tr></thead>
              <tbody>
                <tr><td><b>پذیرش (عضویت)</b></td><td><span class="p8-chip">تصمیم‌پذیر</span></td><td><span class="p8-chip">تصمیم‌پذیر (CYK)</span></td><td><span class="p8-chip amber">قابل‌شناسایی</span></td></tr>
                <tr><td><b>تهی بودن (${ltr("L = ∅")})</b></td><td><span class="p8-chip">تصمیم‌پذیر</span></td><td><span class="p8-chip">تصمیم‌پذیر</span></td><td><span class="p8-chip blue">هم‌قابل‌شناسایی</span></td></tr>
                <tr><td><b>هم‌ارزی (${ltr("L₁ = L₂")})</b></td><td><span class="p8-chip">تصمیم‌پذیر</span></td><td><span class="p8-chip rose">تصمیم‌ناپذیر</span></td><td><span class="p8-chip rose">نه ${ltr("RE")}، نه ${ltr("co-RE")}</span></td></tr>
                <tr><td><b>همگانی (${ltr("L = Σ*")})</b></td><td><span class="p8-chip">تصمیم‌پذیر</span></td><td><span class="p8-chip rose">تصمیم‌ناپذیر</span></td><td><span class="p8-chip rose">تصمیم‌ناپذیر</span></td></tr>
              </tbody>
            </table>
            <div class="rice-box">
              <b>قضیهٔ رایس:</b> هر ویژگی <u>غیربدیهی</u> از <u>زبان</u> ماشین تورینگ (مثل تهی بودن یا منظم بودن) تصمیم‌ناپذیر است؛ ولی ویژگی توصیف ماشین (مثلاً «بیش از ۵ حالت دارد») تصمیم‌پذیر است.
            </div>
          </div>
          <div class="p8-panel">
            <div class="p8-ptitle"><span>نقشهٔ ۶ طبقهٔ زبان‌ها</span><span class="p8-pill blue">از منظم تا فراتر از RE</span></div>
            <div class="chom-list">
              ${[
                ["۱. منظم", "ماشین متناهی (DFA/NFA)", "پایه", false],
                ["۲. مستقل از متن", "ماشین پشته‌ای غیرقطعی", "aⁿbⁿ", true],
                ["۳. حساس به متن", "ماشین کران‌دار خطی (LBA)", "aⁿbⁿcⁿ", true],
                ["۴. تصمیم‌پذیر (بازگشتی)", "TM همیشه‌متوقف", "قطری‌سازی روی LBA", false],
                ["۵. قابل‌شناسایی (RE)", "ماشین تورینگ", "مسئلهٔ توقف", false],
                ["۶. همهٔ زبان‌ها", "فراتر از ماشین تورینگ", "مکمل مسئلهٔ توقف", false],
              ].map(([name, m, ex, isMath], i) => `<div class="chom-row l${i}">
                <div><b>${esc(name)}</b><small>${esc(m)}</small></div>
                <span class="p8-chip slate">${isMath ? ltr(ex) : esc(ex)}</span>
              </div>`).join("")}
            </div>
          </div>
        </div>`,
        extraCss: SHARED_CSS + `
          .rice-box { margin-top: auto; background: #fffbeb; border: 1.5px solid #fde68a; border-radius: 11px; padding: 10px 13px; font-size: 12px; font-weight: 600; color: #78350f; line-height: 1.55; }
          .chom-list { flex: 1; display: flex; flex-direction: column; justify-content: space-between; gap: 6px; }
          .chom-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 6.5px 10px; border-radius: 9px; background: #f8fafc; border: 1px solid #e2e8f0; border-right: 4px solid #0d9488; }
          .chom-row.l2, .chom-row.l3 { border-right-color: #0284c7; }
          .chom-row.l4 { border-right-color: #d97706; }
          .chom-row.l5 { border-right-color: #e11d48; }
          .chom-row b { display: block; font-size: 12.2px; color: #0f172a; }
          .chom-row small { display: block; font-size: 10.8px; color: #64748b; font-weight: 600; }
        `,
      }),
    },

    // 9. Pumping Lemma
    {
      slug: "pumping-lemma",
      alt: "فلوچارت بازی چهارمرحله‌ای لم تزریق و ۵ مثال کلاسیک اثبات نامنظم بودن زبان‌ها",
      caption: "قانون ۴ نوبت بازی حریف و تو در لم تزریق همراه با انتخاب برندهٔ رشتهٔ s و مقدار i برای ۵ زبان نامنظم پرتکرار کنکور.",
      spec: () => {
        const turns = [
          { n: "۱", who: "حریف", cls: "opp", desc: `عدد ${ltr("p ≥ 1")} (طول تزریق) را می‌دهد` },
          { n: "۲", who: "تو", cls: "you", desc: `رشتهٔ ${ltr("s ∈ L")} با ${ltr("|s| ≥ p")} انتخاب می‌کنی` },
          { n: "۳", who: "حریف", cls: "opp", desc: `شکستن ${ltr("s = xyz")} با ${ltr("|xy| ≤ p")} و ${ltr("|y| ≥ 1")}` },
          { n: "۴", who: "تو", cls: "you", desc: `مقدار ${ltr("i ≥ 0")} می‌دهی تا ${ltr("xyⁱz ∉ L")} شود` },
        ];
        const games = [
          { lang: "0ⁿ 1ⁿ", pick: "s = 0^p 1^p", moveHtml: `${ltr("i = 2")} (یا ${ltr("0")})`, whyHtml: `${ltr("y")} فقط صفر دارد ← تساوی صفر و یک می‌شکند` },
          { lang: "ww", pick: "s = 0^p 1 0^p 1", moveHtml: `${ltr("i = 2")}`, whyHtml: `صفرهای نیمهٔ اول زیاد می‌شود (به جای ${ltr("0^(2p)")})` },
          { lang: "0^(n²)", pick: "s = 0^(p²)", moveHtml: `${ltr("i = 2")}`, whyHtml: `طول جدید بین ${ltr("p²")} و ${ltr("(p+1)²")} گیر می‌افتد` },
          { lang: "1^prime", pick: "s = 1^q (q ≥ p+2)", moveHtml: `${ltr("i = q + 1")}`, whyHtml: `طول جدید ${ltr("q(1 + |y|)")} مرکب می‌شود` },
          { lang: "0^i 1^j (i > j)", pick: "s = 0^(p+1) 1^p", moveHtml: `${ltr("i = 0")} (پایین)`, whyHtml: `حذف ${ltr("y")} تعداد صفرها را به حداکثر ${ltr("p")} می‌رساند` },
        ];
        return baseHtml({
          badge: "درس‌نامهٔ نظریه زبان‌ها و ماشین‌ها · لم تزریق به زبان بازی",
          title: "لم تزریق بدون حفظ سورها: بازی ۴ نوبتی و ۵ مثال برنده",
          subtitle: "حریف p و شکستن xyz را انتخاب می‌کند؛ تو با انتخاب هوشمندانهٔ رشتهٔ s و مقدار i برنده می‌شوی",
          source: "درس‌نامهٔ لم تزریق کنکور کامپیوتر و MIT 18.404J (Lec 3)",
          bodyHtml: `<div class="pl-wrap">
            <div class="p8-panel pl-top">
              <div class="p8-ptitle" style="margin-bottom:8px"><span>قانون بازی ۴ نوبتی (لم تزریق فقط نامنظم بودن را ثابت می‌کند)</span><span class="p8-pill">نوبت‌های ۲ و ۴ دست توست</span></div>
              <div class="pl-turns">
                ${turns.map((t, idx) => `<div class="pl-turn ${t.cls}">
                  <div class="pl-th"><span class="pl-num">نوبت ${t.n}</span><b>${t.who}</b></div>
                  <div class="pl-td">${t.desc}</div>
                </div>${idx < 3 ? `<div class="pl-arr">←</div>` : ""}`).join("")}
              </div>
            </div>
            <div class="p8-panel pl-bot">
              <div class="p8-ptitle" style="margin-bottom:10px"><span>۵ بازی کلاسیک کنکور: انتخاب برندهٔ s و i</span><span class="p8-pill amber">تزریق به پایین (${ltr("i = 0")}) هم مجاز است</span></div>
              <div class="pl-games">
                ${games.map((g, i) => `<div class="pl-g ${i === 4 ? "hl" : ""}">
                  <div class="pl-gl">${ltr(g.lang)}</div>
                  <div class="pl-gp">رشته: ${ltr(g.pick)}</div>
                  <div class="pl-gm"><span class="p8-chip ${i === 4 ? "amber" : ""}">${g.moveHtml}</span></div>
                  <div class="pl-gw">${g.whyHtml}</div>
                </div>`).join("")}
              </div>
            </div>
          </div>`,
          extraCss: SHARED_CSS + `
            .pl-wrap { flex: 1; display: flex; flex-direction: column; gap: 14px; min-height: 0; }
            .pl-top { flex: 0 0 auto; padding: 13px 18px; }
            .pl-bot { flex: 1; padding: 13px 18px; }
            .pl-turns { display: flex; align-items: stretch; gap: 8px; }
            .pl-turn { flex: 1; border-radius: 12px; padding: 10px 12px; border: 1.5px solid #cbd5e1; background: #f8fafc; display: flex; flex-direction: column; gap: 5px; }
            .pl-turn.you { background: #f0fdfa; border-color: #5eead4; }
            .pl-turn.opp { background: #fffbeb; border-color: #fde68a; }
            .pl-th { display: flex; align-items: center; justify-content: space-between; font-size: 13px; }
            .pl-turn.you .pl-th b { color: #0f766e; }
            .pl-turn.opp .pl-th b { color: #b45309; }
            .pl-num { font-size: 11px; font-weight: 800; color: #475569; }
            .pl-td { font-size: 12px; font-weight: 700; color: #1e293b; line-height: 1.45; }
            .pl-arr { display: flex; align-items: center; font-size: 18px; font-weight: 900; color: #0284c7; }
            .pl-games { flex: 1; display: grid; grid-template-columns: repeat(5, 1fr); gap: 10px; align-items: center; }
            .pl-g { background: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 13px 11px; display: flex; flex-direction: column; gap: 11px; height: 100%; justify-content: center; }
            .pl-g.hl { background: #fffbeb; border-color: #fcd34d; }
            .pl-gl { font-size: 14px; font-weight: 900; color: #0f172a; text-align: center; background: #e2e8f0; border-radius: 8px; padding: 7px 5px; }
            .pl-g.hl .pl-gl { background: #fef3c7; color: #92400e; }
            .pl-gp { font-size: 11.8px; font-weight: 700; color: #334155; }
            .pl-gm { display: flex; }
            .pl-gw { font-size: 11.4px; font-weight: 600; color: #475569; line-height: 1.5; }
          `,
        });
      },
    },

    // 10. Deadlock & Banker's Algorithm
    {
      slug: "deadlock-bankers-algorithm",
      alt: "نمودار مثال الگوریتم بانکدار، بررسی سه درخواست و چهار شرط بن‌بست همراه با فرمول n(k−1)+1",
      caption: "ماتریس نیاز و نتیجهٔ ۳ درخواست الگوریتم بانکدار (رد درخواست P1 با وجود منبع آزاد) به همراه ۴ شرط بن‌بست و فرمول حداقل منبع بدون بن‌بست.",
      spec: () => baseHtml({
        badge: "درس‌نامهٔ سیستم‌های عامل · بن‌بست و الگوریتم بانکدار",
        title: "الگوریتم بانکدار: چرا گاهی منبع موجود است ولی باید رد شود؟",
        subtitle: "بررسی ۳ درخواست روی ماتریس نمونه با منابع آزاد (۱، ۱، ۲) و ۴ شرط لازم بن‌بست",
        source: "مثال حل‌شدهٔ درس‌نامهٔ بن‌بست کنکور کامپیوتر و UW-Madison CS 537",
        bodyHtml: `<div class="p8-split" style="grid-template-columns: 1.38fr 1fr">
          <div class="p8-panel">
            <div class="p8-ptitle"><span>مثال بانکدار: منابع آزاد اولیه ${ltr("(1, 1, 2)")}</span><span class="p8-pill">ترتیب امن: ${ltr("P2 → P1 → P3 → P4")}</span></div>
            <table class="p8-tbl" style="margin-bottom:10px">
              <thead><tr><th>درخواست</th><th>≤ نیاز؟</th><th>موجود؟</th><th>حالت بعدی امن؟</th><th>نتیجه</th></tr></thead>
              <tbody>
                <tr><td><b>${ltr("P2: (0, 1, 1)")}</b></td><td>بله</td><td>بله</td><td>بله</td><td><span class="p8-chip">✓ پذیرفته</span></td></tr>
                <tr><td><b>${ltr("P4: (1, 1, 0)")}</b></td><td>بله</td><td>بله</td><td>بله</td><td><span class="p8-chip">✓ پذیرفته</span></td></tr>
                <tr class="dl-rej"><td><b>${ltr("P1: (1, 0, 0)")}</b></td><td>بله</td><td>بله</td><td><b style="color:#be123c">نه (منبع ${ltr("A")} آزاد صفر)</b></td><td><span class="p8-chip rose">✕ رد</span></td></tr>
              </tbody>
            </table>
            <div class="dl-note">
              <b>نکتهٔ طلایی تست:</b> با دادن ${ltr("(1, 0, 0)")} به ${ltr("P1")}، منابع آزاد ${ltr("(0, 1, 2)")} می‌شود و هر چهار فرایند دست‌کم یک ${ltr("A")} نیاز دارند ← حالت <b>ناامن</b> (نه الزاماً بن‌بست قطعی، ولی بدون تضمین امنیت).
            </div>
            <div class="dl-formula">
              <span>فرمول سریع یک نوع منبع (${ltr("n")} فرایند، هر کدام حداکثر ${ltr("k")} واحد):</span>
              <b>حداقل منبع بدون بن‌بست: ${ltr("n(k − 1) + 1")}</b>
              <small>مثال: ۳ فرایند با نیاز ۳ ← ${fa(7)} واحد برای تضمین نبود بن‌بست</small>
            </div>
          </div>
          <div class="p8-panel">
            <div class="p8-ptitle"><span>۴ شرط لازم بن‌بست و راه شکستن</span><span class="p8-pill amber">هر ۴ شرط هم‌زمان</span></div>
            <div class="dl-conds">
              ${[
                ["۱. انحصار متقابل", "منبع هم‌زمان فقط دست یک فرایند است ← منابع اشتراکی"],
                ["۲. نگه‌داشتن و انتظار", "منبع دارد و منتظر بعدی است ← درخواست یک‌جا در شروع"],
                ["۳. عدم پس‌گرفتن اجباری", "نمی‌شود منبع را به زور گرفت ← مجاز کردن پس‌گرفتن"],
                ["۴. انتظار چرخشی", "زنجیرهٔ بستهٔ انتظار ← شماره‌گذاری صعودی منابع"],
              ].map(([t, d]) => `<div class="dl-c"><b>${esc(t)}</b><span>${esc(d)}</span></div>`).join("")}
            </div>
            <div class="p8-foot">گراف تخصیص منابع: تک‌نمونه ⇐ دور یعنی بن‌بست؛ چندنمونه ⇐ دور لازم است ولی کافی نیست.</div>
          </div>
        </div>`,
        extraCss: SHARED_CSS + `
          .dl-rej td { background: #fff1f2; }
          .dl-note { background: #f8fafc; border: 1px solid #cbd5e1; border-right: 4px solid #e11d48; border-radius: 10px; padding: 9px 12px; font-size: 11.8px; color: #334155; font-weight: 600; line-height: 1.5; margin-bottom: 10px; }
          .dl-formula { margin-top: auto; background: #f0fdfa; border: 1.5px solid #5eead4; border-radius: 11px; padding: 10px 13px; display: flex; flex-direction: column; gap: 4px; }
          .dl-formula span { font-size: 11.6px; font-weight: 700; color: #115e59; }
          .dl-formula b { font-size: 16px; color: #0f766e; }
          .dl-formula small { font-size: 11.2px; color: #475569; font-weight: 600; }
          .dl-conds { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 9px; }
          .dl-c { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 10px; padding: 9px 11px; display: flex; flex-direction: column; gap: 3px; }
          .dl-c b { font-size: 12.8px; color: #0f172a; }
          .dl-c span { font-size: 11.4px; color: #475569; font-weight: 600; }
        `,
      }),
    },

    // 11. Regular Languages, DFA & NFA
    {
      slug: "regular-languages-dfa-nfa",
      alt: "نمودار انفجار نمایی ۲ به توان k حالت‌ها در تبدیل NFA به DFA برای زبان kامین نماد از آخر ۱ است",
      caption: "مقایسهٔ تعداد حالت‌های NFA (رشد خطی k+1) با کوچک‌ترین DFA (رشد نمایی 2^k) برای k = 1 تا 5 به همراه جدول گذار DFA بخش‌پذیری بر ۳.",
      spec: () => {
        const blowup = [
          { k: 1, nfa: 2, dfa: 2 },
          { k: 2, nfa: 3, dfa: 4 },
          { k: 3, nfa: 4, dfa: 8 },
          { k: 4, nfa: 5, dfa: 16 },
          { k: 5, nfa: 6, dfa: 32 },
        ];
        return baseHtml({
          badge: "درس‌نامهٔ نظریه زبان‌ها و ماشین‌ها · ساخت زیرمجموعه‌ای",
          title: "زبان منظم، DFA و NFA: قدرت یکسان ولی رشد نمایی حالت‌ها",
          subtitle: "مقایسهٔ NFA و کوچک‌ترین DFA برای زبان «kاُمین نماد از آخر ۱ است» همراه با DFA بخش‌پذیری بر ۳",
          source: "جدول‌های درس‌نامهٔ DFA و NFA کنکور کامپیوتر و MIT 18.404J (Lec 2)",
          bodyHtml: `<div class="p8-split" style="grid-template-columns: 1.42fr 1fr">
            <div class="p8-panel">
              <div class="p8-ptitle"><span>تعداد حالت‌ها: «${ltr("k")}اُمین نماد از آخر ۱ است»</span><span class="p8-pill rose">انفجار ${ltr("2^k")} در DFA</span></div>
              <div class="rg-leg">
                <span><i style="background:#0d9488"></i>حالت‌های NFA (${ltr("k + 1")})</span>
                <span><i style="background:#2563eb"></i>حالت‌های کوچک‌ترین DFA (${ltr("2^k")})</span>
              </div>
              <div class="rg-bars">
                ${blowup.map((r) => `<div class="rg-row">
                  <div class="rg-k">${ltr(`k = ${r.k}`)}</div>
                  <div class="rg-pair">
                    <div class="rg-line"><div class="rg-track"><div class="rg-fill teal" style="width:${(r.nfa / 32) * 100}%"></div></div><span>${fa(r.nfa)} حالت</span></div>
                    <div class="rg-line"><div class="rg-track"><div class="rg-fill blue" style="width:${(r.dfa / 32) * 100}%"></div></div><b>${fa(r.dfa)} حالت</b></div>
                  </div>
                </div>`).join("")}
              </div>
              <div class="p8-foot">تبدیل NFA با ${ltr("n")} حالت به DFA با ساخت زیرمجموعه‌ای می‌تواند تا ${ltr("2ⁿ")} حالت بسازد.</div>
            </div>
            <div class="p8-panel">
              <div class="p8-ptitle"><span>هم‌ارزی سه‌گانه و DFA بخش‌پذیر بر ۳</span><span class="p8-pill">قدرت برابر</span></div>
              <div class="rg-eq">
                <span>DFA</span><b>⇔</b><span>NFA</span><b>⇔</b><span>عبارت منظم</span>
              </div>
              <div style="font-size:12.2px;font-weight:800;color:#334155;margin:10px 0 6px">جدول گذار عددهای دودویی بخش‌پذیر بر ۳:</div>
              <table class="p8-tbl">
                <thead><tr><th>حالت (باقی‌مانده)</th><th>با خواندن ۰</th><th>با خواندن ۱</th></tr></thead>
                <tbody>
                  <tr><td><b>۰ (شروع و پذیرش)</b></td><td>۰</td><td>۱</td></tr>
                  <tr><td><b>۱</b></td><td>۲</td><td>۰</td></tr>
                  <tr><td><b>۲</b></td><td>۱</td><td>۲</td></tr>
                </tbody>
              </table>
              <div class="p8-foot">به‌ازای هر بیت ${ltr("b")}، باقی‌ماندهٔ جدید برابر ${ltr("(2r + b) mod 3")} است؛ نامنظم بودن با لم تزریق یا مایهیل–نرود ثابت می‌شود.</div>
            </div>
          </div>`,
          extraCss: SHARED_CSS + `
            .rg-leg { display: flex; gap: 16px; font-size: 12px; font-weight: 700; color: #334155; margin-bottom: 10px; }
            .rg-leg i { display: inline-block; width: 12px; height: 12px; border-radius: 3px; margin-left: 5px; vertical-align: middle; }
            .rg-bars { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 10px; }
            .rg-row { display: flex; align-items: center; gap: 12px; }
            .rg-k { width: 58px; flex-shrink: 0; font-size: 13px; font-weight: 800; color: #0f172a; background: #f1f5f9; border: 1px solid #cbd5e1; border-radius: 8px; padding: 7px 4px; text-align: center; }
            .rg-pair { flex: 1; display: flex; flex-direction: column; gap: 4px; }
            .rg-line { display: flex; align-items: center; gap: 8px; }
            .rg-track { flex: 1; height: 15px; background: #f1f5f9; border-radius: 5px; overflow: hidden; }
            .rg-fill { height: 100%; border-radius: 5px; }
            .rg-fill.teal { background: #0d9488; }
            .rg-fill.blue { background: linear-gradient(90deg, #2563eb, #38bdf8); }
            .rg-line span { width: 56px; font-size: 11.5px; font-weight: 700; color: #0f766e; }
            .rg-line b { width: 56px; font-size: 12px; font-weight: 800; color: #1d4ed8; }
            .rg-eq { display: flex; align-items: center; justify-content: center; gap: 10px; background: #f0fdfa; border: 1.5px solid #5eead4; border-radius: 12px; padding: 11px; }
            .rg-eq span { background: #ffffff; border: 1px solid #99f6e4; color: #0f766e; font-size: 13px; font-weight: 800; padding: 5px 12px; border-radius: 8px; }
            .rg-eq b { color: #0f766e; font-size: 16px; }
          `,
        });
      },
    },

    // 12. Process Synchronization
    {
      slug: "process-synchronization",
      alt: "جدول مقایسهٔ سه تلاش ناحیهٔ بحرانی، الگوریتم پترسون و تلهٔ ترتیب P(empty) و P(mutex) در سمافور",
      caption: "مقایسهٔ سه تلاش کلاسیک ناحیهٔ بحرانی (تا الگوریتم پترسون) به همراه خطای رایج جابه‌جایی P(mutex) و P(empty) در مسئلهٔ تولیدکننده و مصرف‌کننده.",
      spec: () => baseHtml({
        badge: "درس‌نامهٔ سیستم‌های عامل · ناحیهٔ بحرانی و سمافور",
        title: "همگام‌سازی فرایندها: از الگوریتم پترسون تا تلهٔ ترتیب سمافورها",
        subtitle: "مقایسهٔ سه تلاش ناحیهٔ بحرانی و علت ایجاد بن‌بست هنگام جابه‌جایی P(empty) و P(mutex)",
        source: "درس‌نامهٔ همگام‌سازی فرایندها کنکور کامپیوتر و OSTEP (Locks & Semaphores)",
        bodyHtml: `<div class="p8-split" style="grid-template-columns: 1.15fr 1fr">
          <div class="p8-panel">
            <div class="p8-ptitle"><span>مقایسهٔ سه تلاش برای ناحیهٔ بحرانی</span><span class="p8-pill">۳ شرط: انحصار، پیشرفت، انتظار محدود</span></div>
            <table class="p8-tbl" style="margin-bottom:12px">
              <thead><tr><th>تلاش</th><th>انحصار متقابل</th><th>خطر گیر کردن؟</th></tr></thead>
              <tbody>
                <tr><td><b>۱. اول بررسی، بعد پرچم</b></td><td><span class="p8-chip rose">شکسته می‌شود</span></td><td>نه</td></tr>
                <tr><td><b>۲. اول پرچم، بعد بررسی</b></td><td><span class="p8-chip">حفظ می‌شود</span></td><td><span class="p8-chip rose">بله (هر دو منتظر)</span></td></tr>
                <tr class="ps-ok"><td><b>۳. الگوریتم پترسون</b></td><td><span class="p8-chip">✓ حفظ می‌شود</span></td><td><span class="p8-chip">✓ نه (هر ۳ شرط)</span></td></tr>
              </tbody>
            </table>
            <div class="ps-box">
              <b>پیش‌فرض پترسون (۲ فرایند):</b> خواندن و نوشتن اتمی و سازگاری ترتیبی حافظه؛ هر دو پرچم بالا می‌رود ولی متغیر <b>نوبت (${ltr("turn")})</b> گرهٔ هم‌زمانی را می‌شکند.
            </div>
          </div>
          <div class="p8-panel">
            <div class="p8-ptitle"><span>تولیدکننده و مصرف‌کننده: تلهٔ ترتیب ${ltr("P")}ها</span><span class="p8-pill rose">پرتکرار در تست</span></div>
            <div class="sem-cards">
              <div class="sem-card good">
                <div class="sem-h"><b>✓ ترتیب درست (بدون بن‌بست)</b><span class="p8-chip">امن</span></div>
                <div class="sem-code">${ltr("P(empty) → P(mutex) → [درج] → V(mutex) → V(full)")}</div>
                <small>اول سمافور «منتظر شرط» (${ltr("empty/full")})، بعد قفل ${ltr("mutex")}.</small>
              </div>
              <div class="sem-card bad">
                <div class="sem-h"><b>✕ ترتیب اشتباه (بن‌بست قطعی!)</b><span class="p8-chip rose">Deadlock</span></div>
                <div class="sem-code">${ltr("P(mutex) → P(empty) → ...")}</div>
                <small>وقتی بافر پر است، تولیدکننده ${ltr("mutex")} را نگه می‌دارد و روی ${ltr("empty")} می‌ماند؛ مصرف‌کننده هم پشت ${ltr("mutex")} گیر می‌کند.</small>
              </div>
            </div>
            <div class="p8-foot">مقدار اولیهٔ سه سمافور: ${ltr("empty = N")} (ظرفیت بافر)، ${ltr("full = 0")}، ${ltr("mutex = 1")}.</div>
          </div>
        </div>`,
        extraCss: SHARED_CSS + `
          .ps-ok td { background: #f0fdfa; }
          .ps-box { margin-top: auto; background: #eff6ff; border: 1.5px solid #bfdbfe; border-radius: 11px; padding: 11px 13px; font-size: 12px; font-weight: 600; color: #1e3a8a; line-height: 1.55; }
          .sem-cards { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 12px; }
          .sem-card { border-radius: 12px; padding: 11px 13px; border: 1.5px solid #e2e8f0; display: flex; flex-direction: column; gap: 6px; }
          .sem-card.good { background: #f0fdfa; border-color: #5eead4; }
          .sem-card.bad { background: #fff1f2; border-color: #fda4af; }
          .sem-h { display: flex; justify-content: space-between; align-items: center; font-size: 13px; color: #0f172a; }
          .sem-code { background: #0f172a; color: #f8fafc; border-radius: 8px; padding: 8px 10px; font-size: 12px; text-align: center; }
          .sem-card small { font-size: 11.4px; font-weight: 600; color: #334155; line-height: 1.45; }
        `,
      }),
    },

    // 13. PhD Computer Engineering 1406 (Set 2354)
    {
      slug: "phd-computer-engineering-1406",
      alt: "نقشهٔ رسمی مواد امتحانی، گروه‌های درسی و رشته‌های مجاز دکتری مهندسی و علم کامپیوتر ۱۴۰۶ (مجموعه ۲۳۵۴)",
      caption: "ساختار رسمی مجموعهٔ ۲۳۵۴ دکتری ۱۴۰۶ (مهندسی و علم کامپیوتر): ۳ گروه درسی در کد ترکیب ۱، فهرست ۱۱ عنوان امتحانی و شرط ۱۹ رشتهٔ کارشناسی ارشد مجاز.",
      spec: () => baseHtml({
        badge: "راهنمای رسمی دکتری ۱۴۰۶ · کد مجموعه ۲۳۵۴",
        title: "دکتری مهندسی و علم کامپیوتر ۱۴۰۶: مواد امتحانی و رشته‌های مجاز",
        subtitle: "مجموعهٔ ۲۳۵۴ سازمان سنجش — کد ترکیب ۱ (گروه‌های ۱، ۲ و ۳) با شرط فهرست مشخص رشته‌های ارشد",
        source: "جدول مجموعه‌های امتحانی دکتری نیمه‌متمرکز سال ۱۴۰۶ سازمان سنجش (regphd1406.pdf)",
        bodyHtml: `<div class="phd-wrap">
          <div class="phd-kpis">
            <div class="phd-kpi"><span>کد مجموعه</span><b>۲۳۵۴</b></div>
            <div class="phd-kpi"><span>کد ترکیب</span><b>۱ (گروه‌های ۱، ۲، ۳)</b></div>
            <div class="phd-kpi"><span>رشته‌های ارشد مجاز</span><b>۱۹ رشتهٔ مشخص</b></div>
            <div class="phd-kpi"><span>رشته‌های پذیرش</span><b>۳ رشته (با دفاع سایبری)</b></div>
          </div>
          <div class="phd-cols3">
            <div class="p8-panel">
              <div class="p8-ptitle"><span>گروه ۱ · زبان</span><span class="p8-pill blue">۱ درس</span></div>
              <div class="phd-tags"><span>زبان انگلیسی</span></div>
              <div class="p8-foot">همراه با گروه‌های ۲ و ۳ در کد ترکیب ۱.</div>
            </div>
            <div class="p8-panel">
              <div class="p8-ptitle"><span>گروه ۲ · ریاضیات (کارشناسی)</span><span class="p8-pill">۳ درس</span></div>
              <div class="phd-tags">
                <span>ریاضیات گسسته</span>
                <span>آمار و احتمال مهندسی</span>
                <span>جبر خطی</span>
              </div>
              <div class="p8-foot">پایهٔ مشترک سه‌درس ریاضی مجموعهٔ ۲۳۵۴.</div>
            </div>
            <div class="p8-panel">
              <div class="p8-ptitle"><span>گروه ۳ · دروس تخصصی</span><span class="p8-pill amber">۷ درس</span></div>
              <div class="phd-tags two-col">
                <span>مبانی کامپیوتر و برنامه‌سازی</span>
                <span>مدارهای منطقی</span>
                <span>معماری کامپیوتر</span>
                <span>داده‌ساختارها و الگوریتم‌ها</span>
                <span>نظریه زبان‌ها و ماشین‌ها</span>
                <span>سیستم‌های عامل</span>
                <span>هوش مصنوعی</span>
              </div>
            </div>
          </div>
          <div class="phd-bar">
            <span><b>رشته‌های دکتری مجموعهٔ ۲۳۵۴:</b> مهندسی و علم کامپیوتر · علوم شناختی (رایانش و هوش مصنوعی) · مهندسی دفاع سایبری (پذیرش انحصاری دانشگاه جامع امام حسین ع)</span>
            <span class="p8-chip amber">شرط ارشد: ۱۹ رشتهٔ مرتبط (فهرست در متن)</span>
          </div>
        </div>`,
        extraCss: SHARED_CSS + `
          .phd-wrap { flex: 1; display: flex; flex-direction: column; gap: 13px; min-height: 0; }
          .phd-kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
          .phd-kpi { background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 13px; padding: 10px 14px; display: flex; flex-direction: column; gap: 3px; }
          .phd-kpi span { font-size: 11.5px; font-weight: 700; color: #64748b; }
          .phd-kpi b { font-size: 16.5px; font-weight: 900; color: #0f766e; }
          .phd-cols3 { flex: 1; display: grid; grid-template-columns: 0.72fr 0.95fr 1.55fr; gap: 14px; min-height: 0; }
          .phd-tags { display: flex; flex-direction: column; gap: 8px; }
          .phd-tags.two-col { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
          .phd-tags span { background: #f8fafc; border: 1px solid #e2e8f0; border-right: 4px solid #0d9488; border-radius: 9px; padding: 8px 11px; font-size: 12.5px; font-weight: 800; color: #0f172a; }
          .phd-bar { background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 10px 16px; display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 11.8px; font-weight: 600; color: #334155; }
        `,
      }),
    },

    // 14. PhD Computer Science & Bioinformatics 1406 (Set 2247)
    {
      slug: "phd-computer-science-1406",
      alt: "مقایسهٔ دو کد ترکیب امتحانی مجموعه ۲۲۴۷ دکتری علوم کامپیوتر و بیوانفورماتیک ۱۴۰۶",
      caption: "تفکیک رسمی دو کد ترکیب مجموعهٔ ۲۲۴۷ دکتری ۱۴۰۶: علوم کامپیوتر (ترکیب ۱ با گروه‌های ۱، ۲ و ۳ در ۵ گرایش) در برابر بیوانفورماتیک (ترکیب ۲ با گروه‌های ۱ و ۴).",
      spec: () => baseHtml({
        badge: "راهنمای رسمی دکتری ۱۴۰۶ · کد مجموعه ۲۲۴۷",
        title: "دکتری علوم کامپیوتر و بیوانفورماتیک ۱۴۰۶: دو ترکیب کاملاً مجزا",
        subtitle: "یک کد مجموعه (۲۲۴۷) با دو دفترچهٔ درسی متفاوت · قید «تمامی رشته‌ها» برای داوطلبان مجاز",
        source: "جدول مجموعه‌های امتحانی دکتری نیمه‌متمرکز سال ۱۴۰۶ سازمان سنجش (regphd1406.pdf)",
        bodyHtml: `<div class="phd-wrap">
          <div class="phd-kpis">
            <div class="phd-kpi"><span>کد مجموعه</span><b>۲۲۴۷</b></div>
            <div class="phd-kpi"><span>رشته‌های ارشد مجاز</span><b>تمامی رشته‌ها</b></div>
            <div class="phd-kpi"><span>علوم کامپیوتر</span><b>ترکیب ۱ (۵ گرایش)</b></div>
            <div class="phd-kpi"><span>بیوانفورماتیک</span><b>ترکیب ۲ (مسیر مجزا)</b></div>
          </div>
          <div class="p8-split" style="grid-template-columns: 1.12fr 1fr">
            <div class="p8-panel" style="border-top: 4px solid #0d9488">
              <div class="p8-ptitle"><span>کد ترکیب ۱ · علوم کامپیوتر</span><span class="p8-pill">گروه‌های ۱، ۲ و ۳</span></div>
              <div class="cs-blk"><b>گروه ۱:</b> زبان انگلیسی</div>
              <div class="cs-blk"><b>گروه ۲ (سطح کارشناسی):</b> ساختمان داده و الگوریتم · مبانی منطق · مبانی ترکیبیات · جبر خطی عددی</div>
              <div class="cs-blk"><b>گروه ۳ (سطح ارشد):</b> نظریه الگوریتم پیشرفته</div>
              <div class="p8-foot">۵ ردیف گرایش در ترکیب ۱: علوم کامپیوتر (بدون گرایش)، محاسبات نرم و هوش مصنوعی، نظریه سیستم‌ها، نظریه محاسبه، محاسبات علمی.</div>
            </div>
            <div class="p8-panel" style="border-top: 4px solid #2563eb">
              <div class="p8-ptitle"><span>کد ترکیب ۲ · بیوانفورماتیک</span><span class="p8-pill blue">گروه‌های ۱ و ۴</span></div>
              <div class="cs-blk"><b>گروه ۱:</b> زبان انگلیسی</div>
              <div class="cs-blk blue"><b>گروه ۴ (عناوین اختصاصی):</b> زیست‌شناسی سلولی و مولکولی · آمار و احتمال · ساختمان داده و الگوریتم · ریاضیات گسسته</div>
              <div class="cs-diff">بدون گروه‌های ۲ و ۳ (بدون منطق، ترکیبیات، جبر خطی عددی و نظریه الگوریتم پیشرفته).</div>
              <div class="p8-foot">نکتهٔ کلیدی: زبان انگلیسی و «ساختمان داده و الگوریتم» فصل مشترک هر دو ترکیب‌اند؛ باقی دروس کاملاً متفاوت‌اند.</div>
            </div>
          </div>
        </div>`,
        extraCss: SHARED_CSS + `
          .phd-wrap { flex: 1; display: flex; flex-direction: column; gap: 13px; min-height: 0; }
          .phd-kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
          .phd-kpi { background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 13px; padding: 10px 14px; display: flex; flex-direction: column; gap: 3px; }
          .phd-kpi span { font-size: 11.5px; font-weight: 700; color: #64748b; }
          .phd-kpi b { font-size: 16px; font-weight: 900; color: #0f766e; }
          .cs-blk { background: #f8fafc; border: 1px solid #e2e8f0; border-right: 4px solid #0d9488; border-radius: 10px; padding: 10px 13px; font-size: 12.6px; font-weight: 600; color: #1e293b; line-height: 1.55; margin-bottom: 9px; }
          .cs-blk.blue { border-right-color: #2563eb; background: #eff6ff; border-color: #bfdbfe; }
          .cs-diff { background: #fffbeb; border: 1px solid #fde68a; border-radius: 10px; padding: 9px 12px; font-size: 11.8px; font-weight: 700; color: #92400e; }
        `,
      }),
    },

    // 15. PhD Information Technology 1406 (Set 2358)
    {
      slug: "phd-information-technology-1406",
      alt: "نقشهٔ رسمی مواد امتحانی مجموعه ۲۳۵۸ دکتری مهندسی فناوری اطلاعات ۱۴۰۶ و مقایسه با ۲۳۵۴ و ۲۲۴۷",
      caption: "ساختار رسمی مجموعهٔ ۲۳۵۸ دکتری مهندسی فناوری اطلاعات ۱۴۰۶: ۳ گروه درسی (۹ عنوان امتحانی)، قید «تمامی رشته‌ها» و مقایسه با دو مجموعهٔ هم‌خانواده.",
      spec: () => baseHtml({
        badge: "راهنمای رسمی دکتری ۱۴۰۶ · کد مجموعه ۲۳۵۸",
        title: "دکتری مهندسی فناوری اطلاعات ۱۴۰۶: مواد آزمون و شرایط شرکت",
        subtitle: "مجموعهٔ ۲۳۵۸ سازمان سنجش — کد ترکیب ۱ (گروه‌های ۱، ۲ و ۳) با قید «تمامی رشته‌ها»",
        source: "جدول مجموعه‌های امتحانی دکتری نیمه‌متمرکز سال ۱۴۰۶ سازمان سنجش (regphd1406.pdf)",
        bodyHtml: `<div class="phd-wrap">
          <div class="phd-kpis">
            <div class="phd-kpi"><span>کد مجموعه</span><b>۲۳۵۸</b></div>
            <div class="phd-kpi"><span>رشته‌های ارشد مجاز</span><b>تمامی رشته‌ها</b></div>
            <div class="phd-kpi"><span>کد ترکیب</span><b>۱ (گروه‌های ۱، ۲، ۳)</b></div>
            <div class="phd-kpi"><span>تعداد عناوین درسی</span><b>۹ عنوان (۱ + ۲ + ۶)</b></div>
          </div>
          <div class="phd-cols3">
            <div class="p8-panel">
              <div class="p8-ptitle"><span>گروه ۱ · زبان</span><span class="p8-pill blue">۱ درس</span></div>
              <div class="phd-tags"><span>زبان انگلیسی</span></div>
              <div class="p8-foot">بخش عمومی مشترک در کد ترکیب ۱.</div>
            </div>
            <div class="p8-panel">
              <div class="p8-ptitle"><span>گروه ۲ · ریاضیات</span><span class="p8-pill">۲ درس</span></div>
              <div class="phd-tags">
                <span>ریاضیات گسسته</span>
                <span>آمار و احتمال مهندسی</span>
              </div>
              <div class="p8-foot">برخلاف ۲۳۵۴، جبر خطی در این گروه نیست.</div>
            </div>
            <div class="p8-panel">
              <div class="p8-ptitle"><span>گروه ۳ · دروس تخصصی</span><span class="p8-pill amber">۶ درس</span></div>
              <div class="phd-tags two-col">
                <span>مبانی کامپیوتر و برنامه‌سازی</span>
                <span>داده‌ساختارها و الگوریتم‌ها</span>
                <span>سیستم‌های عامل</span>
                <span>شبکه‌های کامپیوتری</span>
                <span>طراحی پایگاه داده‌ها</span>
                <span>هوش مصنوعی</span>
              </div>
            </div>
          </div>
          <div class="phd-bar">
            <span><b>تفاوت کلیدی ۲۳۵۸ با ۲۳۵۴:</b> وجود <b>شبکه‌های کامپیوتری</b> و <b>طراحی پایگاه داده‌ها</b> به‌جای مدار منطقی، معماری کامپیوتر و نظریه زبان‌ها</span>
            <span class="p8-chip">باز برای تمامی رشته‌های کارشناسی ارشد</span>
          </div>
        </div>`,
        extraCss: SHARED_CSS + `
          .phd-wrap { flex: 1; display: flex; flex-direction: column; gap: 13px; min-height: 0; }
          .phd-kpis { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
          .phd-kpi { background: #ffffff; border: 1.5px solid #cbd5e1; border-radius: 13px; padding: 10px 14px; display: flex; flex-direction: column; gap: 3px; }
          .phd-kpi span { font-size: 11.5px; font-weight: 700; color: #64748b; }
          .phd-kpi b { font-size: 16px; font-weight: 900; color: #0f766e; }
          .phd-cols3 { flex: 1; display: grid; grid-template-columns: 0.72fr 0.95fr 1.55fr; gap: 14px; min-height: 0; }
          .phd-tags { display: flex; flex-direction: column; gap: 8px; }
          .phd-tags.two-col { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
          .phd-tags span { background: #f8fafc; border: 1px solid #e2e8f0; border-right: 4px solid #0284c7; border-radius: 9px; padding: 8px 11px; font-size: 12.5px; font-weight: 800; color: #0f172a; }
          .phd-bar { background: #ffffff; border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 10px 16px; display: flex; align-items: center; justify-content: space-between; gap: 12px; font-size: 12px; font-weight: 600; color: #334155; }
        `,
      }),
    },
  ];
}
