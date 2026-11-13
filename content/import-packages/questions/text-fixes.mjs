// Corrections to the bank's text, checked against the booklet crop. build.mjs
// applies them before packing: `options` replaces an option's text, `stem`
// is a list of [wrong, right] replacements in the stem, `append` is text that
// follows the stem (a program, a matrix, a language the bank never typed),
// `fullStem` replaces the whole stem, `table` is a table block after the stem and `figures` are drawings already
// cut from the booklet (paths under the bank root) that follow it. Each fix is
// logged in ../bank-corrections.md.

const code = (lines) => "```\n" + lines.join("\n") + "\n```";

export const TEXT_FIXES = new Map([
  // IT 1402 q30: the booklet says oranges come in multiples of 3; the bank typed «مضرب ۲».
  ["kunkurcomputer-q-1276-1402-758F-030", { stem: [["تعداد پرتقال‌ها مضرب ۲ باشد", "تعداد پرتقال‌ها مضرب ۳ باشد"]] }],
  // CS 1392 q63: the booklet's option 3 is ۱۲۰ (the Huffman merge cost), the bank typed 125.
  ["kunkurcomputer-q-1209-1392-370C-063", { options: { 3: "$120$" } }],
  // Stems that point at a function, graph, table or circuit the bank never carried (2026-10-20 audit of
  // stems that refer to «زیر/روبه‌رو» with nothing attached). Each drawing is the clean hand cut, checked
  // against the booklet crop; the two tables are typed.
  ["kunkurcomputer-q-1277-1381-b0-139", {
    stem: [["تابع زیر را در نظر بگیرید:\n", "تابع زیر را در نظر بگیرید:\n![](ce1381_q0139_component.png)\n"]],
    figures: ["outputs/source_fidelity/assets/ce_next20/ce1381_q0139_component.png"],
  }],
  ["kunkurcomputer-q-1277-1382-b0-052", { figures: ["outputs/source_fidelity/assets/ce_next20/ce1382_q0052_component.png"] }],
  ["kunkurcomputer-q-1277-1383-b0-043", {
    stem: [["تابع زیر را در نظر می‌گیریم.", "تابع زیر را در نظر می‌گیریم.\n![](ce1383_q0043_component.png)\n"]],
    figures: ["outputs/source_fidelity/assets/ce_following20/ce1383_q0043_component.png"],
  }],
  ["kunkurcomputer-q-1277-1386-b0-043", {
    figures: ["outputs/source_fidelity/assets/ce_third20/ce1386_q0043_component_1.png", "outputs/source_fidelity/assets/ce_third20/ce1386_q0043_component_2.png"],
  }],
  ["kunkurcomputer-q-1277-1390-b2-057", {
    table: {
      headers: ["", "A", "B", "C", "D", "E"],
      rows: [
        ["A", "", "۱۰", "۸", "۲", ""],
        ["B", "۱۰", "", "۲", "", "۲"],
        ["C", "۸", "", "", "۲", "۶"],
        ["D", "۲", "", "۲", "", "۹"],
        ["E", "", "۲", "۶", "۹", ""],
      ],
    },
  }],
  ["kunkurcomputer-q-1277-1390-b1-078", {
    table: {
      headers: ["زمان ورود درخواست", "۰", "۱۰", "۲۰", "۷۰", "۸۰", "۹۰"],
      rows: [["سیلندر درخواست‌شده", "۲۱", "۷۵", "۱۶", "۶۸", "۲", "۱۷"]],
    },
  }],
  ["kunkurcomputer-q-1277-1391-b1-050", {
    stem: [["تابع روبه‌رو را در نظر بگیرید.", "تابع زیر را در نظر بگیرید.\n![](doc-95fb09b12836fade-q-0050-C-code.png)\n"]],
    figures: ["outputs/source_fidelity/assets/ce_technical_07/doc-95fb09b12836fade-q-0050-C-code.png"],
  }],
  ["kunkurcomputer-q-2355-1402-b0-010", { figures: ["outputs/phd_question_bank/assets/1402/phd-1402-7fc9cab5307f7cda-q0010-figure.png"] }],
  // CE 1389 q40: the stem points at «خلاصه اطلاعات زیر» but the bank never typed the table (2026-10-20).
  ["kunkurcomputer-q-1277-1389-b2-040", {
    table: {
      headers: ["", "نمونهٔ ۱", "نمونهٔ ۲", "نمونهٔ ۳"],
      rows: [
        ["اندازهٔ نمونهٔ iام", "۲", "۵", "۴"],
        ["میانگین نمونهٔ iام", "۶", "۸", "۴"],
        ["انحراف معیار نمونهٔ iام", "۰٫۷", "۱٫۰", "۱٫۱"],
      ],
    },
  }],
  // CS 1389 q57: option 2 is «۳ و ۱۰» in the booklet; the bank repeated option 4 (2026-10-20 text audit).
  ["kunkurcomputer-q-1209-1389-3077-057", { options: { 2: "‭۳ و ۱۰‬" } }],
  // CS 1382 q85: option 4 in the booklet says a path «does not exist» (وجود ندارد); the bank typed «وجود دارد».
  // IT 1402 q85: option 3 ends «به‌معنی اثبات‌ناپذیربودن گزاره است» in the booklet; the bank typed «اثبات‌پذیر بودن».
  ["kunkurcomputer-q-1276-1402-758F-085", { options: { 3: "در صورتی که نتیجه اعمال تجزیه در یکی از مراحل اثبات، تهی شود، به معنی اثبات‌ناپذیر بودن گزاره است." } }],
  // CE 1394 q47: the booklet prints the partitioned array as ⟨3,1,2,4,5,8,7,6,9⟩; the bank typed (2,1,3,…), which has four possible pivots.
  ["kunkurcomputer-q-1277-1394-b1-047", { stem: [["2,1,3,4,5,8,7,6,9", "3,1,2,4,5,8,7,6,9"]] }],
  ["kunkurcomputer-q-1209-1382-b0-085", { options: { 4: "بین تمام رئوس در M مسیری وجود ندارد." } }],
  // CS 1395 q93 (repeated as q185): option 3 was untyped and option 4 repeated option 1.
  ["kunkurcomputer-q-1209-1395-271F-093", { options: { 3: "زمان $O(n^3)$ و حافظهٔ $O(n^3)$", 4: "زمان $O(n^2)$ و حافظهٔ $O(n^3)$" } }],
  ["kunkurcomputer-q-1209-1395-271F-185", { options: { 3: "زمان $O(n^3)$ و حافظهٔ $O(n^3)$", 4: "زمان $O(n^2)$ و حافظهٔ $O(n^3)$" } }],

  // Typed from the booklet crop: the bank kept only the sentence that points at them.
  ["kunkurcomputer-q-1209-1382-b0-144", {
    append: "$$L=\\{w \\mid w\\in\\{\\{a\\}^*,\\{b\\}^*,\\{c\\}^*\\}\\ \\wedge\\ \\big((n_a(w)=n_b(w))\\ \\vee\\ (n_a(w)=n_c(w))\\ \\vee\\ (n_b(w)=n_c(w))\\big)\\}$$",
  }],
  ["kunkurcomputer-q-1209-1392-370C-088", {
    table: { headers: ["ماتریس", "A", "B", "C", "D"], rows: [["ابعاد", "10×100", "100×1", "1×20", "20×5"]] },
  }],
  ["kunkurcomputer-q-1209-1383-b0-139", {
    stem: [["($i=0,1$) و", "($i=0,1$) و $f(x)=5$ برای $x$ فرد و $f(x)=x+2$ برای $x$ زوج است."]],
  }],
  ["kunkurcomputer-q-1277-1383-b0-050", {
    append: code([
      "void sum (int m, int n, float s[ ][ ])",
      "{   int i, j;",
      "    for (j = 0; j < m; j++)",
      "    {   s[n-1][j] = 0;",
      "        for (i = 0; i < n-1; i++)",
      "            s[n-1][j] += s[i][j];",
      "    }",
      "}",
    ]),
  }],
  ["kunkurcomputer-q-1277-1383-b0-063", {
    table: { headers: ["P", "1", "2", "3", "4"], rows: [["1", "0", "0", "4", "2"], ["2", "4", "0", "4", "0"], ["3", "0", "1", "0", "0"], ["4", "0", "1", "0", "0"]] },
  }],
  ["kunkurcomputer-q-1277-1384-b0-053", {
    append: code([
      "function Test(n)",
      "    if n = 1 then",
      "        return 1",
      "    return 2 * Test(n/2) + 6 * n - 1;",
    ]),
  }],
  ["kunkurcomputer-q-1277-1389-b2-074", {
    append: code(["Push A", "Push B", "Push C", "Push D", "Push E", "Div", "SUB", "MUL", "ADD", "POP X"]),
  }],
  ["kunkurcomputer-q-1277-1389-b1-033", {
    stem: [["به صورت زیر استفاده کنیم.\n", "به صورت زیر استفاده کنیم.\n" + code(["for k = 1 to n do", "    for i = 1 to n do", "        for j = 1 to n do", "            (a) ............"]) + "\n"]],
  }],
  // The booklet prints the fourth and eighth columns blurred as «a» and «n»; the options name d and h.
  ["kunkurcomputer-q-1277-1389-b2-050-8e54dd", {
    table: { headers: ["رأس", "a", "b", "c", "d", "e", "f", "g", "h", "i"], rows: [["ورود", "1", "9", "8", "7", "5", "4", "2", "12", "13"], ["خروج", "18", "10", "11", "16", "6", "17", "3", "15", "14"]] },
  }],
  ["kunkurcomputer-q-1277-1390-b2-034", {
    stem: [["رویه زیر را اجرا می‌کنیم:\n", "رویه زیر را اجرا می‌کنیم:\n" + code([
      "MAYBESORT(A, N)",
      "1  k ← 0",
      "2  repeat",
      "3      k ← k + 1",
      "4      for i = 1 to N",
      "5          do B[i] ← A[A[i]]",
      "6      for i = 1 to N",
      "7          do A[i] ← B[i]",
      "8  until ∀ 1 ≤ i ≤ N: A[i] = i",
      "9  return k",
    ]) + "\n"]],
  }],

  // Drawings cut from the booklet without its text.
  ["kunkurcomputer-q-1209-1384-b0-117", { figures: ["outputs/cs_early_question_bank/assets/1384/q0117_original_automaton_crop_f5f194efe5264953.png"] }],
  ["kunkurcomputer-q-1209-1384-b0-121", { figures: ["outputs/cs_early_question_bank/assets/1384/q0121_original_automaton_crop_16cbb8b10bf00247.png"] }],
  ["kunkurcomputer-q-1277-1382-b0-060", { figures: ["outputs/algo_supplement/assets/1382/p0008_q060_graph.png"] }],
  ["kunkurcomputer-q-1277-1383-b0-052", { figures: ["outputs/algo_supplement/assets/1383/p0009_q052_binary_search_tree.png"] }],
  ["kunkurcomputer-q-1277-1384-b0-052", { figures: ["outputs/algo_supplement/assets/1384/supp-8c8a5c725791db05-p0013-q003-figure-1.png"] }],

  // The bank marked these ambiguous; compared with the booklet crop, the text is complete.
  ["kunkurcomputer-q-1209-1397-262F-092", { verified: true }],
  ["kunkurcomputer-q-1209-1398-861A-077", { verified: true }],
  ["kunkurcomputer-q-1209-1398-861A-085", { verified: true }],
  ["kunkurcomputer-q-1209-1398-861A-094", { verified: true }],
  ["kunkurcomputer-q-1209-1400-660A-085", { verified: true }],
  ["kunkurcomputer-q-1209-1404-460C-069", { verified: true }],
  // The booklet asks about «M»; the set the stem defines is R.
  ["kunkurcomputer-q-1209-1396-265A-212", { verified: true, stem: [["در مورد $M$", "در مورد $R$"]] }],
  // The booklet's «SL» is the language L.
  ["kunkurcomputer-q-1209-1402-760F-085", { verified: true, options: { 3: "برای زبان منظم $L$ که شامل $\\lambda$ نیست، می‌توان یک NFA بدون $\\lambda$ ارائه نمود که شامل یک state پایانی باشد و $L$ را بپذیرد. ($\\lambda$ همان بلانک است.)" } }],
  // The booklet prints the terminal c as «C» in Y → cY (and z for Z in 1403); the keys read it as c.
  // The grammar is typed in, so its crop (printed twice) goes.
  ["kunkurcomputer-q-1209-1402-760F-084", { verified: true, dropFigures: true, stem: [["Y&\\to CY", "Y&\\to cY"]] }],
  ["kunkurcomputer-q-1209-1403-259A-088", { verified: true, dropFigures: true, stem: [["$Y\\to CY\\mid\\epsilon$", "$Y\\to cY\\mid\\epsilon$"], ["$W\\to aWc\\mid z$", "$W\\to aWc\\mid Z$"]] }],
  // The program was two copies of one crop; typed as printed (the outer loop starts at i = 0).
  ["kunkurcomputer-q-1209-1400-660A-067", {
    verified: true,
    dropFigures: true,
    append: code(["k = 0", "for (i = 0; i < n; i = i + 1)", "    for (j = 1; j < n; j = j + i)", "        k = k + 1"]),
  }],

  // CS 1383 q110: the booklet runs 22313 instructions and gives B a CPI of 3; the bank typed 33333 and 2.
  ["kunkurcomputer-q-1209-1383-b0-110", { stem: [["با۳۳۳۳۳دستورالعمل", "با ۲۲۳۱۳ دستورالعمل"], ["روی B دارای CPI برابر۲ است", "روی B دارای CPI برابر ۳ است"]] }],
  // CS 1384 q140: a tridiagonal matrix has a_ij = 0 for |i-j| > 1; the booklet's «≥ 1» would leave only the diagonal.
  ["kunkurcomputer-q-1209-1384-b0-140", { stem: [["|i-j|\\ge1", "|i-j|>1"]] }],
  // CS 1383 q91: the distance table typed out in place of its crop.
  ["kunkurcomputer-q-1209-1383-b0-091", {
    dropFigures: true,
    table: { headers: ["رأس", "a", "b", "c", "d", "e", "f", "g", "h", "i", "j"], rows: [["فاصله تا a", "0", "2", "1", "5", "2", "4", "1", "2", "3", "5"]] },
  }],

  // CS 1399 q72: the booklet sorts a 10-element array; the bank typed 15.
  ["kunkurcomputer-q-1209-1399-462F-072", { stem: [["یک آرایه ۱۵ عنصری", "یک آرایه ۱۰ عنصری"]] }],
  // CE 1394 q113: Persian digits inside the formula.
  ["kunkurcomputer-q-1277-1394-b2-113", { stem: [["v_{۱۰۰}", "v_{100}"]] }],
  // CE 1395 q94: the bank left the definitions to the crop and the four formulas empty; typed from the booklet.
  ["kunkurcomputer-q-1277-1395-b2-094", {
    dropFigures: true,
    stem: [
      ["وزن‌دار G که", "وزن‌دار $G$ که"],
      [
        "فرض کنید ماتریس مجاورت گراف W=(wᵢⱼ) (n×n) باشد. تعریف‌ها و شرایط اولیه در تصویر آمده‌اند. اگر dᵢⱼ⁽ᵐ⁾ وزن کوتاه‌ترین مسیر i→j با حداکثر m یال باشد، کدام گزینه درست است؟",
        "فرض کنید ماتریس مجاورت گراف $W=(w_{ij})$ ($n\\times n$) باشد که:\n$$W[i,j]=\\begin{cases}w_{ij}&(i,j)\\in E\\\\\\infty&(i,j)\\notin E\\\\0&i=j\\end{cases}$$\nاگر $d_{ij}^{(m)}$ وزن کوتاه‌ترین مسیر $i\\leadsto j$ که حداکثر $m$ یال داشته باشد، و\n$$d_{ij}^{(0)}=\\begin{cases}0&i=j\\\\\\infty&i\\ne j\\end{cases}$$\nدر آن صورت کدام یک از گزینه‌های زیر درست است؟",
      ],
    ],
    options: {
      1: "$d_{ij}^{(m)}=\\min_{i\\le k<n}\\{d_{ik}^{(m-1)}+w_{kj}\\}$",
      2: "$d_{ij}^{(m)}=\\min_{1\\le k\\le n}\\{d_{ik}^{(m-1)}+w_{kj}\\}$",
      3: "$d_{ij}^{(m)}=\\min_{i\\le k\\le n}\\{d_{ik}^{(m-1)}+w_{kj}\\}$",
      4: "$d_{ij}^{(m)}=\\min_{i\\le k<j}\\{d_{ik}^{(m-1)}+w_{kj}\\}$",
    },
  }],
  // CE 1397 q55: the hash table was only in the crop; typed from the booklet (empty cells left blank).
  ["kunkurcomputer-q-1277-1397-b0-055", {
    table: {
      headers: ["خانه", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14", "15", "16", "17", "18"],
      rows: [["کلید", "5", "", "7", "", "", "", "11", "", "2", "9", "", "14", "", "3", "", "1", "4", "6"]],
    },
  }],
  // CE 1399 q86: option 1 asks about x = 4 (h(4) = 7), like options 2 and 3; the bank typed x = 2.
  ["kunkurcomputer-q-1277-1399-b0-086", { options: { 1: "احتمال آن که ورودی x = ۴ به خانه ۷ نگاشت شود برابر ۱ است." } }],
  // CE 1399 q91: the booklet's second item is A[i] = 3i + 2; the bank typed 2i + 3.
  ["kunkurcomputer-q-1277-1399-b0-091", { stem: [["A[i]=2i+3", "A[i]=3i+2"]] }],
  // CE 1400 q61: the booklet prints Pr[h(u) = h(u)]; the definition it states is for two values u and v.
  ["kunkurcomputer-q-1277-1400-b1-061", { stem: [["[h(u)=h(u)]", "[h(u)=h(v)]"]] }],
  // CE 1400 q66: the exchange-rate table was only in the page scan; typed from the booklet (row = from, column = to).
  ["kunkurcomputer-q-1277-1400-b1-066", {
    table: {
      headers: ["از / به", "D", "E", "P", "T"],
      rows: [
        ["D", "1", "1/1.2", "1/1.4", "25"],
        ["E", "1.2", "1", "1/1.1", "30"],
        ["P", "1.4", "1.1", "1", "35"],
        ["T", "1/25", "1/30", "1/35", "1"],
      ],
    },
  }],
  // CE 1402 q57: the loops were split over lines with a display formula inside; typed as a program.
  ["kunkurcomputer-q-1277-1402-b1-057", {
    stem: [["for(i=1 ; i<=n ; i++)", ""], ["for(j=1 ; j<=$$\\lfloor \\frac{n}{i} \\rfloor$$ ; j++)", ""], ["S.O ;", ""]],
    append: code(["for (i = 1; i <= n; i++)", "    for (j = 1; j <= floor(n / i); j++)", "        S.O;"]),
  }],
  // CE 1402 q64: algorithm B combines in O(n^3) in the booklet; the bank typed O(n^2).
  // CE 1392 q118: the heuristic table beside the graph was not in the figure crop; typed from the booklet.
  ["kunkurcomputer-q-1277-1392-b2-118", {
    table: { headers: ["گره", "h1", "h2"], rows: [["S", "3", "4"], ["A", "3", "2"], ["B", "4", "3"], ["C", "2", "1"], ["D", "3", "1"], ["G", "0", "0"]] },
  }],
  // CE 1395 q101: the options were only in the page scan; typed from the booklet (the grid image is attached).
  ["kunkurcomputer-q-1277-1395-b2-101", {
    options: { 1: "1, 2, 3", 2: "1, 2, 5", 3: "1, 4, 7", 4: "1, 4, 5" },
  }],
  // CE 1395 q104: the board image is attached and the options typed from the booklet.
  ["kunkurcomputer-q-1277-1395-b2-104", {
    figures: ["outputs/content_review/source_crops/doc-64e3de2de6db498a-q-0104-p30-b25-image.png"],
    options: { 1: "$(Q_3,3)$ یا $(Q_3,1)$", 2: "$(Q_3,3)$ یا $(Q_4,1)$", 3: "$(Q_4,4)$ یا $(Q_4,1)$", 4: "$(Q_4,4)$ یا $(Q_3,3)$" },
  }],
  // CE 1392 q102 and q103 share a schema printed above them in the booklet; it is added to each.
  ["kunkurcomputer-q-1277-1392-b2-102", { stem: [["دستور SQL زیر تاریخ تولد", "بانک اطلاعاتی زیر را در نظر بگیرید:\nPerson(pID, pName, sex, DoB): شناسه، نام، جنسیت و تاریخ تولد هر فرد.\nRel(pID1, pID2, pRel): رابطهٔ pRel بین دو شخص pID1 و pID2؛ به‌طور خاص pRel = 1 یعنی شخص با شناسهٔ pID2 پدر شخص با شناسهٔ pID1 است.\nدستور SQL زیر تاریخ تولد"]] }],
  ["kunkurcomputer-q-1277-1392-b2-103", { stem: [["عبارت جبر رابطه‌ای زیر", "بانک اطلاعاتی زیر را در نظر بگیرید:\nPerson(pID, pName, sex, DoB): شناسه، نام، جنسیت و تاریخ تولد هر فرد.\nRel(pID1, pID2, pRel): رابطهٔ pRel بین دو شخص pID1 و pID2؛ به‌طور خاص pRel = 1 یعنی شخص با شناسهٔ pID2 پدر شخص با شناسهٔ pID1 است.\nعبارت جبر رابطه‌ای زیر"]] }],
  // CE 1399 q103: the memory figure (16 frames, 6 of them shaded for the process) was not attached; described in words.
  ["kunkurcomputer-q-1277-1399-b0-103", { append: "(در شکل دفترچه، حافظهٔ اصلی ۱۶ فریم دارد که ۶ فریم آن، به‌صورت پراکنده، به این پردازه تخصیص داده شده است.)" }],
  // CE 1400 q102: the four options are columns of code (one per process) printed as a table; typed from the booklet.
  ["kunkurcomputer-q-1277-1400-b1-102", { options: {
    1: "‭P1: S1; Signal(a) | P2: Wait(a); S2; Signal(b) | P3: Wait(b); S3; Signal(c) | P4: Wait(c); S4‬",
    2: "‭P1: S1; Signal(a); Signal(b) | P2: Wait(b); S2; Signal(a) | P3: Wait(a); S3; Signal(b) | P4: Wait(a); Wait(b); S4‬",
    3: "‭P1: S1; Signal(a) | P2: Wait(a); S2; Signal(a); Signal(a) | P3: Wait(a); Wait(a); S3; Signal(a); Signal(a); Signal(a) | P4: Wait(a); Wait(a); Wait(a); S4; Signal(a); Signal(a); Signal(a); Signal(a)‬",
    4: "‭P1: S1; Wait(a); Signal(b); Signal(c) | P2: Wait(a); S2; Signal(b); Signal(c) | P3: Wait(a); Signal(b); S3; Signal(c) | P4: Wait(a); Signal(b); Signal(c); S4‬",
  } }],
  ["kunkurcomputer-q-1277-1400-b1-105", { stem: [["هیچ\n\nوقت", "هیچ وقت"]] }],
  // CE 1400 q106 and q107: the tables were only in the crops.
  ["kunkurcomputer-q-1277-1400-b1-106", { stem: [["به\n\nنحوی", "به نحوی"]], table: { headers: ["پردازه", "Period", "CPU Time"], rows: [["P1", "50", "25"], ["P2", "80", "x"]] } }],
  ["kunkurcomputer-q-1277-1400-b1-107", { stem: [["میانگین\n\nزمان", "میانگین زمان"], ["\n\n[جدول در تصویر منبع]", ""]], table: { headers: ["پردازه", "زمان", "اولویت"], rows: [["P1", "10 ms", "3"], ["P2", "1 ms", "1"], ["P3", "2 ms", "4"], ["P4", "1 ms", "5"], ["P5", "5 ms", "2"]] } }],
  // CE 1401 q101: the booklet's transfer rate is 50 MB/Sec; the bank typed 500.
  ["kunkurcomputer-q-1277-1401-b1-101", { stem: [["۵۰۰ MB/Sec", "۵۰ MB/Sec"]] }],
  // CE 1401 q102: the table was only in the crop.
  ["kunkurcomputer-q-1277-1401-b1-102", { stem: [["\n\n[جدول در تصویر منبع]", ""]], table: { headers: ["", "P1", "P2", "P3"], rows: [["مدت زمان CPU", "5", "20", "10"], ["دوره تناوب", "25", "50", "40"]] } }],
  // CE 1402 q98: the booklet's option 1 is 0.000003 (five zeros); the bank typed it the same as option 3.
  ["kunkurcomputer-q-1277-1402-b1-098", { options: { 1: "P < ۰/۰۰۰۰۰۳" } }],
  // CE 1402 q99: the tables were only in the crop.
  ["kunkurcomputer-q-1277-1402-b1-099", {
    append: "منابع آزاد (available): ‭r1 = 1، r2 = 5، r3 = 2، r4 = 0‬",
    tables: [{
      headers: ["فرایند", "تخصیص r1", "تخصیص r2", "تخصیص r3", "تخصیص r4", "حداکثر r1", "حداکثر r2", "حداکثر r3", "حداکثر r4"],
      rows: [
        ["P0", "0", "0", "1", "2", "0", "0", "1", "2"],
        ["P1", "1", "0", "0", "1", "1", "5", "1", "1"],
        ["P2", "1", "3", "0", "4", "2", "3", "5", "6"],
        ["P3", "0", "6", "3", "2", "0", "6", "7", "2"],
        ["P4", "0", "0", "1", "4", "0", "6", "5", "6"],
      ],
    }],
  }],
  // CE 1403 q97 and q99: line breaks in the middle of sentences.
  ["kunkurcomputer-q-1277-1403-b1-097", { stem: [["مقدار\n\nکوانتوم", "مقدار کوانتوم"], ["است\n\nکه", "است که"]] }],
  ["kunkurcomputer-q-1277-1403-b1-099", { stem: [["همچنین\n\nفرض", "همچنین فرض"], ["مدخل‌های\n\nجدول", "مدخل‌های جدول"], ["جدول\n\nصفحه", "جدول صفحه"], ["برای\n\nجدول", "برای جدول"]] }],
  // CE 1404 q97 and q99: line breaks in the middle of sentences.
  ["kunkurcomputer-q-1277-1404-b1-097", { stem: [["تکمیل\n\nIO", "تکمیل IO"], ["پردازنده\n\nدوهسته", "پردازنده دوهسته"]] }],
  ["kunkurcomputer-q-1277-1404-b1-099", { stem: [["دارای\n\nیک", "دارای یک"], ["عامل،\n\nچند", "عامل، چند"]] }],
  // CE 1397 q77: the booklet reads each option right to left (A's size, then B's); the bank typed them left to right.
  ["kunkurcomputer-q-1277-1397-b0-077", { options: { 2: "۱۴۰۰ - ۶۰۰", 3: "۹۰۰ - ۱۰۰" } }],
  // CE 1397 q78: line breaks in the middle of sentences.
  ["kunkurcomputer-q-1277-1397-b0-078", { stem: [["را\n\nیک", "را یک"], ["کامپیوتر\n\nA", "کامپیوتر A"], ["برای\n\nB", "برای B"], ["بسته\n\n۱۰۰۰", "بسته ۱۰۰۰"], ["ماند؟\n\n(مقادیری", "ماند؟\n(مقادیری"]] }],
  // Line breaks in the middle of sentences (bank OCR), joined.
  ["kunkurcomputer-q-1277-1393-b1-067", { stem: [["تعداد\n\nبلوک‌های", "تعداد بلوک‌های"]] }],
  ["kunkurcomputer-q-1277-1393-b1-068", { stem: [["در\n\nحالی", "در حالی"]] }],
  // CE 1394 q68: the booklet's code is C8FF; the bank typed CAFF.
  ["kunkurcomputer-q-1277-1394-b1-068", { stem: [["$CAFF_{16}$", "$C8FF_{16}$"]] }],
  // CE 1395 q66: the two numbers and the three encoded options were only in the crop.
  ["kunkurcomputer-q-1277-1395-b1-066", {
    append: "‭A = 0 | 111 | 0010‬\n‭B = 0 | 111 | 0001‬\n(به ترتیب S، E و F)",
    options: { 1: "‭0 | 111 | 0011‬", 2: "‭0 | 111 | 0010‬", 3: "‭0 | 111 | 0001‬", 4: "غیرقابل نمایش" },
  }],
  // CE 1395 q68: the TLB excerpt was only in the crop.
  ["kunkurcomputer-q-1277-1395-b1-068", { stem: [["\n\n[جدول در تصویر منبع]", ""]], table: { headers: ["قطعه (۴ بیت)", "صفحه (۱۲ بیت)", "بلوک (۱۲ بیت)"], rows: [["1", "2FF", "012"], ["5", "02A", "2A5"]] } }],
  // Line breaks in the middle of sentences (bank OCR), joined.
  ["kunkurcomputer-q-1277-1394-b1-067", { stem: [["ظرفیت\n\n512kByte", "ظرفیت 512kByte"], ["اندازه\n\nنشانه", "اندازه نشانه"]] }],
  // Line breaks in the middle of sentences (bank OCR), joined.
  ["kunkurcomputer-q-1277-1396-b1-071", { stem: [["۲۰٪\n\nاز", "۲۰٪ از"], ["این\n\nبرنامه", "این برنامه"]] }],
  ["kunkurcomputer-q-1277-1398-b0-073", { stem: [["روش\n\n$$A", "روش $$A"]] }],
  // CE 1399 q80: the memory contents were only in the crop.
  ["kunkurcomputer-q-1277-1399-b0-080", { table: { headers: ["آدرس", "محتوای حافظه"], rows: [["100", "100"], ["110", "-10"], ["120", "120"], ["130", "-12"]] } }],
  // Line breaks in the middle of sentences (bank OCR), joined.
  ["kunkurcomputer-q-1277-1399-b0-076", { stem: [["دارای\n\nگنجایش", "دارای گنجایش"]] }],
  ["kunkurcomputer-q-1277-1399-b0-077", { stem: [["دستور\n\nمختلف", "دستور مختلف"]] }],
  ["kunkurcomputer-q-1277-1399-b0-078", { stem: [["اضافه\n\nمی‌شوند،", "اضافه می‌شوند،"]] }],
  // Line breaks in the middle of sentences (bank OCR), joined.
  ["kunkurcomputer-q-1277-1400-b1-088", { stem: [["این\n\nعدد", "این عدد"]] }],
  // CE 1401 q89: the function table and the four options (a table of u, v, w, z) were only in the crop.
  ["kunkurcomputer-q-1277-1401-b1-089", {
    table: { headers: ["S1", "S0", "C0", "F"], rows: [["0", "0", "0", "A"], ["0", "0", "1", "A+1"], ["0", "1", "0", "A+B"], ["0", "1", "1", "A+B+1"], ["1", "0", "0", "A-1"], ["1", "0", "1", "A"], ["1", "1", "0", "A-B-1"], ["1", "1", "1", "A-B"]] },
    options: {
      1: String.raw`$u=0,\ v=b_i,\ w=1,\ z=b'_i$`,
      2: String.raw`$u=b_i,\ v=1,\ w=b'_i,\ z=0$`,
      3: String.raw`$u=0,\ v=b'_i,\ w=1,\ z=b_i$`,
      4: String.raw`$u=b'_i,\ v=0,\ w=b_i,\ z=1$`,
    },
  }],
  // CE 1402 q89: the four options are function tables printed only in the crop (rows S1S0Cin = 100, 101, 110, 111).
  ["kunkurcomputer-q-1277-1402-b1-089", { options: {
    1: "‭100: A-1 | 101: A | 110: A-B-1 | 111: A-B+1‬",
    2: "‭100: A-1 | 101: A | 110: A-B-1 | 111: A-B‬",
    3: "‭100: A | 101: A-1 | 110: A-B-1 | 111: A-B‬",
    4: "‭100: A | 101: A+1 | 110: A-B | 111: A-B+1‬",
  } }],
  // Line breaks in the middle of sentences (bank OCR), joined.
  ["kunkurcomputer-q-1277-1402-b1-083", { stem: [["آن\n\nکدام", "آن کدام"]] }],
  ["kunkurcomputer-q-1277-1402-b1-084", { stem: [["صرف\n\nمی‌شود.", "صرف می‌شود."]] }],
  ["kunkurcomputer-q-1277-1402-b1-085", { stem: [["دو\n\nثبات", "دو ثبات"], ["طراحی\n\nاین", "طراحی این"]] }],
  ["kunkurcomputer-q-1277-1402-b1-086", { stem: [["از\n\nیک", "از یک"], ["می‌توان\n\nاز", "می‌توان از"], ["بین\n\nخانه‌های", "بین خانه‌های"]] }],
  ["kunkurcomputer-q-1277-1402-b1-087", { stem: [["ظرفیت\n\n512", "ظرفیت 512"], ["offset)\n\nچند", "offset) چند"]] }],
  ["kunkurcomputer-q-1277-1402-b1-088", { stem: [["X\n\nt1:DR", "X\nt1:DR"], ["M[MAR]\n\nt2:M[MAR]", "M[MAR]\nt2:M[MAR]"], ["A\n\nt3:A", "A\nt3:A"]] }],
  // CE 1403 q84, q85 and q87: the tables and the four microprogram options were only in the crop; q88 drops a bank note.
  ["kunkurcomputer-q-1277-1403-b1-084", { stem: [["\n\n[جدول در تصویر منبع]", ""]], table: { headers: ["علامت", "توان", "مانتیس"], rows: [["1 bit", "3 bit", "4 bit"]] } }],
  ["kunkurcomputer-q-1277-1403-b1-085", { stem: [["\n\n[جدول در تصویر منبع]", ""]], table: {
    headers: ["", "درصد A", "درصد B", "درصد C", "درصد D", "CPI کلاس A", "CPI کلاس B", "CPI کلاس C", "CPI کلاس D"],
    rows: [["P1", "30", "20", "40", "10", "1", "3", "2", "1"], ["P2", "20", "50", "20", "10", "1", "1", "3", "2"]],
  } }],
  ["kunkurcomputer-q-1277-1403-b1-087", { options: {
    1: "‭NOP S JMP OVER / NOP U JMP FETCH‬",
    2: "‭NOP I CALL INDRCT / ACTDR U JMP NEXT / WRITE U JMP FETCH‬",
    3: "‭PCTAR U JMP NEXT / READ, INCPC U JMP NEXT / DRTAR‬",
    4: "‭READ U JMP NEXT / DRTAR U RET‬",
  } }],
  ["kunkurcomputer-q-1277-1403-b1-088", { stem: [[" جهت خواندن نیز در برش تصویر منبع حفظ شده است.", ""]] }],
  // CE 1404 q85: the four options are function tables printed only in the crop (rows S1S0Cin = 100, 101, 110, 111).
  ["kunkurcomputer-q-1277-1404-b1-085", { dropFigures: true, figures: ["outputs/content_review/source_crops/doc-aa34d7e9ba352ebc-q-0085-p20-b14-image.png"], options: {
    1: "‭100: A-1 | 101: A | 110: A-B-1 | 111: A-B‬",
    2: "‭100: A-1 | 101: A | 110: A-B-1 | 111: A-B+1‬",
    3: "‭100: A | 101: A-1 | 110: A-B-1 | 111: A-B‬",
    4: "‭100: A | 101: A+1 | 110: A-B | 111: A-B+1‬",
  } }],
  // Line breaks in the middle of sentences (bank OCR), joined.
  ["kunkurcomputer-q-1277-1401-b1-093", { stem: [["آوردن\n\nعملوندها", "آوردن عملوندها"], ["استفاده\n\nمی", "استفاده می"]] }],
  // CE 1405 q89: the three formula boxes under the circuit were dropped from the stem; typed from the booklet.
  ["kunkurcomputer-q-1277-1405-b1-089", { append: String.raw`$P_i, G_i$ Generator: $P_i=A'_i+B_i\cdot A_i$ و $G_i=A'_iB_i$
XOR Generator: $S_i=A_i\oplus B_i\oplus C_{i-1}$
C-Generator: $C_0=G_0+P_0C_{in}$، $C_1=G_1+P_1G_0+P_1P_2C_{in}$، …، $C_i=G_i+P_iG_{i-1}+P_iP_{i-1}G_{i-2}+\cdots+\prod_{i=1}^{n}P_iC_{in}$` }],
  // CE 1394 q59: the four options are circuits drawn only in the crop; described as drawn.
  ["kunkurcomputer-q-1277-1394-b1-059", { options: {
    1: String.raw`مالتی‌پلکسر $4\times1$ با ورودی‌های داده $I_0=0$، $I_1=C$، $I_2=1$، $I_3=0$ و خطوط انتخاب $S_1=B$ و $S_0=A$`,
    2: String.raw`مالتی‌پلکسر $2\times1$ با خط انتخاب A؛ ورودی ۰ خروجی گیت AND روی B و C، و ورودی ۱ برابر $\overline B$`,
    3: String.raw`دیکودر با ورودی‌های C (بیت ۰)، B (بیت ۱) و A (بیت ۲) و هشت خروجی؛ خروجی‌های ۳، ۴ و ۵ به یک گیت OR`,
    4: String.raw`دیکودر $2\times4$ با ورودی‌های B (بیت ۰) و A (بیت ۱)؛ خروجی ۱ با C به یک گیت AND و خروجی آن و خروجی ۲ به یک گیت OR`,
  } }],
  // Line breaks in the middle of sentences (bank OCR), joined.
  ["kunkurcomputer-q-1277-1393-b1-061", { stem: [["را\n\nبه", "را به"]] }],
  ["kunkurcomputer-q-1277-1393-b1-062", { stem: [["جمع\n\nحاصل", "جمع حاصل"]] }],
  // CE 1395 q60: the booklet's f1 is Σm(0,3,5,8,11,15) and its option 3 is Σm(1,3,7,8,9,14,15); the bank typed 2 for 3 in both.
  ["kunkurcomputer-q-1277-1395-b1-060", { stem: [["m(0,2,5,8,11,15)", "m(0,3,5,8,11,15)"]], options: { 3: String.raw`$f_2(a,b,c,d) = \sum m(1,3,7,8,9,14,15)$` } }],
  // CE 1395 q61: each option is a pair read right to left (PI, then EPI); written out so the order cannot flip.
  ["kunkurcomputer-q-1277-1395-b1-061", { options: { 1: "PI = ۴، EPI = ۰", 2: "PI = ۴، EPI = ۲", 3: "PI = ۶، EPI = ۲", 4: "PI = ۷، EPI = ۰" } }],
  // CE 1395 q62: the four options are output waveforms drawn only in the crop; described against the drawn X, Y and clock.
  ["kunkurcomputer-q-1277-1395-b1-062", { append: "شکل موج ورودی‌ها در دفترچه: ساعت سه پالس دارد و تغییر حالت در لبه‌های پایین‌رونده است. X هم‌زمان با لبهٔ بالاروندهٔ دوم ساعت از ۰ به ۱ می‌رود و ۱ می‌ماند. Y اندکی پیش از لبهٔ پایین‌روندهٔ سوم از ۰ به ۱ می‌رود و ۱ می‌ماند.", options: {
    1: "خروجی از لبهٔ پایین‌روندهٔ دوم ساعت ۱ می‌شود و با بالا رفتن Y به ۰ برمی‌گردد.",
    2: "خروجی از لبهٔ پایین‌روندهٔ دوم ساعت ۱ می‌شود و تا لبهٔ پایین‌روندهٔ سوم ۱ می‌ماند.",
    3: "خروجی همزمان با بالا رفتن X یک می‌شود و همزمان با بالا رفتن Y به ۰ برمی‌گردد.",
    4: "خروجی همزمان با بالا رفتن X یک می‌شود و تا لبهٔ پایین‌روندهٔ سوم ساعت ۱ می‌ماند.",
  } }],
  // CE 1396 q66: the four options are circuits drawn only in the crop; described as drawn.
  ["kunkurcomputer-q-1277-1396-b1-066", { options: {
    1: String.raw`دیکودر $2\times4$ با ورودی‌های B ($I_0$) و A ($I_1$)؛ $y_0$ با C و $y_3$ با $C'$ هر کدام به یک AND، و خروجی این دو AND و $y_1$ به یک OR`,
    2: String.raw`دیکودر $3\times8$ با ورودی‌های C ($I_0$)، B ($I_1$) و A ($I_2$)؛ خروجی‌های $y_1$، $y_2$، $y_3$ و $y_6$ به یک گیت AND`,
    3: String.raw`مالتی‌پلکسر $2\times1$ با انتخاب A؛ $I_0$ خروجی OR روی B و C و $I_1$ خروجی AND روی B و C`,
    4: String.raw`مالتی‌پلکسر $4\times1$ با ورودی‌های $I_0=C$، $I_1=1$، $I_2=0$، $I_3=C'$ و خطوط انتخاب $s_1=B$ و $s_0=A$`,
  } }],
  // CE 1397 q68: the state table was only in the crop.
  ["kunkurcomputer-q-1277-1397-b0-068", { stem: [["\n\n[جدول در تصویر منبع]", ""]], table: { headers: ["PS", "NS/Z (X=0)", "NS/Z (X=1)"], rows: [["A", "B/1", "A/0"], ["B", "A/1", "B/1"], ["C", "C/0", "D/1"], ["D", "E/0", "C/1"], ["E", "D/0", "E/1"]] } }],
  // CE 1398 q67: the two descriptions (Verilog and VHDL) were only in the crop.
  ["kunkurcomputer-q-1277-1398-b0-067", { append: "نسخهٔ وریلاگ:\n" + code([
    "module DQ(Q, D, M, N);",
    "    output Q;",
    "    input D, M, N;",
    "    reg Q;",
    "    always @(posedge M or negedge N)",
    "        if (N == 0) Q = 1'b0;",
    "        else Q = D;",
    "endmodule",
  ]) + "\nنسخهٔ VHDL:\n" + code([
    "architecture ARCH of DQ is",
    "begin",
    "    process(M, N)",
    "    begin",
    "        if (N = '0') then",
    "            Q <= '0';",
    "        elsif (rising_edge(M)) then",
    "            Q <= D;",
    "        end if;",
    "    end process;",
    "end ARCH;",
  ]) }],
  // CE 1398 q68: the four options are state sequences drawn with arrows only in the crop.
  ["kunkurcomputer-q-1277-1398-b0-068", { figures: ["outputs/content_review/source_crops/doc-80ceacadef3e68ab-q-0068-p15-b9-image.png"], options: {
    1: "‭000 → 011 → 110 → 010‬، و 010 به خودش برمی‌گردد",
    2: "‭000 → 011 → 110 → 010 → 000‬",
    3: "‭000 → 011 → 101 → 010 → 000‬",
    4: "‭000 → 011 → 101 → 110 → 100 → 000‬",
  } }],
  // Line breaks in the middle of sentences (bank OCR), joined.
  ["kunkurcomputer-q-1277-1397-b0-066", { stem: [["مینتترم\n\nبی", "مینتترم بی"]] }],
  ["kunkurcomputer-q-1277-1398-b0-065", { stem: [["انجام\n\nمی‌شود.", "انجام می‌شود."]] }],
  ["kunkurcomputer-q-1277-1398-b0-069", { stem: [["۱۰۱۱۰۱۰۰\n\nباشند،", "۱۰۱۱۰۱۰۰ باشند،"]] }],
  // CE 1399 q65: the state table was only in the crop (the x=1 entries of b, c and e are «e», checked enlarged).
  ["kunkurcomputer-q-1277-1399-b0-065", { table: { headers: ["PS", "NS/Output (x=0)", "NS/Output (x=1)"], rows: [["a", "f/0", "b/0"], ["b", "d/0", "e/0"], ["c", "f/0", "e/0"], ["d", "g/1", "a/0"], ["e", "d/0", "e/0"], ["f", "f/1", "b/1"], ["g", "g/0", "h/1"], ["h", "g/1", "a/0"]] } }],
  // CE 1399 q67: the bank read the booklet's «+» in option 1 as «-».
  ["kunkurcomputer-q-1277-1399-b0-067", { options: { 1: String.raw`$F'(X,Y,Z)=X'+(Y'+Z)(Y+Z')$` } }],
  // CE 1399 q72: the four options are circuits drawn only in the crop; described as drawn.
  ["kunkurcomputer-q-1277-1399-b0-072", { options: {
    1: String.raw`مالتی‌پلکسر $2\times1$ با انتخاب z؛ ورودی ۰ خروجی AND روی x و y و ورودی ۱ خروجی OR روی x و y`,
    2: String.raw`مالتی‌پلکسر $2\times1$ با انتخاب $\overline x$؛ ورودی ۰ خروجی AND روی $\overline y$ و $\overline z$ و ورودی ۱ خروجی OR روی $\overline y$ و $\overline z$`,
    3: String.raw`مالتی‌پلکسر $2\times1$ با انتخاب y؛ ورودی ۰ خروجی AND روی x و $\overline z$ و ورودی ۱ خروجی OR روی x و $\overline z$`,
    4: String.raw`مالتی‌پلکسر $2\times1$ با انتخاب $\overline x$؛ ورودی ۰ خروجی AND روی z و y و ورودی ۱ خروجی OR روی z و y`,
  } }],
  // CE 1400 q81 and q84: the options (state sequences, D-input equations) and q84's example were only in the crop.
  ["kunkurcomputer-q-1277-1400-b1-081", { figures: ["outputs/content_review/source_crops/doc-ce948be666ad51cd-q-0080-p18-b9-image.png"], options: {
    1: "‭111 → 110 → 010‬، و 010 به خودش برمی‌گردد",
    2: "‭111 → 001 → 011 → 101 → 111‬",
    3: "‭111 → 001 → 110 → 100 → 111‬",
    4: "‭111 → 000 → 011 → 101 → 010 → 111‬",
  } }],
  ["kunkurcomputer-q-1277-1400-b1-084", {
    stem: [["برای مثال، توالی‌های x و z در تصویر زیر آمده‌اند.", "برای مثال:"]],
    append: "‭x = 0101001000110010010‬\n‭z = 0000001000000010010‬",
    options: {
      1: String.raw`$d_0=x\oplus y_1$، $d_1=y_1\bar y_0+\bar x(y_1+y_0)$`,
      2: String.raw`$d_0=x+y_1\bar y_0$، $d_1=\bar x(y_1\oplus y_0)$`,
      3: String.raw`$d_0=x\oplus y_1$، $d_1=y_1y_0+\bar x(\bar y_1+y_0)$`,
      4: String.raw`$d_0=x\odot y_1$، $d_1=y_1\bar y_0x+\bar xy_1$`,
    },
  }],
  // CE 1390 q75: the five process listings (with the run time of each block) were only in the crop.
  ["kunkurcomputer-q-1277-1390-b1-075", { append: code([
    "P0: code1();        // 10",
    "    P(s); code2(); V(s);   // 15",
    "P1: code3();        // 40",
    "P2: code4();        // 50",
    "P3: code5();        // 10",
    "    P(s); code6(); V(s);   // 15",
    "P4: code7();        // 15",
    "    P(s); code8(); V(s);   // 10",
  ]) }],
  // CE 1401 q81: the booklet's options 1 and 2 are A-3 and A+3; the bank typed 2 for 3.
  ["kunkurcomputer-q-1277-1401-b1-081", { options: { 1: "$A-3$", 2: "$A+3$" } }],
  // CE 1401 q84: the four options are circuits drawn only in the crop; each gate pair is given by what it feeds to R and S.
  ["kunkurcomputer-q-1277-1401-b1-084", { options: {
    1: String.raw`دو گیت NAND با ورودی‌های وارون‌شده: $R=T+\overline Q$ و $S=T+Q$`,
    2: String.raw`دو گیت NOR با ورودی‌های وارون‌شده: $R=T\cdot Q$ و $S=T\cdot\overline Q$`,
    3: String.raw`دو گیت NAND: $R=\overline{T\cdot Q}$ و $S=\overline{T\cdot\overline Q}$`,
    4: String.raw`دو گیت NOR: $R=\overline{T+\overline Q}$ و $S=\overline{T+Q}$`,
  } }],
  // CE 1401 q83: the multiplexer circuit was not attached; a clean cut of it (from the booklet crop) is added.
  ["kunkurcomputer-q-1277-1401-b1-083", { figures: ["outputs/source_fidelity/assets/ce_ours/ce1401_q0083_mux.png"] }],
  // CE 1402 q81: the booklet asks for register R3; the bank typed R2.
  ["kunkurcomputer-q-1277-1402-b1-081", { stem: [["مقدار ثبات R₂ پس از ۵ سیکل", "مقدار ثبات R₃ پس از ۵ سیکل"]] }],
  // CE 1402 q82: the Verilog description, the input waveforms and the four output waveforms were only in the crop.
  ["kunkurcomputer-q-1277-1402-b1-082", {
    append: code([
      "module ParReg (A, load, clear, clk, Z);",
      "    input A, load, clear, clk;  output Z;",
      "    wire [7:0] A;  wire load, clear, clk;",
      "    reg  [7:0] Z;",
      "    always @(posedge clk)",
      "        if (!clear) begin",
      "            Z = 0;",
      "        end else begin",
      "            if (load) begin",
      "                Z = A;",
      "            end",
      "        end",
      "endmodule",
    ]) + "\n(نسخهٔ VHDL همین رفتار را توصیف می‌کند.)\nشکل موج ورودی‌ها در دفترچه: ورودی داده در چهار لبهٔ بالاروندهٔ ساعت به ترتیب ۱۰، ۲۰، ۳۰ و ۴۰ است. clear یک بار کمی بعد از لبهٔ اول (پیش از لبهٔ دوم) و یک بار درست در لبهٔ سوم برای مدت کوتاهی ۰ می‌شود. load پیش از لبهٔ اول ۱ می‌شود و بین لبهٔ سوم و چهارم به ۰ برمی‌گردد.",
    options: {
      1: "Z به ترتیب ۱۰، ۲۰ و ۳۰ می‌شود.",
      2: "Z به ترتیب ۱۰، ۰، ۲۰، ۰ و ۴۰ می‌شود.",
      3: "Z به ترتیب ۱۰، ۰، ۲۰، ۰ و ۳۰ می‌شود.",
      4: "Z به ترتیب ۱۰، ۲۰ و ۰ می‌شود و ۰ می‌ماند.",
    },
  }],
  // CE 1403 q77: the four options are state diagrams drawn only in the crop; each is listed as its transitions (input/output, «-» = any).
  ["kunkurcomputer-q-1277-1403-b1-077", { options: {
    1: "‭00 →(-/0) 01؛ 01 →(0/0) 01؛ 01 →(1/1) 00؛ 10 →(-/0) 11؛ 11 →(-/0) 11‬",
    2: "‭00 →(-/0) 10؛ 10 →(0/0) 10؛ 10 →(1/1) 01؛ 01 →(1/0) 01؛ 01 →(0/0) 11؛ 11 →(-/0) 11‬",
    3: "‭00 →(-/0) 10؛ 10 →(0/0) 10؛ 10 →(1/1) 00؛ 01 →(-/0) 11؛ 11 →(-/0) 11‬",
    4: "‭00 →(-/0) 01؛ 01 →(0/0) 01؛ 01 →(1/1) 10؛ 10 →(1/0) 10؛ 10 →(0/0) 11؛ 11 →(-/0) 11‬",
  } }],
  // CE 1403 q80: the Verilog description and the input waveforms were only in the crop.
  ["kunkurcomputer-q-1277-1403-b1-080", { append: code([
    "module exam(A, B, d, e, z);",
    "    input A, B, d, e;",
    "    output z;",
    "    wire [7:0] A, B;",
    "    wire d, e;",
    "    reg [7:0] z;",
    "    always @(posedge d or negedge e)",
    "        if (!e) begin",
    "            z <= 0;",
    "        end else begin",
    "            z <= z + A + B;",
    "        end",
    "endmodule",
  ]) + "\n(نسخهٔ VHDL همین رفتار را توصیف می‌کند.)\nشکل موج ورودی‌ها در دفترچه: d چهار پالس دارد و در لبه‌های بالاروندهٔ آن، (A, B) به ترتیب (۱۰، ۱۲)، (۱۴، ۱۶)، (۵، ۶) و (۱۰، ۱۰) است. e در ابتدا ۰ است و کمی بعد از لبهٔ اول d یک می‌شود؛ بین لبهٔ دوم و سوم d برای مدت کوتاهی ۰ می‌شود و دوباره ۱ می‌ماند." }],
  // CE 1404 q77: the figure is small; the gate delays written inside it are typed as well.
  ["kunkurcomputer-q-1277-1404-b1-077", { append: "تأخیرهای شکل: Y خروجی AND روی C و A (تأخیر ۵)، X خروجی AND روی $\\overline A$ و B (تأخیر ۵) که $\\overline A$ از یک وارونگر با تأخیر ۲۰ می‌آید، W خروجی OR روی Y و X (تأخیر ۵) که ساعت فلیپ‌فلاپ است، و ورودی D از وارونگری با تأخیر ۵ روی خروجی Z می‌آید." }],
  // CE 1404 q78: the state table was only in the crop.
  ["kunkurcomputer-q-1277-1404-b1-078", { table: { headers: ["حالت فعلی", "حالت بعدی (x=0)", "حالت بعدی (x=1)", "خروجی (x=0)", "خروجی (x=1)"], rows: [["a", "f", "b", "0", "0"], ["b", "d", "c", "0", "0"], ["c", "f", "e", "0", "0"], ["d", "g", "a", "1", "0"], ["e", "d", "c", "0", "0"], ["f", "f", "b", "1", "1"], ["g", "g", "h", "0", "1"], ["h", "g", "a", "1", "0"]] } }],
  // CE 1405 q76: the state table and the four state diagrams (options) were only in the crop; each diagram is listed as its transitions (input/output).
  ["kunkurcomputer-q-1277-1405-b1-076", {
    table: { headers: ["حالت فعلی", "حالت بعدی (x=0)", "حالت بعدی (x=1)", "خروجی (x=0)", "خروجی (x=1)"], rows: [["a", "f", "e", "1", "0"], ["b", "f", "e", "1", "0"], ["c", "b", "c", "1", "0"], ["d", "f", "g", "1", "0"], ["e", "a", "e", "0", "1"], ["f", "f", "e", "0", "1"], ["g", "b", "g", "0", "1"]] },
    options: {
      1: "‭00 →(1/1) 00؛ 00 →(0/0) 01؛ 01 →(1/0) 00؛ 01 →(0/1) 10؛ 10 →(0/0) 10؛ 10 →(1/1) 00؛ 11 →(1/0) 11؛ 11 →(0/1) 01‬",
      2: "‭00 →(1/1) 00؛ 00 →(0/0) 01؛ 01 →(1/1) 01؛ 01 →(0/0) 11؛ 11 →(1/0) 01؛ 11 →(0/1) 00؛ 10 →(1/0) 10؛ 10 →(0/1) 11‬",
      3: "‭00 →(1/0) 00؛ 00 →(0/1) 10؛ 10 →(0/1) 01؛ 10 →(1/0) 11؛ 01 →(0/0) 01؛ 01 →(1/1) 11؛ 11 →(0/0) 11؛ 11 →(1/1) 10‬",
      4: "‭00 →(0/1) 10؛ 00 →(1/0) 11؛ 10 →(1/1) 10؛ 10 →(0/0) 00؛ 01 →(0/1) 01؛ 01 →(1/0) 00؛ 11 →(0/0) 11؛ 11 →(1/1) 10‬",
    },
  }],
  // CE 1399 q53: the four strings were only in the crop (checked enlarged).
  ["kunkurcomputer-q-1277-1399-b0-053", { append: "‭الف) abaabaaabaa‬\n‭ب) aaaabaaaa‬\n‭ج) baaaaabaaaab‬\n‭د) baaaaabaa‬" }],
  // CE 1404 q47: option 4 is (0+ε)(11*0)*1* in the booklet.
  ["kunkurcomputer-q-1277-1404-b1-047", { options: { 4: String.raw`$(0+\varepsilon)(11^*0)^*1^*$` } }],
  // CE 1404 q50: no figure in the booklet; the bank attached a stray image.
  ["kunkurcomputer-q-1277-1404-b1-050", { dropFigures: true }],
  // PhD 2354 1404 q14: option 3 was empty; typed as the booklet prints it.
  ["kunkurcomputer-q-2354-1404-b0-014", { options: { 3: String.raw`$O(\log_2^{\,n})$` } }],
  // PhD 2354 1404 q21: the "figure" is the three equations, already typed in the stem.
  ["kunkurcomputer-q-2354-1404-b0-021", { dropFigures: true }],
  // PhD 2354 1404 q31: the ALU table is typed in the stem; only the datapath drawing is kept.
  ["kunkurcomputer-q-2354-1404-b0-031", { dropFigures: true, figures: ["outputs/phd_question_bank/assets/1404/phd-1404-5deb8ce4ef34e66c-q0031-figure.png"] }],
  // PhD 2354 1403 q26: the multiplexer circuit had no figure crop; cut by us from the question image.
  ["kunkurcomputer-q-2354-1403-b0-026", { figures: ["outputs/source_fidelity/assets/ce_ours/phd1403_q0026_mux.png"] }],
  // PhD 2354 1401 q7 and q15: the figure crops repeat the statements/constraints already typed in the stem.
  ["kunkurcomputer-q-2354-1401-b0-007", { dropFigures: true }],
  ["kunkurcomputer-q-2354-1401-b0-015", { dropFigures: true }],
  // PhD 2354 1397 q2, q10, q17: the figure crops repeat the formulas already typed in the stem.
  ["kunkurcomputer-q-2354-1397-b0-002", { dropFigures: true }],
  ["kunkurcomputer-q-2354-1397-b0-010", { dropFigures: true }],
  ["kunkurcomputer-q-2354-1397-b0-017", { dropFigures: true }],
  // PhD 2354 1396 q11: the options list the three orders right to left like the algorithm names; typed with the names so the order is unambiguous.
  ["kunkurcomputer-q-2354-1396-b0-011", { options: {
    1: String.raw`Insertion sort: $O(1)$، Randomized quicksort: $O(\log_2N)$، MergeSort: $O(1)$`,
    2: String.raw`Insertion sort: $O(1)$، Randomized quicksort: $O(\log_2N)$، MergeSort: $O(\log_2N)$`,
    3: String.raw`Insertion sort: $O(N^2)$، Randomized quicksort: $O(N\log_2N)$، MergeSort: $O(N\log_2N)$`,
    4: String.raw`Insertion sort: $O(1)$، Randomized quicksort: $O(N\log_2N)$، MergeSort: $O(N\log_2N)$`,
  } }],
  // PhD 2354 1394 q20: the booklet says 1393 points in both places (the bank had 1392 in the second).
  ["kunkurcomputer-q-2354-1394-b0-020", { stem: [["۱۳۹۲ نقطه", "۱۳۹۳ نقطه"]] }],
  // PhD 2355 1401-1402: notes pointing at «the original image» are dropped (the figure is shown); figure crops that repeat a typed formula, code or table are dropped.
  ["kunkurcomputer-q-2355-1401-b0-001", { stem: [[" جدول حالت و مدار در تصویر اصلی آورده شده‌اند.",""]] }],
  ["kunkurcomputer-q-2355-1402-b0-001", { stem: [[" مدار در تصویر اصلی آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1402-b0-005", { stem: [[" مدار دیکدر و بافرها در تصویر منبع آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1402-b0-006", { stem: [[" مدار در تصویر منبع آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1402-b0-008", { stem: [[" مدار در تصویر اصلی آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1402-b0-009", { stem: [[" ماشین حالت در تصویر اصلی آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1402-b0-013", { stem: [[" مسیر داده در تصویر اصلی آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1402-b0-017", { stem: [[" دیاگرام جمع‌کننده در تصویر اصلی آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1401-b0-013", { dropFigures: true, stem: [["در جدول اصلی: ",""]] }],
  ["kunkurcomputer-q-2355-1401-b0-002", { dropFigures: true }],
  ["kunkurcomputer-q-2355-1401-b0-009", { dropFigures: true }],
  ["kunkurcomputer-q-2355-1401-b0-010", { dropFigures: true }],
  ["kunkurcomputer-q-2355-1401-b0-015", { dropFigures: true }],
  ["kunkurcomputer-q-2355-1401-b0-016", { dropFigures: true }],
  ["kunkurcomputer-q-2355-1401-b0-019", { dropFigures: true }],
  ["kunkurcomputer-q-2355-1402-b0-003", { dropFigures: true }],
  // PhD 2355 1400: notes pointing at the source image dropped; figure crops repeating typed formulas or tables dropped.
  ["kunkurcomputer-q-2355-1400-b0-003", { stem: [[" نمودار در تصویر منبع آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1400-b0-004", { stem: [[" مدار در تصویر منبع آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1400-b0-005", { dropFigures: true }],
  ["kunkurcomputer-q-2355-1400-b0-006", { stem: [[" نمودار هشت‌حالتهٔ اصلی در تصویر آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1400-b0-007", { stem: [[" مدار در تصویر منبع آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1400-b0-009", { dropFigures: true }],
  ["kunkurcomputer-q-2355-1400-b0-010", { stem: [[" مدار دیکودر 3×8 و گیت‌ها در تصویر اصلی آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1400-b0-012", { stem: [[" شکل در تصویر اصلی آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1400-b0-016", { dropFigures: true }],
  // PhD 2355 1399: notes pointing at the source image dropped; figure crops repeating typed formulas dropped;
  // q4 options typed (the four mux drawings only repeat the inputs); q6 keeps the printed table instead of the typed rows.
  ["kunkurcomputer-q-2355-1399-b0-001", { stem: [[" مدار در تصویر اصلی آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1399-b0-004", { stem: [["؛ مدار هر گزینه در تصویر اصلی مستقل آمده است.","."]], options: {
    1: String.raw`$I_0=\overline{c}$، $I_1=0$، $I_2=1$، $I_3=c$`,
    2: String.raw`$I_0=\overline{c}$، $I_1=1$، $I_2=0$، $I_3=c$`,
    3: String.raw`$I_0=c$، $I_1=0$، $I_2=1$، $I_3=\overline{c}$`,
    4: String.raw`$I_0=c$، $I_1=1$، $I_2=0$، $I_3=\overline{c}$`,
  } }],
  ["kunkurcomputer-q-2355-1399-b0-005", { stem: [[" مدار در تصویر اصلی آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1399-b0-006", { stem: [["\nستون‌ها: PS؛ NS/y برای x=0؛ NS/y برای x=1.\na: c/0؛ a/1\nb: d/0؛ b/1\nc: a/1؛ c/0\nd: b/1؛ d/0\ne: c/0؛ e/1\nf: a/1؛ c/0\nجدول چاپی در تصویر اصلی نیز آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1399-b0-009", { dropFigures: true }],
  ["kunkurcomputer-q-2355-1399-b0-017", { stem: [[" مدار در تصویر منبع آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1399-b0-019", { dropFigures: true }],
  // PhD 2355 1398: notes pointing at the source image dropped; formula/option-table crops dropped; q18 options as
  // drawings only; q19/q20 options typed; q19 circuit cut from the page ourselves (no figure crop existed).
  ["kunkurcomputer-q-2355-1398-b0-004", { stem: [["؛ مدار و ماشین حالت در تصویر اصلی آمده‌اند.","."]] }],
  ["kunkurcomputer-q-2355-1398-b0-017", { dropFigures: true }],
  ["kunkurcomputer-q-2355-1398-b0-018", { stem: [[" اتصال‌های Source و Destination و چهار نمودار Data Valid، Data Bus و Data Accepted در تصویرهای اصلی آمده‌اند.",""]], optionImagesOnly: true }],
  ["kunkurcomputer-q-2355-1398-b0-019", { stem: [[" مدار اصلی شامل MUXها و F.A در تصویر آمده است.",""]], figures: ["outputs/source_fidelity/assets/ce_ours/phd1398_q0019_alu.png"], options: {
    1: String.raw`یک مدار مقایسه‌کنندهٔ یک‌بیتی است.`,
    2: String.raw`یک مدار جمع‌کننده و تفریق‌کنندهٔ یک‌بیتی است.`,
    3: String.raw`یک ALU یک‌بیتی است و چهار عمل $A+B$، $A+\overline B$، $A\wedge B$ و $A\vee B$ را انجام می‌دهد.`,
    4: String.raw`یک ALU یک‌بیتی است و چهار عمل $A+B$، $A-B$ به کمک مکمل ۲، $A\wedge B$ و $A\vee B$ را انجام می‌دهد.`,
  } }],
  ["kunkurcomputer-q-2355-1398-b0-020", { dropFigures: true, options: {
    1: String.raw`Push Ax: $SP\leftarrow SP+2$ سپس $M[SP]\leftarrow Ax$؛ Pop Bx: $Bx\leftarrow M[SP]$ سپس $SP\leftarrow SP-2$`,
    2: String.raw`Push Ax: $M[SP]\leftarrow Ax$؛ Pop Bx: $Bx\leftarrow M[SP]$`,
    3: String.raw`Push Ax: $SP\leftarrow SP-2$ سپس $M[SP]\leftarrow Ax$؛ Pop Bx: $Bx\leftarrow M[SP]$ سپس $SP\leftarrow SP+2$`,
    4: String.raw`Push Ax: $M[SP]\leftarrow Ax$ سپس $SP\leftarrow SP+2$؛ Pop Bx: $SP\leftarrow SP-2$ سپس $Bx\leftarrow M[SP]$`,
  } }],
  // PhD 2355 1397: notes pointing at the source image dropped; q2 output names were typed as powers.
  ["kunkurcomputer-q-2355-1397-b0-001", { stem: [[" مدار و اتصال انتخاب‌گرهای A و C در تصویر اصلی آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1397-b0-002", { stem: [["$Z^2Z^1Z^0$","$Z_2Z_1Z_0$"],[" مدار اصلی سه فلیپ‌فلاپ JK در تصویر آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1397-b0-011", { stem: [[" قالب اصلی شامل S با ۱ بیت، E با ۵ بیت و M با ۱۰ بیت در تصویر آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1397-b0-012", { stem: [[" طرح اصلی حافظهٔ تابع در تصویر آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1397-b0-014", { stem: [[" در شکل، زمان S1 برابر ۱ نانوثانیه و زمان مراحل S2 تا S6 به ترتیب t2 تا t6 است.",""]] }],
  // PhD 2355 1396: notes pointing at the source image dropped; q11 options spelled out per field (the printed
  // dashes read right to left); q16 address order stated plainly.
  ["kunkurcomputer-q-2355-1396-b0-001", { stem: [[" مدار شامل majority_3 و majority_5 در تصویر اصلی آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1396-b0-002", { stem: [[" مدار با چهار HA در تصویر اصلی آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1396-b0-005", { stem: [[" مدار وارون‌سازها و گیت xor در تصویر منبع آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1396-b0-006", { stem: [[" مدار در تصویر اصلی آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1396-b0-007", { stem: [[" درخت گیت‌های xor در تصویر اصلی آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1396-b0-008", { stem: [[" مدار در تصویر اصلی آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1396-b0-010", { stem: [[" مدار decoder و MUX در تصویر اصلی آمده است.",""]] }],
  ["kunkurcomputer-q-2355-1396-b0-011", { stem: [[" رشتهٔ عددی گزینه‌ها از چپ به راستِ تصویر چاپی ثبت شده است.",""]], options: {
    1: String.raw`tag: ۴۹، index: ۱۱، offset: ۴`,
    2: String.raw`tag: ۵۰، index: ۱۰، offset: ۴`,
    3: String.raw`tag: ۴۹، index: ۱۰، offset: ۵`,
    4: String.raw`tag: ۴۸، index: ۱۱، offset: ۵`,
  } }],
  ["kunkurcomputer-q-2355-1396-b0-013", { dropFigures: true }],
  ["kunkurcomputer-q-2355-1396-b0-016", { dropFigures: true, stem: [["ترتیب تولید آدرس‌ها مطابق جهت پیکانِ تصویر از راست به چپ است: ","آدرس‌ها به این ترتیب تولید می‌شوند: "]] }],
  // PhD 2355 1394: q14/q15/q19 options are drawings (images only); q15's stem crop repeated all four options;
  // q19 keeps the printed K-map instead of the typed rows.
  ["kunkurcomputer-q-2355-1394-b0-002", { stem: [["، don’t care: $(2,15)$", " و بی‌اهمیت‌ها $d(2,15)$"]] }],
  ["kunkurcomputer-q-2355-1394-b0-014", { optionImagesOnly: true }],
  ["kunkurcomputer-q-2355-1394-b0-015", { optionImagesOnly: true, dropFigures: true }],
  ["kunkurcomputer-q-2355-1394-b0-019", { optionImagesOnly: true, stem: [["\nدر جدول اصلی، ترتیب ستون‌های cd از چپ 00، 01، 11، 10 و ترتیب سطرهای ab از بالا 00، 01، 11، 10 است. سطرها به‌ترتیب: [۱،۰،۱،۰]؛ [۰،۱،۰،۱]؛ [۱،۰،۰،۰]؛ [۰،x،x،۱].", ""]] }],
  // PhD 2355 1393: q12 keeps the printed delay table instead of the typed line.
  ["kunkurcomputer-q-2355-1393-b0-012", { stem: [["\nجدول اصلی: برای $t_{pLH}$ حداقل ۵ و حداکثر ۷؛ برای $t_{pHL}$ حداقل ۳ و حداکثر ۵.", ""]] }],
  // PhD 2356 1393 q15: the crop only repeats the typed A^k definition.
  ["kunkurcomputer-q-2356-1393-b0-015", { dropFigures: true }],
  // PhD 2356 1394: q12 crop repeats the typed recurrence; q20 typed 1392 where the booklet has 1393.
  ["kunkurcomputer-q-2356-1394-b0-012", { dropFigures: true }],
  ["kunkurcomputer-q-2356-1394-b0-020", { stem: [["از۱۳۹۲نقطهٔ", "از ۱۳۹۳ نقطهٔ"]] }],
  // PhD 2356 1398 q13: the booklet prints k-1 for k=1 in the sum.
  ["kunkurcomputer-q-2356-1398-b0-013", { stem: [["sum_{k-1}^{i}", "sum_{k=1}^{i}"]] }],
  // PhD 2356 1400: crops that only repeat typed triples, formulas, arrays or digit sequences dropped; notes on print order dropped.
  ["kunkurcomputer-q-2356-1400-b0-004", { dropFigures: true, stem: [[" سه‌تایی‌ها از چپ به راست مطابق چاپ:", " سه‌تایی‌ها:"]] }],
  ["kunkurcomputer-q-2356-1400-b0-011", { dropFigures: true }],
  ["kunkurcomputer-q-2356-1400-b0-014", { dropFigures: true }],
  ["kunkurcomputer-q-2356-1400-b0-015", { stem: [[" توالی گزینه‌ها از چپ به راست مطابق چاپ است.", ""]] }],
  ["kunkurcomputer-q-2356-1400-b0-017", { dropFigures: true }],
  // PhD 2312 1395: notes pointing at the source image dropped; q16 options typed (the crops repeat the formulas);
  // q29 crop only repeats the typed stage times.
  ["kunkurcomputer-q-2312-1395-b0-016", { stem: [[" مدار اصلی دیکودرها در تصویر آمده است.",""]], options: {
    1: String.raw`$f(a,b,c)=ab\overline c+\overline a\,\overline b\,\overline c+\overline a\,\overline b c$`,
    2: String.raw`$f(a,b,c)=\overline a b\overline c+a\overline b\,\overline c+a\overline b c$`,
    3: String.raw`$f(a,b,c)=\overline a b\overline c+a\overline b\,\overline c$`,
    4: String.raw`$f(a,b,c)=ab\overline c+\overline a\,\overline b\,\overline c+a\overline b c$`,
  } }],
  ["kunkurcomputer-q-2312-1395-b0-021", { stem: [[" دو مدار و برچسب‌های «اول» و «دوم» در تصویر اصلی آمده‌اند.",""]] }],
  ["kunkurcomputer-q-2312-1395-b0-029", { dropFigures: true }],
  ["kunkurcomputer-q-2312-1395-b0-030", { stem: [[" مدار جمع‌کنندهٔ nبیتی و گیت‌ها در تصویر اصلی آمده است.",""]] }],
  // IT 1400 q98: the figure crop only repeats the typed code.
  ["kunkurcomputer-q-1276-1400-658A-098", { dropFigures: true }],
  // IT 1399 q92: the booklet prints # for the not-entails sign.
  ["kunkurcomputer-q-1276-1399-460E-092", { stem: [[String.raw`$KB\#\alpha$`, String.raw`$KB\not\models\alpha$`]] }],
  // IT 1398: typed copies of printed tables dropped (the table crop is shown).
  ["kunkurcomputer-q-1276-1398-859A-095", { stem: [["\nپردازه\nزمان ورود\nزمان مورد استفاده از cpu\nP₁\n۲\n۵\nP₂\n۳\n۱۳\nP₃\n۰\n۸\nP₄\n۵\n۴\nP₅\n۱\n۱۰", ""]] }],
  ["kunkurcomputer-q-1276-1398-859A-099", { stem: [["\nزمان مورد استفاده از CPU (CPU Burst time)\nزمان ورود\nپردازه\n۸\n۰\nP₁\n۹\n۱\nP₂\n۵\n۲\nP₃\n۴\n۳\nP₄", ""]] }],
  // IT 1397: typed copies of printed tables dropped (the table crop is shown).
  ["kunkurcomputer-q-1276-1397-260E-041", { stem: [["\n$$O(n) \\quad (۲) \\quad O(۱) \\quad (۱)$$\n\n$$O(\\sqrt{n}) \\quad (۴) \\quad O(\\sqrt{n}) \\quad (۳)$$", ""]] }],
  ["kunkurcomputer-q-1276-1397-260E-099", { stem: [["\nMax و Allocation به‌ترتیب A,B,C:\nP0: Max=(0,0,1), Allocation=(0,0,1)\nP1: Max=(1,7,5), Allocation=(1,0,0)\nP2: Max=(2,3,5), Allocation=(1,3,5)\nP3: Max=(0,6,5), Allocation=(0,6,3)\nTotal Allocation=(2,9,9), Available=(1,5,2)", ""]] }],
  // IT 1396: typed copies of printed tables dropped (the table crop is shown).
  ["kunkurcomputer-q-1276-1396-259C-100", { stem: [["\n(تخصیص یافته)\n\nA\nB\nC\nP₀\n۰\n۱\n۲\nP₁\n۲\n۰\n۳\nP₂\n۳\n۲\n۰\nP₃\n۱\n۰\n۲\nP₄\n۱\n۱\n۰\n\n(حداکثر نیاز)\n\nA\nB\nC\nP₀\n۳\n۶\n۸\nP₁\n۷\n۳\n۶\nP₂\n۵\n۳\n۳\nP₃\n۴\n۵\n۹\nP₄\n۲\n۳\n۳\n\n(تعداد منابع اولیه)\n\nA\nB\nC\n۸\n۶\n۱۰", ""]] }],
  ["kunkurcomputer-q-1276-1396-259C-048", { dropFigures: true }],
  // IT 1395: typed copies of printed tables dropped (the table crop is shown).
  ["kunkurcomputer-q-1276-1395-252A-088", { stem: [["\nنام برنامه / زمان ورود(s) / مدت زمان لازم برای اجرا(s)\nA / ۱۰ / ۱۰۰\nB / ۲۰ / ۵۰\nC / ۲۵۰ / ۳۰\nD / ۲۶۰ / ۳۰\nE / ۲۷۰ / ۴۰", ""]] }],
  ["kunkurcomputer-q-1276-1395-252A-093", { stem: [["\nستون‌ها به ترتیب R₁,R₂,R₃,R₄:\nتخصیص: P₁=(۰,۰,۱,۰)، P₂=(۲,۰,۰,۱)، P₃=(۰,۱,۲,۰).\nنیاز: P₁=(۲,۰,۰,۱)، P₂=(۱,۰,۱,۰)، P₃=(۲,۱,۰,۰).\nموجود: (۲,۱,۰,۰).", ""]] }],
  ["kunkurcomputer-q-1276-1395-252A-039", { stem: [["\nکلید\nاندیس درهم‌سازی\nB\n۳\nC\n۴\nD\n۵\nF\n۰\nI\n۳\nN\n۱\nU\n۱\n", ""]] }],
  ["kunkurcomputer-q-1276-1395-252A-090", { stem: [[" (به ترتیب از راست به چپ)", ""]], options: { 1: "منطقی ۹ و فیزیکی ۱۱ بیت", 2: "منطقی ۱۱ و فیزیکی ۱۳ بیت", 3: "منطقی ۱۳ و فیزیکی ۱۵ بیت", 4: "منطقی ۱۵ و فیزیکی ۱۳ بیت" } }],
  // IT 1394: typed copies of printed tables dropped (the table crop is shown).
  ["kunkurcomputer-q-1276-1394-351C-090", { stem: [["\nP1: 2\nP2: 6\nP3: 1\nP4: 4\nP5: 3", ""]] }],
  // IT 1393: typed copies of printed tables dropped (the table crop is shown).
  ["kunkurcomputer-q-1276-1393-350A-090", { stem: [["\nP: Request x₁ kB سپس Request x₂ kB\nQ: Request y₁ kB سپس Request y₂ kB", ""]] }],
  // IT 1390 q79: the booklet prints 310, not 315, in options 1, 3 and 4.
  ["kunkurcomputer-q-1276-1390-351B-079", { options: { 1: "۳۱۰، ۲۶۰ و زمانبندی SSTF از FIFO بهتر عمل می‌کند.", 3: "۳۱۰، ۳۱۰ و SSTF مشابه FIFO عمل می‌کند.", 4: "۳۱۰، ۳۵۶ و زمانبندی FIFO از SSTF بهتر عمل می‌کند." } }],
  // IT 1387 q52: the booklet names S(n) the successful and U(n) the unsuccessful average.
  ["kunkurcomputer-q-1276-1387-b0-052", { stem: [["$U(n)$ و $S(n)$ به ترتیب", "$S(n)$ و $U(n)$ به ترتیب"]] }],
  ["kunkurcomputer-q-2357-1399-b0-011", { stem: [[" درخت عبارت و هشت برگ در تصویر اصلی آمده‌اند.", ""]] }],
  ["kunkurcomputer-q-2357-1399-b0-016", { stem: [[" شبکه و ظرفیت‌ها در تصویر اصلی آمده است.", ""]] }],
  // PhD 2207 1395 q7: the booklet prints F_{h+3} - 1 in option 1.
  ["kunkurcomputer-q-2207-1395-b0-007", { options: { 1: "$G_h=F_{h+3}-1$" } }],
  // IT 1391 q89: the booklet prints 34, not 24, in option 3.
  ["kunkurcomputer-q-1276-1391-349A-089", { options: { 3: "34" } }],
  // IT 1388 q104: the booklet's stage delays are 2, 1, 2, 4 and 3 ns.
  ["kunkurcomputer-q-1276-1388-C-104", { stem: [["۱،۲،۳،۴ و ۳", "۲، ۱، ۲، ۴ و ۳"]] }],
  // IT 1386 q104: the booklet asks for the single mixed number 7 1/7, not 7 and 1/7.
  ["kunkurcomputer-q-1276-1386-421-104", { stem: [["نمایش عدد ۷ و ۱/۷", "نمایش عدد $7\\tfrac{1}{7}$"]] }],
  // CE 1403 q45: the booklet's paths have length 3, not 2.
  ["kunkurcomputer-q-1277-1403-b1-045", { stem: [["هر مسیر به طول ۲", "هر مسیر به طول ۳"]] }],
  // CE 1405 q44: option 2 is 3^8 in the booklet.
  ["kunkurcomputer-q-1277-1405-b1-044", { options: { 2: "$3^8$" } }],
  // CE 1401 q50: options 1 and 3 say k^3 in the booklet.
  ["kunkurcomputer-q-1277-1401-b1-050", { options: { 1: "این گراف حداکثر $k^3$ رأس دارد.", 3: "این گراف حداقل $k^3$ یال دارد." } }],
  // CE 1396 q46: the options were only in the crop.
  ["kunkurcomputer-q-1277-1396-b1-046", { options: { 1: "$3\\times3!$", 2: "$6^4$", 3: "$4\\times3!$", 4: "$9!-4\\times3!$" } }],
  // CE 1399 q47: the booklet asks for 2^1026, not a tower of powers.
  ["kunkurcomputer-q-1277-1399-b0-047", { stem: [["$2^{2^{1026}}$", "$2^{1026}$"]] }],
  // IT 1398 q33: the last constant in option 4 is c_3.
  ["kunkurcomputer-q-1276-1398-859A-033", { options: { 4: "$a_n=(c_1n+c_2)5^n+c_3(-2)^n$" } }],
  // IT 1396 q35: options 3 and 4 have 3^23 in the booklet.
  ["kunkurcomputer-q-1276-1396-259C-035", { options: { 3: "$2^{75}-3^{23}$", 4: "$3^{23}\\times2^{29}$" } }],
  // IT 1394 q35: the booklet asks for a_13, not a_17.
  ["kunkurcomputer-q-1276-1394-351C-035", { stem: [["a_{17}", "a_{13}"]] }],
  // CS 1403 q89: the booklet's alpha is 000011 (four zeros); the bank typed 00011.
  ["kunkurcomputer-q-1209-1403-259A-089", { stem: [["$\\alpha=00011$", "$\\alpha=000011$"]] }],
  // CS 1392 q60: the booklet's option 3 is n%=p (printed «n٪=p»); the bank typed n/=p.
  ["kunkurcomputer-q-1209-1392-370C-060", { options: { 3: String.raw`خط (۱۱) به $\texttt{n\%=p}$ تغییر کند.` } }],
  // Wrong-key questions brought in on 2026-11-11 (wrong-keys-review.md), checked against their crops.
  // IT 1394 q91: the program came in as spaced lines; typed as one block, and its crop only repeated it.
  ["kunkurcomputer-q-1276-1394-351C-091", {
    stem: [["\n\nProcess P0\n\nwhile (true) {\n\nwait(S0);\n\nprint '0';\n\nrelease(S1);\n\nrelease(S2);\n\n}\n\nProcess P1\n\nwait(S1);\n\nrelease(S0);\n\nProcess P2\n\nwait(S2);\n\nrelease(S0);\n\n", "\n" + code(["Process P0", "while (true) {", "    wait(S0);", "    print '0';", "    release(S1);", "    release(S2);", "}", "", "Process P1", "wait(S1);", "release(S0);", "", "Process P2", "wait(S2);", "release(S0);"]) + "\n"]],
    dropFigures: true,
  }],
  // IT 1391 q79 and PhD 2247 1402 q9: the crop only repeats the typed code and formulas.
  ["kunkurcomputer-q-1276-1391-349A-079", { dropFigures: true }],
  ["kunkurcomputer-q-2247-1402-b0-009", { dropFigures: true }],
  // PhD 2312 1395 q5: the booklet says «یال» (edge); the bank typed «بال».
  ["kunkurcomputer-q-2312-1395-b0-005", { stem: [["اگر e یک بال از T باشد", "اگر e یک یال از T باشد"]] }],
  // CE 1395 q42: the booklet's option 1 is ۱۳; the bank typed 12.
  ["kunkurcomputer-q-1277-1395-b1-042", { options: { 1: "13" } }],
  // IT 1405 q43: option 1 is ۱٫۲ in the booklet; the bank typed ۱/۲.
  ["kunkurcomputer-q-1276-1405-254A-043", { options: { 1: "۱٫۲" } }],
  // IT 1387 q36: the matrix was only described; typed from the booklet.
  ["kunkurcomputer-q-1276-1387-b0-036", {
    stem: [["ماتریس اصلی: درایه‌های قطر اصلی و دو قطر مجاور برابر۲ و سایر درایه‌ها صفر هستند؛ مطابق تصویر اصل.", String.raw`$\begin{bmatrix}2&2&0&0&\cdots&0&0\\2&2&2&0&\cdots&0&0\\0&2&2&2&\cdots&0&0\\\vdots&&\ddots&\ddots&\ddots&&\vdots\\0&0&\cdots&2&2&2&0\\0&0&\cdots&0&2&2&2\\0&0&\cdots&0&0&2&2\end{bmatrix}$`]],
    dropFigures: true,
  }],
  // IT 1387 q32: the typed options match the crops, so the option images (a repeat) are left out.
  ["kunkurcomputer-q-1276-1387-b0-032", { options: {"1":"$\\forall x[p(x)]\\vee\\forall y[q(y)]$؛ نتیجه: $\\forall x[p(x)\\vee q(x)]$","2":"$p\\to(q\\to r)$؛ $p\\vee s$؛ $t\\to q$؛ $\\neg s$؛ نتیجه: $\\neg r\\to\\neg t$","3":"$p\\wedge q$؛ $p\\to(r\\wedge q)$؛ $r\\to(s\\vee t)$؛ $\\neg s$؛ نتیجه: $t$","4":"$p$؛ $p\\to r$؛ $p\\to(q\\vee\\neg r)$؛ $\\neg s\\vee\\neg q$؛ نتیجه: $s$"} }],
  // IT 1390 q33: the booklet's first sequence runs to infinity; the bank typed ^{m}.
  ["kunkurcomputer-q-1276-1390-351B-033", { stem: [["(a_n)_{n=0}^{m}", "(a_n)_{n=0}^{\\infty}"]], dropFigures: true }],
  // IT 1391 q33: the booklet says a 5×2 field and 1×2 tiles; the lines were also broken mid-sentence.
  ["kunkurcomputer-q-1276-1391-349A-033", {
    stem: [["$2 \\times 5$", "$5\\times2$"], ["$2 \\times 1$", "$1\\times2$"], ["مختلف\n\nسبز", "مختلف سبز"], ["می‌گوییم\n\nکه", "می‌گوییم که"]],
  }],
  // IT 1388 q31, q32, q36 and IT 1390 q31, q32, q36: the attached crop only repeats the typed stem and options.
  ["kunkurcomputer-q-1276-1388-C-031", { dropFigures: true }],
  ["kunkurcomputer-q-1276-1388-C-032", { dropFigures: true }],
  ["kunkurcomputer-q-1276-1388-C-036", { dropFigures: true }],
  ["kunkurcomputer-q-1276-1390-351B-031", { dropFigures: true }],
  ["kunkurcomputer-q-1276-1390-351B-032", { dropFigures: true }],
  ["kunkurcomputer-q-1276-1390-351B-036", { dropFigures: true }],
  // CE 1395 q36: the joint table was only in the crop.
  ["kunkurcomputer-q-1277-1395-b1-036", {
    stem: [["[جدول در تصویر منبع]", "(جدول زیر)"]],
    table: { headers: ["X \\ Y", "1", "2"], rows: [["1", "$\\frac14$", "$\\frac13$"], ["2", "$\\frac16$", "$a$"]] },
  }],
  // CE 1398 q46 and CE 1399 q44: the tables were only in the crops; typed from the booklet.
  ["kunkurcomputer-q-1277-1398-b0-046", {
    stem: [["[جدول در تصویر منبع]", ""]],
    table: { headers: ["", "۱", "۲", "۳"], rows: [["اندازهٔ نمونه $n_i$", "3", "4", "5"], ["میانگین نمونه $\\bar x_i$", "6", "8", "5"], ["انحراف معیار نمونه $s_i$", "0.7", "1.0", "1.1"]] },
  }],
  ["kunkurcomputer-q-1277-1399-b0-044", {
    stem: [["مقدار\n\n$$P(Y = 1 | X = 1)$$", "مقدار $$P(Y = 1 | X = 1)$$"]],
    table: { headers: ["", "$Y=0$", "$Y=1$"], rows: [["$X=0$", "$\\frac12$", "$\\frac14$"], ["$X=1$", "$a$", "$b$"]] },
  }],
  // CE 1399 q41: option 1 is 1/3 in the booklet; the bank typed 1/2.
  ["kunkurcomputer-q-1277-1399-b0-041", { options: { 1: "$\\frac{1}{3}$" } }],
  // CE 1390 q67: the bank attached q66's circuit; the multiplexer is cut from the booklet page.
  ["kunkurcomputer-q-1277-1390-b1-067", { dropFigures: true, figures: ["outputs/source_fidelity/assets/ce_ours/ce1390_q0067_mux.png"] }],
  // CE 1393 q73: the process table was only in the crop.
  ["kunkurcomputer-q-1277-1393-b1-073", { table: { headers: ["فرایند", "زمان ورود", "زمان پردازش"], rows: [["A", "0", "$t_A=3$"], ["B", "1", "$t_B$"], ["C", "2", "$t_C$"]] } }],
  // CE 1401 q119: the three tables were only in the crop.
  ["kunkurcomputer-q-1277-1401-b1-119", { stem: [["(برای راحتی، اسامی انگلیسی ستون‌ها نیز نوشته شده است.)", "(برای راحتی، اسامی انگلیسی ستون‌ها نیز نوشته شده است.)\nStudent(Stn, Name): شمارهٔ دانشجویی، نام و نام‌خانوادگی\nCourse(Code, CName): کد درس، نام درس\nTaken(CCode, SStn, Mark): کد درس، شمارهٔ دانشجو، نمره"]] }],
  // CE 1399 q141, q149, q150: the schemas and the query were only in the crops; typed from the booklet.
  ["kunkurcomputer-q-1277-1399-b0-141", {
    append: "Supplier(s#, sname, city): تولیدکننده (شماره، نام، شهر)\nSupply(s#, p#, Qty): تولید (شمارهٔ تولیدکننده، شمارهٔ قطعه، تعداد)\nPart(p#, color): قطعه (شماره، رنگ)\n" + code(["select s#", "from supplier", "where s# = p#;"]),
  }],
  ["kunkurcomputer-q-1277-1399-b0-149", { stem: [["با توجه به پایگاه داده زیر در مورد پرس‌وجوهای SQL زیر کدام مورد درست است؟", "با توجه به پایگاه داده زیر در مورد پرس‌وجوهای SQL زیر کدام مورد درست است؟\nNode(NID, Name, Color, Description): شماره، نام، رنگ و شرح هر گره.\nEdge(NID1, NID2, EdgeType): هر سطر یک یال جهت‌دار از نوع EdgeType از گرهٔ NID1 به گرهٔ NID2 است."]] }],
  ["kunkurcomputer-q-1277-1399-b0-150", { stem: [["چند مورد از دستورهای SQL (الف، ب و ج) برای این پرس‌وجو درست است؟", "چند مورد از دستورهای SQL (الف، ب و ج) برای این پرس‌وجو درست است؟\nBook(ISBN, Title, Author, Publisher): کتاب‌ها\nMember(MID, Name, MDate): اعضا\nBorrow(MID, ISBN, BDate, Duration): امانت کتاب (کلید: MID, ISBN, BDate)"]] }],
  // CE 1396 q109: the four expressions were only in the crop; typed from the booklet.
  ["kunkurcomputer-q-1277-1396-b1-109", {
    options: {
      1: "$\\Pi_{Title}(\\sigma_{publisher='wiley'}(Book))-\\Pi_{ISBN}(Borrow)$",
      2: "$\\Pi_{Title,ISBN}(\\sigma_{publisher='wiley'}(Book))\\div\\Pi_{ISBN}(Borrow)$",
      3: "$\\Pi_{Title}\\big((\\Pi_{ISBN,MID}(Borrow)\\div\\Pi_{MID}(Member))\\bowtie Borrow\\big)$",
      4: "$\\Pi_{Title}\\big((\\Pi_{ISBN}(\\sigma_{publisher='wiley'}(Book))-\\Pi_{ISBN}(Borrow))\\bowtie Book\\big)$",
    },
  }],
  // CE 1395 q118: the schema and the four expressions were only in the crop; typed from the booklet.
  ["kunkurcomputer-q-1277-1395-b2-118", {
    stem: [["تعریف رابطه‌ها، کلیدها، متغیرهای برد و عبارت‌های A تا D در تصویر آمده‌اند.", ""]],
    append: [
      "ST(STID, STNAME, STLEVEL, STMAJOR): دانشجویان (کلید STID)",
      "CO(COID, CONAME, COTYPE, CREDIT): درس‌ها (کلید COID)",
      "STCO(STID, COID, YR, TR, GRADE): درس‌های انتخاب‌شده (کلید STID, COID, YR, TR)",
      "RANGEVAR STX OVER ST، RANGEVAR COX OVER CO، RANGEVAR STCOX OVER STCO",
      "A) STX.STNAME WHERE EXISTS STCOX (STCOX.YR='94-95' AND STCOX.TR='2' AND STCOX.STID=STX.STID AND EXISTS COX (COX.COID=STCOX.COID AND COX.COTYPE='p'))",
      "B) $\\Pi_{STNAME}\\big(ST\\bowtie(\\sigma_{YR='94\\text{-}95'\\wedge TR='2'}(STCO)\\bowtie\\sigma_{COTYPE='p'}(CO))\\big)$",
      "C) STX.STNAME WHERE NOT EXISTS STCOX (STCOX.YR='94-95' AND STCOX.TR='2' AND STCOX.STID=STX.STID AND NOT EXISTS COX (COX.COID=STCOX.COID AND COX.COTYPE='p'))",
      "D) $\\Pi_{STNAME}\\big(\\sigma_{YR='94\\text{-}95'\\wedge TR='2'\\wedge COTYPE='p'}(ST\\bowtie(STCO\\bowtie CO))\\big)$",
    ].join("\n"),
  }],
  // CE 1393 q104: the three sample tables were only in the crop.
  ["kunkurcomputer-q-1277-1393-b2-104", {
    tables: [
      { headers: ["eid", "NN", "ename"], rows: [["e1", "111111", "John"], ["e2", "222222", "Jack"], ["e3", "333333", "Bob"], ["e4", "444444", "Joe"]] },
      { headers: ["did", "dname", "address"], rows: [["d1", "Books", "a1"], ["d2", "Electronics", "a2"], ["d3", "Health", "a3"]] },
      { headers: ["eid", "did", "salary"], rows: [["e1", "d1", "1"], ["e2", "d1", "3"], ["e3", "d1", "4"], ["e4", "d3", "4"]] },
    ],
  }],
  // CE 1401 q79: in the booklet option 3 is 1/19 and option 4 is zero; the bank swapped them.
  ["kunkurcomputer-q-1277-1401-b1-079", { options: { 3: "$\\frac1{19}$", 4: "صفر" } }],
  // CE 1381 q101: the directed graph was not attached.
  ["kunkurcomputer-q-1277-1381-b0-101", { figures: ["outputs/source_fidelity/assets/ce_next20/ce1381_q0101_component.png"] }],
  // CE 1399 q120: the game tree was not attached.
  ["kunkurcomputer-q-1277-1399-b0-120", { figures: ["outputs/content_review/source_crops/doc-f383d14836ddf149-q-0120-p27-b28-image.png"] }],
  // CE 1398 q119: the grid figure was not attached.
  ["kunkurcomputer-q-1277-1398-b0-119", { figures: ["outputs/content_review/source_crops/doc-80ceacadef3e68ab-q-0119-p30-b10-table.png"] }],
  // CE 1396 q120: the attached "figures" are page barcodes; the question is text only.
  ["kunkurcomputer-q-1277-1396-b1-120", { dropFigures: true }],
  // CE 1394 q119 points back to q118's graph, which is attached here too.
  ["kunkurcomputer-q-1277-1394-b2-119", { stem: [["تابع اکتشافی h سوال ۱۱۸", "تابع اکتشافی h در گراف زیر (همان گراف سؤال ۱۱۸)"]] }],
  // CE 1403 q62: the example array was only in the crop.
  ["kunkurcomputer-q-1277-1403-b1-062", { stem: [["برای مثال آرایهٔ زیر.", "برای مثال آرایهٔ $\\langle40,50,60,70,80,90,10,20,30\\rangle$."]] }],
  // CE 1403 q64: the task table was only in the crop; typed from the booklet.
  ["kunkurcomputer-q-1277-1403-b1-064", {
    table: {
      headers: ["کار", "w1", "w2", "w3", "w4", "w5", "w6", "w7"],
      rows: [["مهلت (Deadline)", "10", "2", "3", "3", "2", "5", "1"], ["جریمه (Penalty)", "10", "45", "55", "65", "70", "33", "18"]],
    },
  }],
  ["kunkurcomputer-q-1277-1402-b1-064", { options: { 2:"الگوریتم B نمونه‌ای به اندازه $n$ را با حل بازگشتی هشت نمونه با اندازه $\\frac{n}{2}$ حل می‌کند و سپس راه‌حل‌های آنها را در زمان $O(n^3)$ ترکیب می‌کنند." } }],
  // CE 1391 q59: option 1 ends D0 = q1'a + q0a' in the booklet; the bank typed q0'a'.
  // CS 1395 q120, q207, q210: the bank dropped the definition each stem refers to; typed from the booklet.
  ["kunkurcomputer-q-1209-1395-271F-120", { stem: [["تعریف می‌کنیم:\n", String.raw`تعریف می‌کنیم: $L_N=\{\langle M\rangle\mid$ $M$ ماشینی از نوع $N$ است که هیچ کلمه‌ای به طول فرد را نمی‌پذیرد$\}$.` + "\n"]] }],
  ["kunkurcomputer-q-1209-1395-271F-207", { stem: [["زبان\nمفروض", String.raw`زبان $L=\{w\in\{a,b,c\}^*\mid$ تعداد $a$ کمتر از ۱۲۸ است و تعداد $a$ با تعداد $b$ و با تعداد $c$ برابر است$\}$ مفروض`]] }],
  ["kunkurcomputer-q-1209-1395-271F-210", { stem: [["تعریف شده است:\n", String.raw`تعریف شده است: $L=\{u\circ w\mid u\in\{1\}^*,\ w\in\{0,1\}^*,\ w$ معادل دودویی $|u|$ است$\}$.` + "\n"]] }],
  ["kunkurcomputer-q-1277-1391-b1-059", { options: { 1: String.raw`$D_1=q_1\bar q_0+\bar q_1a,\quad D_0=\bar q_1a+q_0\bar a$` } }],
  // CS 1387 (اصول سیستم‌های کامپیوتری): the bank ran the options of q97, q98, q106 and q107 into the stem
  // or lost them; typed from the booklet.
  ["kunkurcomputer-q-1209-1387-b0-097", {
    stem: [
      [String.raw`
$$S = \frac{n}{1+f * p} \quad (۴) \quad S = \frac{f * p}{1+n} \quad (۲) \quad S = \frac{n}{1+f} \quad (۱)$$`, ""],
      ["پرشها در برنامهها", "پرش‌ها در برنامه‌ها"],
      ["پنالتی پرشها", "پنالتی پرش‌ها"],
    ],
    options: { 1: String.raw`$S=\frac{n}{1+f}$`, 2: String.raw`$S=\frac{n}{1+p}$`, 3: String.raw`$S=\frac{f\times p}{1+n}$`, 4: String.raw`$S=\frac{n}{1+f\times p}$` },
  }],
  ["kunkurcomputer-q-1209-1387-b0-098", {
    stem: [["می-\nباشد", "می‌باشد"], ["کامپیوتر\nچقدر", "کامپیوتر چقدر"], [String.raw`
$$MIPS_{CISC} = \frac{1}{6 \times 10^6 T} \text{ و } MIPS_{RISC} = \frac{1}{10 \times 10^6 T} \quad`, ""]],
    options: {
      1: String.raw`$MIPS_{RISC}=\frac{1}{10\times10^6\,T}$ و $MIPS_{CISC}=\frac{1}{6\times10^6\,T}$`,
      2: String.raw`$MIPS_{RISC}=\frac{T}{10\times10^6}$ و $MIPS_{CISC}=\frac{T}{6\times10^6}$`,
      3: String.raw`$MIPS_{RISC}=10\times10^6\,T$ و $MIPS_{CISC}=6\times10^6\,T$`,
      4: String.raw`$MIPS_{RISC}=10T$ و $MIPS_{CISC}=6T$`,
    },
  }],
  ["kunkurcomputer-q-1209-1387-b0-106", {
    stem: [["۲ تا ۲\nتا", "۲ تا ۲ تا"], ["\n1) A = B + C\n2) B = A + D\n3) E = F + G\n4) F = E + C\n(۱) B = A + D (۲) A = B + C (۳) F = E + C (۴) B = F + G\n(۲) B = A + D (۳) A = B + C (۴) F = E + C (۵) B = F + G\n(۳) A = B + C (۴) B = A + D (۵) E = F + G (۶) F = E + C\n(۴) موازی‌سازی این برنامه با کامپیوتر super scaler درجه ۲ امکان‌پذیر نیست.", "\n" + code(["1) A = B + C", "2) B = A + D", "3) E = F + G", "4) F = E + C"])]],
    options: {
      1: "۱) $B=A+D$، ۲) $F=E+C$، ۳) $A=B+C$، ۴) $E=F+G$",
      2: "۱) $B=A+D$، ۲) $A=B+C$، ۳) $F=E+C$، ۴) $E=F+G$",
      3: "۱) $A=B+C$، ۲) $E=F+G$، ۳) $B=A+D$، ۴) $F=E+C$",
      4: "موازی‌سازی این برنامه با کامپیوتر super scaler درجه ۲ امکان‌پذیر نیست.",
    },
  }],
  ["kunkurcomputer-q-1209-1387-b0-107", { stem: [["\n(۱) ۱ (۲) ۲ (۳) ۴ (۵) ۱۰ (۴)", ""]], options: { 1: "۱", 2: "۲", 3: "۴", 4: "۱۰" } }],
  // CS 1389 (اصول سیستم‌های کامپیوتری), typed from the booklet: q96's options came out with reversed digits, q98's
  // exponent formula was garbled, q103-q107 were run together into q102's record, and q109 says 10% store, not 15%.
  ["kunkurcomputer-q-1209-1389-3077-096", { options: { 1: "۱/۰۲۴", 2: "۱/۲۸", 3: "۲/۰۴۸", 4: "۴/۰۹۶" } }],
  ["kunkurcomputer-q-1209-1389-3077-098", {
    stem: [[String.raw`عدد
$$e_1e_2\dots e_n$$ به وسیله عدد $$e = -6^4 + \sum_{i=0}^{6} 2^i e_i$$ نمایش داده می‌شود. دو عدد این چنینی وارد یک جمع‌کننده موازی
معمولی`, String.raw`عدد $e_6e_5\ldots e_0$ به وسیلهٔ عدد $e=-64+\sum_{i=0}^{6}2^ie_i$ نمایش داده می‌شود. دو عدد این چنینی وارد یک جمع‌کنندهٔ موازی معمولی`]],
  }],
  ["kunkurcomputer-q-1209-1389-3077-103", {
    stem: [["", "کدام یک از روش‌های آدرس‌دهی برای کار با ماتریس‌ها مناسب است؟"]],
    options: { 1: "relative + displacement addressing", 2: "register direct + displacement addressing", 3: "register indirect + relative addressing", 4: "register indirect + displacement addressing" },
  }],
  ["kunkurcomputer-q-1209-1389-3077-104", {
    stem: [["", "در یک برنامه ۲۵٪ از دستورات پرش‌های شرطی هستند و برای ۳۰٪ از آنها عمل پرش انجام می‌شود. در کامپیوتری که این برنامه را اجرا می‌کند سیستم پیشگویی پرش به صورتی عمل می‌کند که برای پیشگویی غلط دستورات، پنالتی به اندازهٔ ۲ سایکل خواهد داشت. اگر CPI (Clock Per Instruction) در حالت معمولی ۱ باشد در این حالت CPI برنامه چقدر است؟"]],
    options: { 1: "۱/۰", 2: "۱/۱۵", 3: "۱/۲۵", 4: "۱/۶۰" },
  }],
  ["kunkurcomputer-q-1209-1389-3077-105", {
    stem: [["", "در یک سیستم که miss rate کش برای داده‌ها برابر ۵٪ است و miss penalty برابر ۵۰ نانوثانیه است. میانگین زمان دسترسی به حافظه برای داده‌ها چقدر است؟"]],
    options: { 1: "۲/۵ ns", 2: "۳/۵ ns", 3: "۱۰ ns", 4: "با این اطلاعات نمی‌توان تعیین نمود." },
  }],
  ["kunkurcomputer-q-1209-1389-3077-107", {
    stem: [["", "بزرگترین ایراد سیستم‌هایی که طول تمام دستورات آنها یکسان است چیست؟"]],
    options: {
      1: "کد برخی از دستورات دارای بیت‌های غیر استفاده هستند.",
      2: "دستورات load و store کند هستند.",
      3: "محل هر فیلد در کد دستورات متغیر است و دیکود دستورات سخت است.",
      4: "دستورالعمل‌ها دارای CPI (Clock Per Instruction) بالا هستند.",
    },
  }],
  ["kunkurcomputer-q-1209-1389-3077-109", { stem: [["۱۵٪ store", "۱۰٪ store"], ["(Clock Per Instruction) CPU برنامه", "CPI (Clock Per Instruction) برنامه"]], options: { 1: "۳/۹۵", 2: "۴/۶", 3: "۲۳/۵", 4: "۳۹/۵" } }],
  // CS 1390 (اصول سیستم‌های کامپیوتری, booklet 372B), typed from the booklet: q96's cycle list was scrambled, q101,
  // q104, q105 and q110 lost their options, q102 and its decoder circuit were missing (circuit cut from the page),
  // and q107's options 2 and 3 were swapped.
  ["kunkurcomputer-q-1209-1390-372B-096", {
    stem: [
      ["دستورات load ۵، سایکل، دستورات store ۶، سایکل، دستورات add ۳، سایکل، دستورات mult ۴، سایکل و دستورات jmp ۵، سایکل.", "دستورات load، ۵ سایکل، دستورات store، ۶ سایکل، دستورات add، ۳ سایکل، دستورات mult، ۴ سایکل و دستورات jmp، ۵ سایکل."],
      ["۵۰٪ دستورات add ۱۰٪ دستورات load ۱۵٪ دستورات store ۱۵٪ دستورات mult", "۵۰٪ دستورات add، ۱۰٪ دستورات load، ۱۵٪ دستورات store، ۱۵٪ دستورات mult"],
      ["نصف شود. (CPI) clock per instructions", "نصف شود، CPI (clock per instructions)"],
    ],
  }],
  ["kunkurcomputer-q-1209-1390-372B-101", {
    stem: [["\nXor A, B\nXor B, A\nXor A, B\n(۱) A و B را با هم جمع می‌کند.\n(۲) A و B را تغییر نمی‌دهد.\n(۳) A و B را با هم جابجا می‌کند.", "\n" + code(["xor A, B", "xor B, A", "xor A, B"])]],
    options: { 1: "A و B را با هم جمع می‌کند.", 2: "A را در B قرار می‌دهد.", 3: "A و B را تغییر نمی‌دهد.", 4: "A و B را با هم جابجا می‌کند." },
  }],
  ["kunkurcomputer-q-1209-1390-372B-102", {
    stem: [["", "مدار زیر چه مداری است؟\n![](cs1390_q102_decoder.png)"]],
    figures: ["outputs/source_fidelity/assets/cs_ours/cs1390_q102_decoder.png"],
    options: {
      1: "مدار تفریق‌کننده",
      2: "مدار جمع‌کننده",
      3: "مدار جمع و تفریق‌کننده، A خروجی جمع‌کننده و B خروجی تفریق‌کننده",
      4: "مدار جمع و تفریق‌کننده، B خروجی جمع‌کننده و A خروجی تفریق‌کننده",
    },
  }],
  ["kunkurcomputer-q-1209-1390-372B-104", {
    stem: [["", "در یک کش با سایز ۴ کلمه، اگر الگوی دسترسی به حافظه به صورت ۰، ۱، ۲، ۳، ۴، ۰، ۱، ۲، ۳، ۴ (از چپ به راست) باشد، آنگاه اگر ساختار آن direct mapped باشد نرخ hit برابر ........ و اگر ساختار آن fully associative باشد نرخ hit برابر ........ است."]],
    options: { 1: "۳۰٪ و ۰٪", 2: "۰٪ و ۳۰٪", 3: "۱۰۰٪ و ۰٪", 4: "۰٪ و ۱۰۰٪" },
  }],
  ["kunkurcomputer-q-1209-1390-372B-105", {
    stem: [["", "clock speed یک ماشین که cycle time آن ۲ ns است، چقدر است؟"]],
    options: { 1: "1 GHz", 2: "5 GHz", 3: "5 MHz", 4: "500 MHz" },
  }],
  ["kunkurcomputer-q-1209-1390-372B-107", {
    options: { 1: "کم می‌شود.", 2: "تغییر نمی‌کند چون به تعداد دستورات بستگی ندارد.", 3: "زیاد می‌شود.", 4: "تغییر نمی‌کند چون مراحل Pipeline مشخص نیست." },
  }],
  ["kunkurcomputer-q-1209-1390-372B-110", {
    stem: [["\n۱) least recently used (۲) least frequently used (۳)\n۳) first in first out (۴) هیچ کدام\n«در سوالهای ۱۱۱ تا ۱۲۵، λ کله پوچ به طول صفر و R عملگر معکوس است.»", ""]],
    options: { 1: "least recently used", 2: "least frequently used", 3: "first in first out", 4: "هیچ کدام" },
  }],
  // CS 1391 (اصول سیستم‌های کامپیوتری, booklet 368C): most stems and options of this section came out of the OCR
  // scrambled, cut or empty; typed from the booklet.
  ["kunkurcomputer-q-1209-1391-368C-096", { options: { 3: "دسترسی به اپرندها سخت‌تر است." } }],
  ["kunkurcomputer-q-1209-1391-368C-098", {
    fullStem: "در یک کامپیوتر دو Alu وجود دارد، Alu سریع و Alu کند، که Alu سریع ۱۰ برابر سریع‌تر از Alu کند است. این کامپیوتر دو حالت عملیاتی دارد: حالت سریع و کند. در حالت سریع ۵۰٪ مواقع از Alu سریع استفاده می‌شود و در حالت کند همیشه از Alu کند استفاده می‌شود. اگر زمان اجرای یک برنامه در حالت سریع $T_f$ باشد، زمان اجرای آن برنامه در حالت کند یعنی $T_s$ چقدر است؟",
    options: { 1: "$T_s=2\,T_f$", 2: "$T_s=2.5\,T_f$", 3: "$T_s=5\,T_f$", 4: "$T_s=5.5\,T_f$" },
  }],
  ["kunkurcomputer-q-1209-1391-368C-099", {
    fullStem: "در یک سیستم سلسله‌مراتب حافظه، یک حافظهٔ اصلی و یک کش direct-mapped با سایز ۸۱۹۲ بلاک که هر بلاک دارای ۸ کلمه است، وجود دارد. هر کلمه چهار بایت و تعداد خطوط آدرس ۳۲ بیت است. محتویات خانهٔ حافظهٔ 0x043e2fec در کدام بلاک می‌تواند قرار بگیرد؟",
  }],
  ["kunkurcomputer-q-1209-1391-368C-100", {
    fullStem: "در یک روش نمایش، اعداد صفر تا ۹ به صورت زیر نمایش داده می‌شوند. این روش چه سیستم نمایشی است؟\n" + code(["0000 = 0", "0001 = 1", "0010 = 2", "0011 = 3", "0100 = 4", "1011 = 5", "1100 = 6", "1101 = 7", "1110 = 8", "1111 = 9"]),
    options: { 1: "2421", 2: "8421", 3: "excess3", 4: "binary Gray code" },
  }],
  ["kunkurcomputer-q-1209-1391-368C-101", {
    fullStem: "در یک سیستم چهار دستگاه جانبی با شماره‌های ۱ تا ۴ از طریق یک daisy chain به cpu متصل شده‌اند. زمان سرویس‌دهی به دستگاه ۱ برابر ۲۵ ثانیه، دستگاه ۲ برابر ۱۵ ثانیه، دستگاه ۳ برابر ۴۵ ثانیه و دستگاه ۴ برابر ۵ ثانیه است. اگر در لحظهٔ $t$ دستگاه‌های ۱ و ۳ و در لحظهٔ $t+3$ دستگاه ۲ به cpu وقفه ارسال کنند، چه مدت طول می‌کشد تا نوبت به دستگاه ۳ برسد و درخواست این دستگاه شروع به اجرا شود؟",
    options: { 1: "۰ ثانیه", 2: "۲۵ ثانیه", 3: "۴۰ ثانیه", 4: "هیچ وقت نوبت به دستگاه ۳ نمی‌رسد." },
  }],
  ["kunkurcomputer-q-1209-1391-368C-102", {
    fullStem: "در یک پردازنده باس داده دارای ۱۶ خط است و برای انتقال هر داده از حافظه به پردازنده ۴ سایکل با زمان ۲۵۰ نانوثانیه لازم است. پهنای باند (bandwidth) باس ۲ مگابایت در ثانیه است. اگر زمان سایکل به ۱۲۵ نانوثانیه کاهش یابد، پهنای باند باس چقدر خواهد بود؟",
    options: { 1: "۱ مگابایت در ثانیه", 2: "۲ مگابایت در ثانیه", 3: "۴ مگابایت در ثانیه", 4: "۸ مگابایت در ثانیه" },
  }],
  ["kunkurcomputer-q-1209-1391-368C-104", {
    fullStem: "در یک کامپیوتر که مدیریت حافظهٔ آن صفحه‌بندی (Paging) است، خطوط آدرس ۲۲ بیتی است که ۱۲ بیت آن برای افست (آدرس نسبی) و ۱۰ بیت آن برای آدرس‌دهی جدول صفحه استفاده می‌شود. اندازهٔ هر صفحه چقدر است؟",
    options: { 1: "1K", 2: "2K", 3: "4K", 4: "8K" },
  }],
  ["kunkurcomputer-q-1209-1391-368C-107", {
    fullStem: "فرض کنید یک برنامه روی ماشین A که دارای clock rate برابر 50 MHz است در ۱۰۰ ثانیه اجرا می‌شود و acpI (average clock cycle per Instruction) آن برابر ۵ است. فرض کنید ماشین B، clock rate مثل A دارد اما acpI آن ۱ است. زمان اجرای برنامه روی ماشین B چند ثانیه است؟",
    options: { 1: "۱۰", 2: "۲۰", 3: "۲۵", 4: "۵۰" },
  }],
  ["kunkurcomputer-q-1209-1391-368C-108", {
    fullStem: "فرض کنید که در زمان اجرای یک برنامه، ۴۰٪ دستورات مربوط به دسترسی به حافظه است. اگر کارآیی حافظه ۲ برابر شود، زمان اجرای یک برنامه که قبلاً ۵۰ ثانیه بوده چند ثانیه خواهد شد؟",
    options: { 1: "۴۰", 2: "۵۰", 3: "۲۵", 4: "۲۰" },
  }],
  ["kunkurcomputer-q-1209-1391-368C-109", {
    fullStem: "برنامهٔ اسمبلی زیر چه عملی انجام می‌دهد؟\n" + code(["mov  a, j", "mov  b, 1", "shl  b, a", "not  b", "and  c, b"]),
    dropFigures: true,
    options: { 1: "بیت j متغیر c را صفر می‌کند.", 2: "بیت j متغیر c را یک می‌کند.", 3: "متغیر c را j واحد به چپ شیفت می‌دهد.", 4: "متغیرهای c و j را با هم and می‌کند." },
  }],
  ["kunkurcomputer-q-1209-1391-368C-110", {
    fullStem: "در یک پردازنده دستورالعمل $\text{Cmp}\ r_1, r_2$ محتویات $r_1$ و $r_2$ را که اعداد علامت‌دار هستند از یکدیگر کم می‌کند ($r_1-r_2$) و برحسب نتیجهٔ تفریق بر روی چهار Flag به صورت زیر تأثیر می‌گذارد: $Z=1$ اگر نتیجه صفر باشد، $O=1$ اگر سرریز رخ دهد، $S=1$ اگر نتیجه منفی باشد و $C=1$ اگر نتیجه دارای Carry باشد. در این پردازنده دستور $\text{JNG addr}$ که معمولاً بعد از دستور Cmp استفاده می‌شود، به دستوری که آدرس آن addr است پرش می‌کند اگر $r_1$ بزرگ‌تر از $r_2$ نباشد. اگر XNOR نشان‌دهندهٔ exclusive nor باشد، در این صورت دستور Cmp عمل پرش را انجام می‌دهد اگر:",
    options: { 1: "$(S\ \text{XNOR}\ O)=1$ یا $Z=1$", 2: "$(S\ \text{XNOR}\ O)=1$ و $Z=1$", 3: "$(S\ \text{XNOR}\ O)=0$ یا $Z=1$", 4: "$(S\ \text{XNOR}\ O)=0$ یا $Z=0$" },
  }],
  // CS 1392 (اصول سیستم‌های کامپیوتری, booklet 370C), typed from the booklet: q99, q107 and q109 lost their options
  // into the stem, q100-q102 had their numbers and formulas garbled, q105 carried stray images.
  ["kunkurcomputer-q-1209-1392-370C-096", { options: { 4: "Fully associative، Direct mapped و 2-way set associative" } }],
  ["kunkurcomputer-q-1209-1392-370C-099", {
    fullStem: "در رابطه با شیفت عدد داده‌شدهٔ x (که می‌تواند مثبت یا منفی باشد) کدام جمله غلط است؟",
    options: { 1: "نتیجهٔ شیفت به راست x برابر است با $x/2$", 2: "نتیجهٔ شیفت به راست x برابر است با $\lfloor x/2\rfloor$", 3: "نتیجهٔ شیفت به چپ x برابر است با $2x$", 4: "نتیجهٔ شیفت به چپ $(x+1)$ برابر است با $2(x+1)$" },
  }],
  ["kunkurcomputer-q-1209-1392-370C-100", { stem: [["یک\nتراشه DDR", "یک تراشهٔ DDR"]], options: { 1: "3.2 Gbps", 2: "16 Gbps", 3: "$1.6^2$ Gbps", 4: "200 Mbps" } }],
  ["kunkurcomputer-q-1209-1392-370C-101", {
    fullStem: "عدد دسیمال $(m)_{10}\times10^y$ تقریباً برابر با کدام عدد باینری است؟",
    options: { 1: "$(m)_2\times2^{y}$", 2: "$(m)_2\times2^{3.32y}$", 3: "$(m)_2\times2^{\log_{10}y}$", 4: "$(m)_2\times2^{-0.32y}$" },
  }],
  ["kunkurcomputer-q-1209-1392-370C-102", {
    options: { 1: "$-0.41796875\times2^{70}$", 2: "$-1.41796875\times2^{70}$", 3: "$-0.41796875\times2^{-57}$", 4: "$-1.41796875\times2^{-57}$" },
  }],
  ["kunkurcomputer-q-1209-1392-370C-105", { stem: [["خسن اساسی", "حُسن اساسی"]], options: { 4: "دسترسی به اپرندها سریعتر است." }, dropFigures: true }],
  ["kunkurcomputer-q-1209-1392-370C-107", {
    fullStem: "کدام یک از حافظه‌های زیر غیرفرار (non-volatile) هستند؟",
    options: { 1: "RAM", 2: "DRAM", 3: "SRAM", 4: "EEPROM" },
  }],
  ["kunkurcomputer-q-1209-1392-370C-109", {
    fullStem: "در یک کامپیوتر یک حافظهٔ اصلی و یک cache در کنار هم عمل می‌کنند. کلمات حافظه ۴ بایتی، حافظه از ۶۴ بلاک تشکیل شده است، حجم هر بلاک ۸ کلمه می‌باشد و حجم حافظهٔ cache نیز برابر ۸ بلاک است و ساختار حافظه two-way set-associative cache است. تعداد بیت‌های مورد نیاز برای فیلدهای index و tag که برای آدرس‌دهی cache استفاده می‌شود چقدر است؟",
    options: { 1: "tag = ۴ و index = ۲", 2: "tag = ۴ و index = ۳", 3: "tag = ۵ و index = ۲", 4: "tag = ۵ و index = ۳" },
  }],
  // CE 1385 «دروس تخصصی مشترک» (booklet 2), typed from the booklet pages: q60 and q67 had no drawing (cut from
  // the page), q61, q74, q75, q77 and q78 came out of the OCR garbled, q79's options 3 and 4 were swapped.
  ["kunkurcomputer-q-1277-1385-b2-060", {
    dropFigures: true,
    fullStem: "اتومات متناهی زیر را در نظر می‌گیریم. اتومات کمینه (minimized) مربوطه دارای چند حالت خواهد بود؟\n![](ce1385_q060_dfa.png)",
    figures: ["outputs/source_fidelity/assets/ce_ours/ce1385_q060_dfa.png"],
    options: { 4: "۴" },
  }],
  ["kunkurcomputer-q-1277-1385-b2-061", {
    fullStem: String.raw`$\delta(q,a)=(q',X,L)$ و $\delta(q,a)=(q',X,R)$ قواعد نمونهٔ یک ماشین تورینگ می‌باشند که اگر ماشین در حالت $q$ باشد و سر آن حرف $a$ را روی نوار ببیند، ماشین به حالت $q'$ رفته، حرف $a$ با $X$ عوض شده و سر ماشین به ترتیب به راست (R) و یا چپ (L) می‌رود. زبان ماشین تورینگ با قواعد زیر کدام است؟ $q_4$ حالت نهایی، $B$ علامت جای خالی روی نوار و $\Sigma=\{a,b\}$ مجموعهٔ واژه‌های زبان است:` + "\n" + String.raw`$\delta(q_0,a)=(q_1,X,R)$، $\delta(q_0,y)=(q_3,y,R)$، $\delta(q_1,a)=(q_1,a,R)$، $\delta(q_1,y)=(q_1,y,R)$، $\delta(q_1,b)=(q_2,y,L)$،` + "\n" + String.raw`$\delta(q_2,a)=(q_2,a,L)$، $\delta(q_2,y)=(q_2,y,L)$، $\delta(q_2,x)=(q_0,x,R)$، $\delta(q_3,y)=(q_3,y,R)$، $\delta(q_3,B)=(q_4,B,R)$`,
    options: { 1: String.raw`$\{a^nb^n\mid n\ge0\}$`, 2: String.raw`$\{a^nb^na^n\mid n\ge1\}$`, 3: String.raw`$\{w\in(a+b)^+\mid$ تعداد $a$ها با تعداد $b$ها برابر است$\}$`, 4: "هیچ‌کدام" },
  }],
  ["kunkurcomputer-q-1277-1385-b2-067", {
    dropFigures: true,
    stem: [["خروجی مدار در زمان t₁, t₂, t₃, t₄ کدام است؟", "خروجی مدار در زمان‌های $t_1$، $t_2$ و $t_3$ کدام است؟\n![](ce1385_q067_dff.png)"]],
    figures: ["outputs/source_fidelity/assets/ce_ours/ce1385_q067_dff.png"],
    options: { 1: "Q در $t_1$، $t_2$ و $t_3$ برابر ۱، ۰ و ۰ است.", 2: "Q در $t_1$، $t_2$ و $t_3$ برابر ۱، ۱ و ۱ است.", 3: "Q در $t_1$، $t_2$ و $t_3$ برابر ۱، ۰ و ۱ است.", 4: "Q در $t_1$، $t_2$ و $t_3$ برابر ۱، ۱ و ۰ است." },
  }],
  ["kunkurcomputer-q-1277-1385-b2-053", { dropFigures: true }],
  ["kunkurcomputer-q-1277-1385-b2-055", {
    dropFigures: true,
    stem: [["\n\n| i | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |\n|---|---|---|---|---|---|---|---|---|---|---|\n| T[i] | 75 | | 30 | | 17 | 28 | 20 | 7 | | |\n\n", "\n"]],
    table: { headers: ["i", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"], rows: [["T[i]", "75", "", "30", "", "17", "28", "20", "7", "", ""]] },
  }],
  ["kunkurcomputer-q-1277-1385-b2-068", { stem: [["باشد تا\n\nاستفاده", "باشد تا استفاده"]] }],
  ["kunkurcomputer-q-1277-1385-b2-073", { options: { 1: "پیشنهاد اول سریع‌تر می‌باشد.", 2: "پیشنهاد دوم سریع‌تر می‌باشد.", 3: "هر دو پیشنهاد یکسان زمان می‌برند." } }],
  ["kunkurcomputer-q-1277-1385-b2-074", {
    fullStem: "کدام یک از گزینه‌های زیر در رابطه با حافظهٔ مجازی (Virtual memory) صحیح‌تر است؟",
    options: {
      1: "حافظهٔ مجازی توسط مکانیسم قاب‌بندی (Paging) پیاده‌سازی می‌گردد.",
      2: "حافظهٔ مجازی برای محیط چند برنامه (Multiprogramming) مفید بوده و تنها در این مورد، مورد استفاده قرار می‌گیرد.",
      3: "حافظهٔ مجازی یک تصویر مجرد (abstract) یکنواخت (Uniform) و تقریباً نامحدود از حافظه در اختیار کاربر (user) قرار می‌دهد.",
      4: "گزینهٔ ۱ و ۲ هر دو صحیح‌اند.",
    },
  }],
  ["kunkurcomputer-q-1277-1385-b2-075", {
    fullStem: "در یک سیستم همروند، هر پروسس برای ورود به بخش بحرانی تابع enter-region و پس از خروج از بخش بحرانی تابع leave-region آمده در زیر را صدا می‌کند. کدام گزینه صحیح است؟\n" + code([
      "#define FALSE 0", "#define TRUE  1", "#define N     2", "int turn;", "int interested[N];", "void enter_region(int process)", "{", "    int other;", "    other = 1 - process;", "    interested[process] = TRUE;", "    turn = process;", "    while (turn == process && interested[other] == TRUE) { }", "}", "void leave_region(int process) {", "    interested[process] = FALSE;", "}"]),
    options: { 1: "امکان گرسنگی وجود دارد. (Starvation)", 2: "امکان بن‌بست وجود دارد. (deadlock)", 3: "انحصار متقابل تأمین می‌شود.", 4: "انحصار متقابل تأمین نمی‌شود." },
  }],
  ["kunkurcomputer-q-1277-1385-b2-077", {
    fullStem: "در یک مدیریت حافظهٔ اصلی به شکل صفحه‌بندی بدون حافظهٔ مجازی، همهٔ فضای مورد نیاز فرایندها در ابتدا اختصاص نمی‌یابد، اما وقتی صفحه‌ای به حافظهٔ اصلی منتقل شد تا انتهای کار فرایند مربوط در حافظه باقی می‌ماند. به‌اضافه، هر فرایند در نهایت تمام صفحاتش به حافظهٔ اصلی منتقل می‌شود. حافظهٔ اصلی دارای ۱۲۰۰ قاب صفحه است. جدول زیر سه فرایند $P_1$، $P_2$ و $P_3$، حداکثر فضای مورد نیاز هر یک (بر حسب صفحه) و تعداد قاب صفحهٔ واگذارشده به هر یک را در حال حاضر نشان می‌دهد. اگر فرایند ۴ وارد شود و کل فضای مورد نیاز آن ۶۰۰ قاب صفحه باشد، حداکثر چند قاب صفحه در ابتدا می‌توان به آن اختصاص داد که سیستم safe باشد؟",
    table: { headers: ["فرایند", "حداکثر فضای مورد نیاز", "فضای واگذارشده"], rows: [["$P_1$", "۹۵۰", "۶۰۰"], ["$P_2$", "۲۰۰", "۱۰۰"], ["$P_3$", "۵۵۰", "۲۵۰"]] },
    options: { 1: "۵۰", 2: "۱۵۰", 3: "سیستم در وضعیت فعلی safe نیست.", 4: "در مورد حافظهٔ اصلی صفحه‌بندی‌شده حالت hold and wait پیش نمی‌آید، لذا سیستم همیشه safe است." },
  }],
  ["kunkurcomputer-q-1277-1385-b2-078", {
    fullStem: "فرض کنید تحت یک مدیریت حافظهٔ مجازی هر صفحه ۵۱۲ بایت داشته باشد. برنامه‌نویسی ماتریس $256\times256$ عضوی را از نوع صحیح (دو بایتی) مطابق کد زیر آغازسازی می‌کند:\n" + code(["for i = 1 to 256 do", "    for j = 1 to 256 do", "        A[i][j] = 0;"]) + "\nاگر ماتریس به صورت سطر-سطر در حافظهٔ اصلی ذخیره شود و حافظهٔ اصلی فقط یک قاب صفحهٔ خالی برای داده‌ها داشته باشد، تعداد خطاهای صفحه (page fault) چقدر است؟",
    options: { 1: "۵۱۲", 2: "۲۵۶", 3: "۱۲۸", 4: "۶۴" },
  }],
  ["kunkurcomputer-q-1277-1385-b2-079", {
    stem: [["\n\n|  پروسس | زمان ورود به سیستم | زمان مورد نیاز پردازش  |\n| --- | --- | --- |\n|  P₁ | ۰ | ۸  |\n|  P₂ | ۳ | ۴  |\n|  P₃ | ۲ | ۹  |\n|  P₄ | ۳ | ۵  |\n\n", "\n"], ["کمترین\n\nمتوسط زمان تکمیل = Turn around time", "کمترین «متوسط زمان تکمیل» (Turn around time)"]],
    table: { headers: ["پروسس", "زمان ورود به سیستم", "زمان مورد نیاز پردازش"], rows: [["$P_1$", "۰", "۸"], ["$P_2$", "۳", "۴"], ["$P_3$", "۲", "۹"], ["$P_4$", "۳", "۵"]] },
    options: { 3: "FCFS (First come first serve)", 4: "گردشی Round Robin با میزان زمانی (Quantum time) ۱" } }],
  // CE 1385 «دروس تخصصی نرم‌افزار» (booklet 1), algorithm questions typed from the booklet: q38/q41/q43 options were
  // run together, q44 lost its program.
  ["kunkurcomputer-q-1277-1385-b1-038", {
    fullStem: String.raw`کدام یک از عبارات زیر جواب رابطهٔ بازگشتی $T(n)\le T\left(\frac n5\right)+T\left(\frac{7n}{10}\right)+n$ است؟`,
    options: {
      1: String.raw`$T(n)\le\sum_{i=0}^{\log_{\frac{10}{7}}n}\left(\frac{7}{10}\right)^in$`,
      2: String.raw`$T(n)\le\sum_{i=0}^{\log_5 n}\left(\frac{7}{10}\right)^in$`,
      3: String.raw`$T(n)\le\sum_{i=0}^{\log_{\frac{10}{7}}n}\left(\frac{9}{10}\right)^in$`,
      4: String.raw`$T(n)\le\sum_{i=0}^{\log_5 n}\left(\frac{9}{10}\right)^in$`,
    },
  }],
  ["kunkurcomputer-q-1277-1385-b1-039", { options: { 3: String.raw`یک الگوریتم تقسیم و حل است که نمونه‌های $n$ تایی را به زیرنمونه‌های $\frac n2$ تایی تبدیل می‌کند و $\theta(\sqrt n)$ زمان نیاز دارد.` } }],
  ["kunkurcomputer-q-1277-1385-b1-041", {
    fullStem: String.raw`$T$ درخت فراگیر کمینه برای یک گراف $G=(V,E)$ است. وزن یک یال $e\in E$ را کاهش می‌دهیم. با چه مرتبه‌ای می‌توان درخت فراگیر کمینهٔ گراف جدید را به دست آورد؟`,
    options: { 1: "$O(|V|)$", 2: "$O(|V|+|E|)$", 3: "$O(|E|\log|V|)$", 4: "$O(|V|\log|E|)$" },
  }],
  ["kunkurcomputer-q-1277-1385-b1-043", {
    fullStem: String.raw`تابع $T(n)=2T\left(\lfloor\sqrt n\rfloor\right)+\log n$ را در نظر بگیرید. کدام یک از روابط زیر برای $T(n)$ درست است؟`,
    options: { 1: "$T(n)=O(\log\log n)$", 2: "$T(n)=O(\log n\,\log\log n)$", 3: "$T(n)=O(n\log\log n)$", 4: "$T(n)=O(n\log n\log n)$" },
  }],
  ["kunkurcomputer-q-1277-1385-b1-044", {
    fullStem: String.raw`الگوریتم زیر هزینهٔ ضرب بهینهٔ $n$ ماتریس $M_1\times M_2\times\dots\times M_n$ را که ابعاد $M_i$ برابر $d_{i-1}\times d_i$ است مشخص می‌کند. مجموع تعداد خواندن درایه‌های $C$ در این الگوریتم چند تاست؟` + "\n" + code(["for i := 1 to n do", "    c[i,i] = 0", "for l := 2 to n do", "    for i := 1 to n-l+1 do", "    {   j := i+l-1", "        c[i,j] = min over i <= k < j of (c[i,k] + c[k+1,j] + d[i-1]*d[k]*d[j])", "    }"]),
    options: { 1: "$\sum_{l=1}^{n}(2l-1)(n-l)$", 2: "$\sum_{l=2}^{n}(2l-1)(n-l)$", 3: "$\sum_{l=2}^{n}2(l-1)(n-l+1)$", 4: "$\sum_{l=2}^{n}2(l-1)(n-l)$" },
  }],
  // CE 1385 «دروس تخصصی هوش مصنوعی» (booklet 2), typed from the booklet: q59 program and options, q60/q63/q64 options,
  // q71's options were out of order in the bank (booklet order restored), OCR leftovers in q62/q65/q68/q70/q72.
  ["kunkurcomputer-q-1277-1385-b2h-059", {
    fullStem: "زیربرنامهٔ زیر را در نظر بگیرید:\n" + code(["Procedure Time(x) {", "    if (x < 8) write(\"Massage\")", "    else {", "        Time(floor(x/2))", "        Time(floor(x/4))", "        Time(floor(x/8))", "    }", "}"]) + "\nاگر $t(x)$ تعداد دفعات چاپ پیغام Message روی صفحه برای فراخوانی $\text{Time}(x)$ باشد، کدام یک از موارد زیر صحیح است؟",
    options: { 1: "$t(9)=4;\ t(16)=5;\ t(36)=8$", 2: "$t(9)=3;\ t(16)=5;\ t(36)=9$", 3: "$t(9)=3;\ t(16)=6;\ t(36)=8$", 4: "$t(9)=4;\ t(16)=6;\ t(36)=9$" },
  }],
  ["kunkurcomputer-q-1277-1385-b2h-060", {
    fullStem: "یک شمارندهٔ $k$ بیتی در ابتدا مقدار صفر دارد. این شمارنده را $2^k$ بار و هر بار به مقدار ۱ واحد افزایش می‌دهیم. مجموع تعداد تغییرات بیت‌های این شمارنده (از ۰ به ۱ و برعکس) چند تاست؟",
    options: { 1: "$\sum_{i=1}^{k}\frac{n}{2^i}$", 2: "$\theta(n^2)$", 3: "$\sum_{i=1}^{k}\frac{n}{2^{i-1}}$", 4: "$\theta(n\log n)$" },
  }],
  ["kunkurcomputer-q-1277-1385-b2h-062", {
    fullStem: "فرض کنیم که T یک درخت پوشای مینیمم برای گراف G باشد. اگر مقادیر برخی از یال‌های G کاهش پیدا کنند و گراف حاصل را G' بنامیم، در این صورت:",
    options: {
      1: "T در هر حال یک درخت پوشای مینیمم از G' خواهد بود.",
      2: "اگر یال‌هایی که مقدارشان کاهش پیدا کرده همگی متعلق به T باشند، آنگاه T یک درخت پوشای مینیمم برای G' خواهد بود.",
      3: "حتی اگر فقط بخشی از یال‌هایی که مقدارشان کاهش یافته متعلق به T باشند، T یک درخت پوشای مینیمم از G' خواهد بود.",
      4: "T یک درخت پوشای مینیمم از G' خواهد بود اگر یال‌هایی که مقدارشان کاهش پیدا کرده همگی متعلق به T' باشند و نیز کلیهٔ یال‌های متعلق به T کاهش یافته باشند.",
    },
  }],
  ["kunkurcomputer-q-1277-1385-b2h-063", {
    fullStem: "توابع $f(n)=4^{\log n}$، $g(n)=(\log n)^{\log n}$ و $h(n)=\log^2n$ را در نظر می‌گیریم. کدام یک از گزاره‌های زیر صحیح است؟",
    options: { 1: "$f(n)\in O(g(n)),\ f(n)\in\Omega(h(n))$", 2: "$g(n)\in\Omega(h(n)),\ h(n)\in\Omega(f(n))$", 3: "$f(n)\in\theta(h(n)),\ g(n)\in\Omega(f(n))$", 4: "$h(n)\in O(g(n)),\ f(n)\in\theta(g(n))$" },
  }],
  ["kunkurcomputer-q-1277-1385-b2h-064", {
    fullStem: "آرایهٔ A تقریباً مرتب شده است، یعنی برای $i=1,2,\dots,n-k$ داریم $A[i]\le A[i+k]$. برای مرتب نمودن تمام $n$ عضو حداقل چه مقدار زمان لازم است؟",
    options: { 1: "$\theta(n)$", 2: "$\theta(n\cdot k)$", 3: "$O(n\log k)$", 4: "$O(n\log n)$" },
  }],
  ["kunkurcomputer-q-1277-1385-b2h-065", { stem: [["کدام\n\nیک", "کدام یک"]], options: { 2: "یک min-heap بر روی A می‌سازیم. از ریشه شروع می‌کنیم و برای پیدا کردن x به یکی از زیردرخت‌های آن می‌رویم و کار را به صورت بازگشتی دنبال می‌کنیم.", 3: "یک درخت دودویی جستجوی متوازن بر روی عناصر A می‌سازیم و کار جستجو برای پیدا کردن x را از ریشه و سپس یکی از زیردرخت‌های آن دنبال می‌کنیم." } }],
  ["kunkurcomputer-q-1277-1385-b2h-068", { stem: [["گره\n\nمورد نظر است؟", "گره مورد نظر است."]] }],
  ["kunkurcomputer-q-1277-1385-b2h-070", { stem: [["شاخه‌هایی\n\nخواهد", "شاخه‌هایی خواهد"]] }],
  ["kunkurcomputer-q-1277-1385-b2h-071", {
    options: {
      1: "$\forall x,\exists y\ \text{mother}(x,y)\wedge(\forall z\ \text{mother}(x,z)\Rightarrow y=z)$",
      2: "$\forall x\exists y\ \text{mother}(x,y)\wedge(\forall x\neg\text{mother}(x,z))$",
      3: "$\forall x,y(\text{mother}(x,y))\Rightarrow\neg(\exists z\ \text{mother}(x,z))$",
      4: "$\forall x,y,z(\text{mother}(x,y)\wedge\text{mother}(x,z))\Rightarrow y=z$",
    },
  }],
  ["kunkurcomputer-q-1277-1385-b2h-072", { options: { 4: "$$f(Y, g(Y), g(m(X), n))$$" } }],
  // CE 1386 «دروس تخصصی مشترک» (booklet 2), typed from the booklet pages: line breaks in mid-sentence, q52/q54 programs,
  // q61's grammar (missing in the bank), the options of q55/q63/q65/q72 (empty or garbled), q63's circuit (cut from
  // the page; its drawn pulse options are described in words), q73 «8×8» and option 2, q78 powers of two.
  ["kunkurcomputer-q-1277-1386-b2-051", { fullStem: "کدام یک از گزاره‌های زیر در مورد یک درخت ۵تایی کامل با ۹۵ گره صحیح است؟ با فرض این که ریشه گرهٔ اول باشد و در هر عمق گره‌ها به ترتیب از چپ به راست در نظر گرفته شوند." }],
  ["kunkurcomputer-q-1277-1386-b2-052", {
    fullStem: "$n$ عدد در آرایهٔ $T$ ذخیره شده‌اند. برای $T$ الگوریتم زیر را اجرا می‌کنیم. اگر $t$ تعداد دفعات اجرای حلقهٔ repeat باشد، کدام یک از گزاره‌های زیر صحیح است، با فرض این که $k=\\lfloor\\lg n\\rfloor$؟\n" + code(["procedure M(T[1..n])", "  for i <- floor(n/2) downto 1 do", "    R <- i", "    repeat", "      j <- R", "      if 2j <= n and T[2j] > T[R] then", "        R <- 2j", "      if 2j+1 <= n and T[2j+1] > T[R] then", "        R <- 2j+1", "      swap T[j], T[R]", "    until j = R"]),
    options: {
      1: "$t\\le2\\times2^{k-2}+3\\times2^{k-3}+\\dots+k$",
      2: "$t\\le3\\times2^{k-2}+4\\times2^{k-3}+\\dots+k$",
      3: "$t\\le3\\times2^{k-2}+4\\times2^{k-3}+\\dots+(k+1)$",
      4: "$t\\le2\\times2^{k-1}+3\\times2^{k-2}+\\dots+(k+1)$",
    },
  }],
  ["kunkurcomputer-q-1277-1386-b2-053", {
    fullStem: "کامپیوتری در واحد زمان مسئله‌ای به اندازهٔ ۱۶ را که الگوریتم آن از مرتبهٔ زمانی $n2^n$ است حل می‌کند. اگر سرعت کامپیوتر ۱۳۱۰۷۲ برابر گردد، این کامپیوتر همان مسئله را با چه اندازه‌ای در واحد زمان حل خواهد کرد؟",
    options: { 1: "$16+17+\\log17$", 2: "$16\\times17\\times\\log17$", 3: "$32$", 4: "$16+\\log131072$" },
  }],
  ["kunkurcomputer-q-1277-1386-b2-054", {
    fullStem: "در یک درخت جست‌وجوی دودویی $T$ با $n$ گره، فرض کنید هر گرهٔ $x$ دارای کلید $key(x)$ و نیز $size(x)$ است که تعداد عناصر زیردرخت به ریشهٔ $x$ (شامل خود $x$) را نشان می‌دهد. فرض کنید $left[x]$، $right[x]$ و $p[x]$ به ترتیب فرزند چپ، راست و پدر $x$ باشند. می‌خواهیم با دریافت $x$ مرتبهٔ $key(x)$ را به دست آوریم. مرتبهٔ یک عدد، تعداد عددهای کوچک‌تر یا مساوی آن عدد است. کدام یک از الگوریتم‌های زیر درست است؟\nالگوریتم ۱:\n" + code(["r := 0", "y := x", "while y != root[T] do", "  if y = right[p[y]]", "  then r := r + size[left[p[y]]] * 1", "  y := p[y]", "end", "return r"]) + "\nالگوریتم ۲:\n" + code(["r := size[left[x]] + 1", "y := x", "while y != root[T] do", "  if y = right[p[y]]", "  then r := r + size[left[p[y]]] + 1", "  y := p[y]", "end", "return r"]) + "\nالگوریتم ۳:\n" + code(["r := size[left[x]]", "y := x", "while y != root[T] do", "  if y = right[p[y]]", "  then r := r + size[left[y]]", "  y := p[y]", "end", "return r"]) + "\nالگوریتم ۴:\n" + code(["r := 0", "y := x", "while y != root[T] do", "  if y = right[p[y]]", "  then r := r + size[left[y]]", "  y := p[y]", "end", "return r"]),
    options: { 1: "الگوریتم ۱", 2: "الگوریتم ۲", 3: "الگوریتم ۳", 4: "الگوریتم ۴" },
  }],
  ["kunkurcomputer-q-1277-1386-b2-055", {
    fullStem: "رابطه‌های بازگشتی زیر برای اعداد صحیح $n>2$ تعریف شده‌اند و داریم $T(0)=T(1)=1$. کدام یک از این روابط جواب چندجمله‌ای (polynomial) ندارد؟",
    options: { 1: "$T(N)=2T(N-2)+1$", 2: "$T(N)=T(\\lfloor\\frac{7N}{8}\\rfloor)+8N+1$", 3: "$T(N)=3T(\\lfloor\\frac N2\\rfloor)+N^2$", 4: "$T(N)=T(N-1)+N^2$" },
  }],
  ["kunkurcomputer-q-1277-1386-b2-057", {
    fullStem: "اگر $\\Sigma=\\{a,b,c\\}$ و $L-\\Sigma^*=\\varphi$ باشد، آنگاه $L$ کدام یک از زبان‌های زیر می‌تواند باشد؟\n$\\Sigma^*$ (I)، $a^nb^{n^2}c^n$ (II)، $\\varphi$ (III)، $\\varepsilon$ (IV)",
    options: { 1: "فقط I", 2: "فقط IV", 3: "فقط I و III", 4: "I، II، III و IV" },
  }],
  ["kunkurcomputer-q-1277-1386-b2-059", { fullStem: "برای تشخیص زبان $L=\\{a^nb^n\\mid n\\ge0\\}$ یک ماشین تورینگ ساخته‌ایم. حداقل هزینهٔ تشخیص $w\\in L$ با این ماشین تورینگ در چه حدی است؟" }],
  ["kunkurcomputer-q-1277-1386-b2-061", {
    fullStem: "زبان گرامر G کدام است؟\n" + String.raw`$S\to aAb\mid bBa\mid bCa$` + "\n" + String.raw`$A\to aaAb\mid ab$` + "\n" + String.raw`$B\to bBa\mid a$` + "\n" + String.raw`$C\to aC\mid bC$`,
    options: {
      1: String.raw`$a^{2k+2}b^{k+1}\cup b^+a^+,\quad k\ge0$`,
      2: String.raw`$a^{2k}b^k\cup(ba)^*a,\quad k\ge1$`,
      3: String.raw`$a^{k+1}b^k\cup b^la^l,\quad l\ge1,\ k\ge2$`,
      4: String.raw`$a^2a^{2k}b^kb^2\cup b^la^{l+1},\quad k\ge0,\ l\ge1$`,
    },
  }],
  ["kunkurcomputer-q-1277-1386-b2-062", { fullStem: "شکل زیر یک شیفت رجیستر را نشان می‌دهد که در هر clock یک بیت محتوای خود را به راست شیفت می‌دهد. اگر مقدار اولیهٔ این شیفت رجیستر ۰۰۰۱ باشد، دورهٔ تناوب این شیفت رجیستر چند clock cycle است؟" }],
  ["kunkurcomputer-q-1277-1386-b2-063", {
    fullStem: "در مدار نشان داده شده، شرایط ورودی‌های مدار برای این که در خروجی یک glitch یا Hazard (پالس ناخواسته) اتفاق بیفتد چه می‌باشد؟ نوع پالس، زمان آن و شرایط ورودی را معلوم کنید.\n![](ce1386_q063_hazard.png)",
    dropFigures: true,
    figures: ["outputs/source_fidelity/assets/ce_ours/ce1386_q063_hazard.png"],
    options: {
      1: "abc از ۰۱۰ به ۰۰۱؛ W یک پالس مثبت (۰ به ۱ و برگشت به ۰) به پهنای 4 ns",
      2: "abc از ۰۰۰ به ۰۰۱؛ W یک پالس منفی (۱ به ۰ و برگشت به ۱) به پهنای 4 ns",
      3: "abc از ۰۰۱ به ۰۰۰؛ W یک پالس مثبت به پهنای 4 ns",
      4: "abc از ۰۰۰ به ۰۰۱؛ W یک پالس مثبت به پهنای 4 ns",
    },
  }],
  ["kunkurcomputer-q-1277-1386-b2-064", { options: { 1: "$w=\\overline{a\\bar b\\bar c\\cdot\\bar ac}$" } }],
  ["kunkurcomputer-q-1277-1386-b2-065", {
    fullStem: "تابع بولین $f(A,B,C,D,E)=\\bar A\\bar D\\bar E+\\bar B\\bar C\\bar D+\\bar CD\\bar E$ را در نظر بگیرید. پس از رفع تمام Hazardها در این تابع به کدام یک از گزینه‌های زیر خواهیم رسید؟",
    options: {
      1: "$\\bar A\\bar D\\bar E+\\bar B\\bar C\\bar D+\\bar CD\\bar E+\\bar A\\bar B\\bar C\\bar E+\\bar B\\bar C\\bar E$",
      2: "$\\bar A\\bar D\\bar E+\\bar B\\bar C\\bar D+\\bar CD\\bar E$",
      3: "$\\bar A\\bar D\\bar E+\\bar B\\bar C\\bar D+\\bar CD\\bar E+\\bar A\\bar B\\bar C\\bar E+\\bar A\\bar B\\bar C\\bar E$",
      4: "$\\bar A\\bar D\\bar E+\\bar B\\bar C\\bar D+\\bar CD\\bar E+\\bar A\\bar C\\bar E+\\bar B\\bar C\\bar E$",
    },
  }],
  ["kunkurcomputer-q-1277-1386-b2-068", { fullStem: "از cache دولایه ($L_1$ و $L_2$) استفاده شده است. تأخیر دستیابی به $L_1$ برابر ۱ ns و برای $L_2$ برابر با ۱۰ ns است. زمان دستیابی به حافظهٔ اصلی برای یک بلوک ۱۰۰ ns می‌باشد. اگر درصد خطا (miss) برای $L_1$ و $L_2$ به ترتیب ۱۰٪ و ۵۰٪ باشد، متوسط زمان رجوع به حافظه چقدر است؟" }],
  ["kunkurcomputer-q-1277-1386-b2-069", { fullStem: "یک معماری خاص را به دو صورت می‌توان پیاده‌سازی کرد. ماشین A دارای سیکل ساعت ۵۰ ns و متوسط زمان اجرای هر دستور آن برای اجرای یک benchmark خاص ۴ سیکل است. ماشین B دارای سیکل ساعت ۶۵ ns است و متوسط زمان اجرای هر دستور (برای همان برنامهٔ قبل) ۲٫۵ سیکل است. کدام ماشین سریع‌تر است و چند برابر؟" }],
  ["kunkurcomputer-q-1277-1386-b2-072", {
    fullStem: "سخت‌افزاری قادر به جمع اعداد ۸ بیتی با علامت و بدون علامت است و پرچم‌های (C) نقلی، (S) علامت و (V) سرریز را تولید می‌کند. اگر دو عدد بدون علامت زیر را جمع کنیم، کدام گزینه محتویات صحیح پرچم‌ها را نشان می‌دهد؟\nعدد اول = 11010101\nعدد دوم = 10011111",
    options: { 1: "VSC = 001", 2: "VSC = 011", 3: "VSC = 101", 4: "VSC = 111" },
  }],
  ["kunkurcomputer-q-1277-1386-b2-073", {
    fullStem: "به فرض این که یک آرایهٔ $8\\times8$ در حافظه به صورت به ترتیب سطر (row-order) بار شده باشد، کدام یک از سازمان‌های حافظهٔ زیر سریع‌ترین دسترسی به ستون سوم آرایه را ممکن می‌کند؟ حجم حافظهٔ ماشین $2^{16}$ کلمه است که متشکل از ۸ پیمانهٔ حافظهٔ $2^{13}$ کلمه‌ای است. خطوط آدرس با $A_{15}\\ldots A_1A_0$ نشان داده می‌شوند.",
    options: { 1: "برگ‌برگ‌سازی (interleaving) بر اساس خطوط آدرس $A_5A_4A_3$", 2: "برگ‌برگ‌سازی بر اساس خطوط $A_2A_1A_0$", 3: "برگ‌برگ‌سازی بر اساس خطوط $A_{15}A_{14}A_{13}$", 4: "برگ‌برگ‌سازی بر اساس خطوط $A_{12}A_{11}A_{10}$" },
  }],
  ["kunkurcomputer-q-1277-1386-b2-078", { stem: [["۲۲۴ بایت", "$2^{24}$ بایت"], ["۲۱۰ بایت", "$2^{10}$ بایت"]] }],
  // CE 1387 «دروس تخصصی مشترک» (booklet 2), typed from the booklet pages: q64's equations (bars lost), q68/q70-q73
  // options run into the stem, q73's powers of two, q77-q79 leading numbers, q79's program.
  ["kunkurcomputer-q-1277-1387-b2-063", { fullStem: "اتومات متناهی M و زبان‌های $L_1$ تا $L_4$ مفروض‌اند. رابطهٔ $L(M)$ با $L_1$ تا $L_4$ کدام است؟\n$L_1=(0+1)(0+1)^*$\n$L_2=(0+(0+1)1^*1)^*(0+1)1^*$\n$L_3=0^*(0+1)1^*(10^*(0+1)1^*)^*$\n$L_4=(0+110)(0+1)^*$" }],
  ["kunkurcomputer-q-1277-1387-b2-064", { fullStem: "در مدار زیر که دارای چهار state می‌باشد، در چه state از مدار ($V_1V_0=00$ یا $01$ یا $10$ یا $11$)، خطا روی ورودی (a) مدار منجر به حالت بعدی (next state) نادرستی می‌شود؟ ($v_1^+=v_1v_0+\\bar av_0$، $v_0^+=\\bar v_1$)" }],
  ["kunkurcomputer-q-1277-1387-b2-068", {
    fullStem: "برای ساخت یک شمارندهٔ باینری up/down با ورودی u ($u=0$ برای بالا شمردن و $u=1$ برای پایین شمردن)، دایره‌های نشان داده شده در مدار زیر چه باید باشند؟",
    options: { 1: "$D_1=\\bar Q_1\\oplus u,\\quad D_0=\\bar Q_0$", 2: "$D_1=Q_1\\oplus u,\\quad D_0=Q_0\\oplus u$", 3: "$D_1=Q_1\\oplus Q_0\\oplus u,\\quad D_0=\\bar Q_0$", 4: "$D_1=Q_1\\oplus Q_0\\oplus u,\\quad D_0=Q_0\\oplus u$" },
  }],
  ["kunkurcomputer-q-1277-1387-b2-069", { fullStem: "مداری ترتیبی با یک ورودی یک‌بیتی x و خروجی y را در نظر بگیرید. اگر این مدار دارای دو فلیپ‌فلاپ $V_0$ و $V_1$ باشد و معادلات ورودی‌های فلیپ‌فلاپ‌ها و خروجی به صورت $D_1=V_0\\bar x$، $D_0=x$ و $y=V_1x$ باشد، این مدار چه کاری را انجام می‌دهد؟" }],
  ["kunkurcomputer-q-1277-1387-b2-070", {
    fullStem: "کدام یک از پیاده‌سازی‌های تابع $f(a,b,c,d)=\\sum m(0,1,2,5,8,9,10,11,13,14,15)$ فاقد Hazard است؟",
    options: { 1: "$f=\\bar cd+ac+\\bar b\\bar d$", 2: "$f=\\bar cd+ac+\\bar b\\bar d+ad+\\bar b\\bar c$", 3: "$f=\\bar cd+ac+\\bar b\\bar d+a\\bar b$", 4: "$f=\\bar cd+ac+\\bar b\\bar d+a\\bar b+ad$" },
  }],
  ["kunkurcomputer-q-1277-1387-b2-071", {
    fullStem: "مدار زیر یک جمع‌کننده با $n+1$ بیت می‌باشد. برای تولید overflow برای جمع‌های مکمل ۲ (2's complement) کدام رابطهٔ بولی درست است؟",
    options: { 1: "$v=a_nb_n\\bar c_n+\\bar a_n\\bar b_nc_n$", 2: "$v=c_n\\oplus s_n$", 3: "$v=a_nb_ns_n+\\bar a_n\\bar b_n\\bar s_n$", 4: "$v=c_n\\oplus c_{n+1}$" },
  }],
  ["kunkurcomputer-q-1277-1387-b2-072", {
    fullStem: "محدودهٔ دقت نمایش اعداد ممیز شناور با ساختار زیر (۱ بیت علامت، ۵ بیت نما و ۱۰ بیت مانتیس) را نشان دهید. فرض کنید که اعداد علامت‌دار نما را با مقدار ۱۶ بایاس می‌کنیم.",
    options: { 1: "$2^{-26}\\le$ دقت $\\le2^{5}$", 2: "$2^{-15}\\le$ دقت $\\le2^{-10}$", 3: "$2^{-5}\\le$ دقت $\\le2^{10}$", 4: "$2^{-1}\\le$ دقت $\\le2^{-10}$" },
  }],
  ["kunkurcomputer-q-1277-1387-b2-073", {
    fullStem: "حافظهٔ اصلی دارای حجم $2^{20}$ بایت است. حافظهٔ cache از نوع نگاشت مستقیم دارای $2^{14}$ بایت می‌باشد. بلوک‌های حافظه ۱۶ بایت است. خواندن اطلاعات از حافظهٔ نهان یک نانوثانیه طول می‌کشد و خواندن هر بلوک از حافظهٔ اصلی به چهل نانوثانیه نیاز دارد. رشتهٔ آدرس‌های زیر توسط پردازنده خوانده می‌شود و ابتدا حافظهٔ نهان تهی است:\n$01000_H,01001_H,01002_H,59000_H,5900F_H,01003_H,56780_H,5678F_H,56790_H,56791_H$\nمتوسط زمان دستیابی به رشتهٔ آدرس‌های فوق چند نانوثانیه است؟",
    options: { 1: "۱", 2: "۱۱", 3: "۲۱", 4: "۴۰" },
  }],
  ["kunkurcomputer-q-1277-1387-b2-077", { stem: [["۷۷ کدامیک", "کدام یک"]], options: { 2: "زمان اجرای کد کاربر، زمان اجرای توابع سیستمی، زمان همگام‌سازی و ارتباطات و زمان عملیات ورودی و خروجی" } }],
  ["kunkurcomputer-q-1277-1387-b2-078", { fullStem: "فرض کنید در سیستمی که از زمان‌بندی round-robin استفاده می‌کند، s زمان مورد نیاز برای سوئیچ کردن، q زمان برش و r میانگین زمان اجرای پردازش‌ها قبل از I/O را نشان می‌دهد. کارآیی cpu توسط کدام یک از گزینه‌های زیر بیان می‌شود؟ البته با فرض این که رابطهٔ $s=q<r$ برقرار باشد. (از زمان مورد نیاز برای سوئیچ کردن بین پردازش‌ها به دلیل IO صرف‌نظر می‌شود.)" }],
  ["kunkurcomputer-q-1277-1387-b2-079", {
    fullStem: "برنامهٔ زیر طبق مراحل زیر اجرا می‌شود. کدام یک از گزینه‌های زیر نمی‌تواند یک خروجی معتبر برای آن باشد؟\n" + code(["const int n = 50;", "int tally;", "void total()", "{", "    int count;", "    for (count = 1; count <= n; count++) tally++;", "    print(tally);", "}", "void main()", "{", "    tally = 0;", "    cobegin", "    {", "        total(); total();", "    }", "}"]),
    options: { 1: "51, 102", 2: "100, 100", 3: "80, 83", 4: "50, 50" },
  }],
  // CE 1387 «دروس تخصصی نرم‌افزار» (booklet 1), algorithm questions: line breaks, q34's subscripts, q36's matrix as a table.
  ["kunkurcomputer-q-1277-1387-b1-032", {
    fullStem: "یک گراف جهت‌دار و وزن‌دار $G(V,E)$ داده شده است. وزن هر یال یک عدد صحیح صفر یا مثبت است. دو عمل زیر را بر روی یک رأس $v\in V$ تعریف می‌کنیم.\nعمل A: اگر وزن تک‌تک یال‌هایی که به $v$ ختم می‌شوند مثبت باشد، از وزن هر یک ۱ واحد کم می‌کنیم و به وزن هر یک از یال‌های خروجی آن ۱ واحد اضافه می‌کنیم.\nعمل B: اگر وزن تک‌تک یال‌های خروجی از $v$ مثبت باشد، از وزن هر یک از آن‌ها ۱ واحد کم می‌کنیم و به وزن هر یک از یال‌های ورودی به آن ۱ واحد اضافه می‌کنیم.\nگراف G را می‌گیریم و یکی از دو عمل فوق را بر روی یک رأس آن در صورت امکان انجام می‌دهیم تا گراف $G_1$ به دست آید. همین کار را بر روی گراف $G_1$ انجام می‌دهیم و بر روی گراف حاصل از هر مرحله هم این کار را چند بار تکرار می‌کنیم تا گراف $G''$ به دست آید. کدام یک از گزینه‌های زیر در مورد گراف‌های G و $G''$ درست است؟",
  }],
  ["kunkurcomputer-q-1277-1387-b1-034", {
    fullStem: "یک تیر چوبی به طول L متر را می‌خواهیم از فاصله‌های $l_1,l_2,\ldots,l_n$ (نسبت به سر سمت چپ آن تیر) ببریم، یعنی $0<l_1<l_2<\dots<l_n<L$. می‌دانیم که هزینهٔ برش یک تیر به طول r از هر نقطه‌ای بر روی آن تیر برابر r است. می‌خواهیم تیر را از این n نقطه به ترتیبی ببریم که کل هزینهٔ صرف‌شده برای این کار کمینه شود.",
  }],
  ["kunkurcomputer-q-1277-1387-b1-036", {
    fullStem: "ماتریس مجاورت یک گراف جهت‌دار با مجموعه رأس‌های $\{A,B,C,D,E,F\}$ به صورت زیر داده شده است. کدام یک از گزینه‌های زیر یک جزء قویاً همبند این گراف است؟",
    table: { headers: ["", "A", "B", "C", "D", "E", "F"], rows: [["A", "0", "1", "1", "1", "0", "0"], ["B", "1", "0", "0", "0", "1", "0"], ["C", "1", "0", "0", "1", "0", "0"], ["D", "0", "0", "0", "0", "0", "0"], ["E", "1", "0", "0", "1", "0", "0"], ["F", "1", "0", "1", "1", "0", "0"]] },
  }],
  // CE 1387 «دروس تخصصی هوش مصنوعی» (booklet 2, label b2h), typed from the booklet: q48's table, q50-q53 and q59
  // stems and options (run together or missing), q53's program, line breaks.
  ["kunkurcomputer-q-1277-1387-b2h-048", {
    fullStem: "فرض کنید که مجموعهٔ متغیرها $\\Sigma=\\{a,b,c\\}$ و عمل «ضرب» بر روی این متغیرها به صورت جدول زیر انجام می‌شود (سطر: عملوند سمت چپ، ستون: عملوند سمت راست). اگر یک رشته از متغیرها داده شده باشد، می‌توان آن را به صورت‌های مختلف پرانتزگذاری کرد و حاصل آن را بر اساس جدول به دست آورد. مثلاً abcc را می‌توان به صورت $((a(bc))c)$ دید که حاصل آن a است و یا $(a(b(cc)))$ که حاصل آن b است. کدام یک از گزینه‌های زیر درست است؟",
    table: { headers: ["", "a", "b", "c"], rows: [["a", "b", "b", "a"], ["b", "c", "b", "a"], ["c", "a", "c", "c"]] },
  }],
  ["kunkurcomputer-q-1277-1387-b2h-049", { fullStem: "آرایهٔ مرتب A با n عدد صحیح مثبت و منفی ولی مجزا از هم داده شده است. می‌خواهیم در صورت وجود، اندیس i را به دست آوریم که $A[i]=i$ باشد و در صورت نبود جواب، آن را اعلام کنیم." }],
  ["kunkurcomputer-q-1277-1387-b2h-050", {
    fullStem: "فرض کنید گراف $G=(V,E)$ وزن‌دار و جهت‌دار است به طوری که وزن یال‌ها $w:E\\to\\mathbb R$ است. همان گراف را با وزن‌های جدید که با تابع $w'$ نشان داده شده است عوض می‌کنیم و آن را $G''$ می‌نامیم، به طوری که $w'(u,v)=w(u,v)-1$.",
    options: {
      1: "وزن یک دور در G با وزن همان دور در $G''$ برابر است.",
      2: "وزن یک درخت فراگیر کمینه در G با وزن همان درخت در $G''$ برابر است.",
      3: "گراف $G''$ دور با وزن منفی دارد اگر و فقط اگر گراف G دوری داشته باشد که تعداد یال آن از وزن آن کم‌تر باشد.",
      4: "گراف G دور با وزن منفی دارد اگر و فقط اگر گراف $G''$ دوری داشته باشد که تعداد یال آن از وزن آن کم‌تر باشد.",
    },
  }],
  ["kunkurcomputer-q-1277-1387-b2h-051", {
    fullStem: "دو آرایهٔ مرتب هر یک به طول n از اعداد مجزا از هم داده شده است. می‌خواهیم با کم‌ترین تعداد خواندن درایه‌های این دو آرایه، میانهٔ $2n$ عدد موجود در این دو آرایه را به دست آوریم. کدام یک از رابطه‌های بازگشتی نحوهٔ رفتار این الگوریتم را نشان می‌دهد؟ فرض کنید $T(2n)$ بیش‌ترین تعداد دسترسی به درایه‌های این دو آرایه برای حل بهینهٔ این مسئله است.",
    options: { 1: "$T(2n)=T(n)+2$", 2: "$T(2n)=2T(n)+2$", 3: "$T(2n)=2T(n/2)+2$", 4: "$T(2n)=T(3n/2)+2$" },
  }],
  ["kunkurcomputer-q-1277-1387-b2h-052", {
    fullStem: "چند تا از گزاره‌های زیر در مورد یک گراف $G=(V,E)$ صحیح است؟\n- BFS (Breadth-First-Search) از پشته استفاده می‌کند.\n- درخت فراگیر کمینه (MST) را می‌توان در $O(|E|\\lg|V|)$ ساخت.\n- یک درخت فراگیر کمینه ممکن است شامل یال با بیشترین وزن باشد.",
    options: { 1: "صفر", 2: "۱", 3: "۲", 4: "۳" },
  }],
  ["kunkurcomputer-q-1277-1387-b2h-053", {
    fullStem: "الگوریتم زیر مسئلهٔ n وزیر را حل می‌کند که در آن همهٔ جواب‌ها برای نحوهٔ قرار گرفتن n وزیر در صفحهٔ شطرنج $n\\times n$ که هیچ کدام دیگری را تهدید نکنند را می‌نویسد. برای حل این مسئله N-Queens(A, 1, n) با مقدار اولیهٔ $A[1..n]=[1,2,3,\\ldots,n]$ فراخوانده می‌شود. خروجی هر حالت، آرایهٔ A است که $A[i]$ نشان می‌دهد وزیر i (که در ستون iام قرار دارد) در چه سطری از آن ستون قرار می‌گیرد. سطر ۴ بررسی می‌کند که آیا وزیر i وزیر j را تهدید می‌کند یا خیر.\n" + code(["N-Queens(A, i, n)", " 1 if (i > n)", " 2   for i = 1 to n do", " 3     for j = i+1 to n do", " 4       if (|A[i]-A[j]| = |i-j|)", " 5         then exit", " 6       endif", " 7     endfor", " 8   endfor", " 9   Print A[1..n]", "10 else", "11   for j = i to n", "12     Swap(A[i], A[j])", "13     N-Queens(A, i+1, n)", "14     ??????", "15   endfor", "16 endif"]) + "\nدستورالعملی که باید در سطر ۱۴ قرار بگیرد تا الگوریتم کار کند کدام است؟",
    options: { 1: "Swap(A[i], A[j])", 2: "if j<n then Swap(A[j], A[j+1])", 3: "if i<n then Swap(A[i], A[i+1])", 4: "هیچ دستورالعملی لازم نیست." },
  }],
  ["kunkurcomputer-q-1277-1387-b2h-054", { stem: [["بهتر\n\nاست", "بهتر است"]] }],
  ["kunkurcomputer-q-1277-1387-b2h-056", { fullStem: "ضریب انشعاب یک درخت جستجو ۳ می‌باشد. حل مسئله در آخرین رأسی که در عمق ۲ جستجو می‌شود وجود دارد. چه تعداد رأس باید بسط داده شوند تا این رأس بازدید شود، در صورتی که از جستجوی عرض نخست (breadth first) استفاده شود؟ (فرض بر این است که حل مسئله بودن یک گره در زمان باز کردن فرزندان آن گره بررسی می‌گردد.)" }],
  ["kunkurcomputer-q-1277-1387-b2h-059", {
    fullStem: "کدام یک از پایگاه‌های دانش زیر مناسب برای استفاده از قانون انتزاع تعمیم‌یافته نیست؟",
    options: {
      1: "$P_1(x)\\wedge P_2(x)\\Rightarrow P_3(x)$، $P_1(A)$، $P_2(B)$، $P_3(C)$",
      2: "$P_1(x)\\wedge\\neg P_2(x)\\Rightarrow P_3(x)$، $\\neg P_2(B)$، $P_1(x)$",
      3: "$P_1(x)\\wedge P_2(B)\\Rightarrow P_3(x)$، $P_1(y)$، $P_2(x)$",
      4: "$P_1(x)\\wedge P_2(y)\\Rightarrow P_3(x)$، $P_1(A)$، $P_2(x)$",
    },
  }],
  ["kunkurcomputer-q-1277-1387-b2h-060", { stem: [["سودمندی\n\nبیشتری", "سودمندی بیشتری"]] }],
  // CE 1388 «دروس تخصصی نرم‌افزار» (booklet 1), algorithm questions typed from the booklet: the bank's q32 record
  // held q33's text, q34-q36 had their options run into the stem.
  ["kunkurcomputer-q-1277-1388-b1-032", {
    fullStem: "یک مجموعهٔ A از n عدد مجزا از هم داده شده است. می‌خواهیم بدانیم آیا برای همهٔ $x,y,z\in A$ رابطه‌های زیر برقرار است؟\n$x+y>z,\quad x+z>y,\quad y+z>x$\nبهترین راه‌حل این مسئله از چه مرتبه‌ای است؟",
    options: { 1: "$O(n)$", 2: "$O(n^2)$", 3: "$O(n\log n)$", 4: "$O(n^2\log n)$" },
  }],
  ["kunkurcomputer-q-1277-1388-b1-033", {
    fullStem: "فرض کنید T یک درخت دودویی کامل با n گره و به ارتفاع $\lg n$ است. می‌خواهیم یک مسیر از یک رأس u به یک رأس دیگر به نام v پیدا کنیم. گره‌های u و v داده شده‌اند و می‌دانیم که هر گره از این درخت به گره‌های فرزند و گرهٔ پدر دسترسی دارد.",
    options: { 1: "این کار را می‌توان در $O(\lg^2n)$ انجام داد.", 2: "این کار را نمی‌توان در کمتر از $O(n)$ انجام داد.", 3: "سریع‌ترین روش استفاده از الگوریتم دایکسترا است.", 4: "این کار متناسب با ارتفاع درخت و با $O(\lg n)$ امکان‌پذیر است." },
  }],
  ["kunkurcomputer-q-1277-1388-b1-034", {
    fullStem: "احتمال این که Randomized-Quicksort به زمان $\Omega(n^2)$ نیاز داشته باشد تا n عنصر مجزا از هم را مرتب کند چقدر است؟ (در Randomized-Quicksort، محور به صورت تصادفی و با احتمال یکسان یکی از عناصر انتخاب می‌شود و بقیهٔ الگوریتم مانند Quicksort عادی است.) بهترین جواب را انتخاب کنید.",
    options: { 1: "حداقل $\prod_{i=1}^{n-1}\frac{i}{n-i}$", 2: "حداقل $\frac{1}{n^n}$", 3: "حداقل $\frac{1}{n!}$", 4: "حداقل $\frac{1}{n^2}$" },
  }],
  ["kunkurcomputer-q-1277-1388-b1-035", {
    fullStem: "مسئلهٔ پیدا کردن همهٔ طولانی‌ترین مسیرها از یک رأس داده شده در یک گراف DAG (جهت‌دار و بدون دور) را در چه زمانی می‌توان حل کرد؟",
    options: { 1: "$O(|V||E|)$", 2: "$O(|V|+|E|)$", 3: "$O(|V|\log|E|)$", 4: "راه‌حل چندجمله‌ای ندارد." },
  }],
  ["kunkurcomputer-q-1277-1388-b1-036", {
    fullStem: "اگر $d[u]$ نخستین زمان ملاقات گرهٔ u در جستجوی عمق اول و $f[v]$ آخرین زمان ملاقات گرهٔ v باشد و یال $(u,v)$ یک Cross edge باشد، کدام رابطه درست است؟",
    options: { 1: "$d[v]<d[u]<f[u]<f[v]$", 2: "$d[v]<f[v]<d[u]<f[u]$", 3: "$d[u]<f[u]<d[v]<f[v]$", 4: "$d[v]<d[u]<f[v]<f[u]$" },
  }],
  // CE 1388 «دروس تخصصی هوش مصنوعی» (booklet 2, label b2h), typed from the booklet: options of q48-q53 (run into the
  // stem), q51/q53 statements, q57 keeps the booklet's «∨V¬P(y)» as printed.
  ["kunkurcomputer-q-1277-1388-b2h-048", {
    fullStem: "آرایهٔ $A[1..3n]$ از اعداد داده شده است. می‌خواهیم با مقایسهٔ اعداد آرایه، دو عدد x و y ($x<y$) را به دست آوریم به طوری که n عنصر A مقداری کم‌تر از x، n عنصر A مقداری بین x و y و n عنصر بقیه مقداری بیشتر از y داشته باشند. یک الگوریتم کارا برای حل این مسئله به میزان $M(n)$ حافظهٔ اضافی (علاوه بر حافظهٔ A) مصرف می‌کند و به زمان $T(n)$ نیاز دارد. کدام یک بهترین جواب برای این مسئله است؟",
    options: { 1: "$M(n)=O(n)$ و $T(n)=O(n)$", 2: "$M(n)=O(1)$ و $T(n)=O(n)$", 3: "$M(n)=O(1)$ و $T(n)=O(n^2)$", 4: "$M(n)=O(n)$ و $T(n)=O(n\lg n)$" },
  }],
  ["kunkurcomputer-q-1277-1388-b2h-049", {
    fullStem: "فرض کنید که n عنصر با کلیدهای مجزا از هم را با استفاده از یک تابع درهم‌سازی ساده و یکنواخت در یک آرایه به اندازهٔ m درج می‌کنیم. با این تابع، احتمال آن که دو عنصر دلخواه و متفاوت به یک درایه نگاشت شوند برابر است. میانگین تعداد برخوردهای دو عنصر چقدر است؟",
    options: { 1: "$\Theta(n/m)$", 2: "$\Theta(m/n)$", 3: "$\Theta(n^2/m)$", 4: "$\Theta(n^2/m^2)$" },
  }],
  ["kunkurcomputer-q-1277-1388-b2h-050", {
    fullStem: "برای ۴ الگوریتم زیر، برای گرافی با n رأس و $O(n)$ یال، ۶ زمان اجرا به ترتیب از A تا F داده شده است:\n۱- دایکسترا، ۲- پریم، ۳- بلمن‌فورد، ۴- همهٔ کوتاه‌ترین مسیرها از یک رأس در یک DAG (گراف جهت‌دار و بدون دور)\nA) $O(\log n)$، B) $O(n)$، C) $O(n\log n)$، D) $O(n^2)$، E) $O(n^2\log n)$، F) $O(n^3)$\nبهترین گزینه برای زمان اجرای هر الگوریتم کدام یک می‌باشد؟",
    options: { 1: "1:D، 2:C، 3:F، 4:C", 2: "1:C، 2:D، 3:F، 4:F", 3: "1:D، 2:D، 3:D، 4:B", 4: "1:C، 2:C، 3:D، 4:B" },
  }],
  ["kunkurcomputer-q-1277-1388-b2h-051", {
    fullStem: "چند تا از عبارت‌های زیر صحیح هستند؟\n- BFS از پشته استفاده می‌کند.\n- درخت پوشای بیشینه را می‌توان در $O(E\log V)$ ساخت.\n- یک درخت پوشای کمینه ممکن است شامل یال با بیشترین وزن باشد.\n- درخت عمق اول و سطح اول یک گراف مانند هم‌اند.",
    options: { 1: "صفر", 2: "۱", 3: "۲", 4: "۳" },
  }],
  ["kunkurcomputer-q-1277-1388-b2h-052", {
    fullStem: "گراف بدون جهت G با n رأس و e یال را «تک‌دوره» می‌گوییم اگر همبند باشد و فقط یک دور داشته باشد. با چه سرعتی می‌توان درخت فراگیر کمینهٔ یک گراف تک‌دوره با وزن‌های مثبت را به دست آورد؟",
    options: { 1: "$O(n^2)$", 2: "$O(e+n)$", 3: "$O(e+n\lg n)$", 4: "$O(e\times n)$" },
  }],
  ["kunkurcomputer-q-1277-1388-b2h-053", {
    fullStem: "در صورتی که $d[v]$ نخستین زمان ملاقات گرهٔ v در جستجوی سطح اول باشد، کدام عبارت در مورد جستجوی سطح اول یک گراف جهت‌دار نادرست است؟",
    options: { 1: "برای هر Back edge مانند $(u,v)$ داریم $0\le d[v]\le d[u]$.", 2: "برای هر Cross edge مانند $(u,v)$ داریم $d[v]\le d[u]+1$.", 3: "تعداد Tree edgeهای حاصل کمتر از بقیهٔ یال‌ها هستند.", 4: "هیچ forward edgeای وجود ندارد." },
  }],
  // CE 1388 «دروس تخصصی مشترک» (booklet 2): the bank holds no key for this section (except q60) and its OCR was never
  // checked, so every stem and option set below is typed from the booklet pages.
  ["kunkurcomputer-q-1277-1388-b2-051", { fullStem: "جواب رابطهٔ بازگشتی $T(n)=4T\\left(\\frac{\\sqrt n}{3}\\right)+\\log^2n$ کدام است؟", options: { 1: "$\\Theta(\\sqrt n)$", 2: "$\\Theta(\\log^2n)$", 3: "$\\Theta(\\log^3n)$", 4: "$\\Theta(\\log^2n\\,\\log\\log n)$" } }],
  ["kunkurcomputer-q-1277-1388-b2-052", {
    fullStem: "هیپ زیر داده شده است:\n$A[1..18]=20\\ 15\\ 18\\ 7\\ 9\\ 14\\ 16\\ 3\\ 6\\ 8\\ 4\\ 13\\ 10\\ 12\\ 11\\ 1\\ 2\\ 5$\nعمل Change(i, k) کلید $A[i]$ را به k تغییر می‌دهد و با انجام تعداد جابه‌جایی کاری می‌کند که آرایه مجدداً به صورت هیپ درآید. ما این ۲ عمل را به ترتیب انجام می‌دهیم: Change(11, 16) و Change(2, 4). مجموع تعداد جابه‌جایی‌ها (swap) چند تاست؟",
    options: { 1: "۳", 2: "۴", 3: "۵", 4: "۶" },
  }],
  ["kunkurcomputer-q-1277-1388-b2-053", { fullStem: "کدام یک از اعمال زیر را نمی‌توان در یک max-heap با n عنصر در مرتبهٔ $O(\\lg n)$ انجام داد؟", options: { 1: "یافتن یک عنصر با کلید مشخص", 2: "حذف یک عنصر داده‌شده", 3: "کاهش مقدار کلید یک عنصر داده‌شده", 4: "افزایش مقدار کلید یک عنصر داده‌شده" } }],
  ["kunkurcomputer-q-1277-1388-b2-054", {
    fullStem: "می‌خواهیم k فایل مرتب $f_1$ تا $f_k$ را در هم ادغام کنیم و یک فایل مرتب بسازیم. فایل $f_i$ به اندازهٔ $n_i$ رکورد دارد و فایل خروجی هم به اندازهٔ $n=\\sum_{i=1}^kn_i$ رکورد خواهد داشت. با هر بار خواندن از یک فایل و نوشتن در انتهای یک فایل می‌توانیم بلوکی به اندازهٔ r رکورد از یک فایل بخوانیم یا در فایل خروجی بنویسیم. فایل‌ها همه ترتیبی هستند، یعنی هرجا که باشیم فقط بلوک بعدی را می‌توانیم بخوانیم یا در انتهای فایل خروجی بنویسیم. تعداد کل خواندن بلوک‌ها و تعداد کل نوشتن بلوک‌ها چند تاست، در صورتی که حافظهٔ اصلی برای $k+1$ بلوک ظرفیت داشته باشد؟",
    options: { 1: "خواندن و نوشتن هر دو برابر $\\lceil\\frac nr\\rceil$", 2: "خواندن $\\sum_{i=1}^k\\lceil\\frac{n_i}{r}\\rceil$ و نوشتن $\\lceil\\frac nr\\rceil$", 3: "خواندن و نوشتن هر دو برابر $\\sum_{i=1}^k\\lceil\\frac{n_i}{r}\\rceil$", 4: "خواندن و نوشتن هر دو برابر $\\sum_{i=1}^k\\left(1+\\lceil\\frac{n_i}{r}\\rceil\\right)$" },
  }],
  ["kunkurcomputer-q-1277-1388-b2-055", { fullStem: "اگر $b_n$ تعداد درخت‌های دودویی باشد که با n گره ساخته می‌شوند، کدام یک نادرست است؟", options: { 1: "$b_n\\in\\Omega(2^n)$", 2: "$b_n=\\frac{1}{n+1}\\binom{2n}{n}$", 3: "$\\binom{2}{n}\\prod_{i=1}^{n}b_n$", 4: "$b_n=\\sum_{k=1}^{n}b_{k-1}b_{n-k}$" } }],
  ["kunkurcomputer-q-1277-1388-b2-057", { fullStem: "A یک آرایهٔ n عضوی با اعضای غیرتکراری و B یک آرایهٔ m عضوی با اعضای غیرتکراری هستند و $m<n$ است. می‌خواهیم آرایهٔ c را طوری بیابیم که اعضای A و B در آن وارد شده باشد و عضو تکراری هم نداشته باشیم. بهترین الگوریتم برای این کار چه زمانی نیاز دارد؟", options: { 1: "زمان $m\\log m+n\\log n+m+n$", 2: "زمان $(m+n)\\log(m+n)$", 3: "زمان $(m+n)\\log n$", 4: "زمان $(m+n)\\log m$" } }],
  ["kunkurcomputer-q-1277-1388-b2-060", {
    fullStem: "گرامر G را در نظر می‌گیریم و زبان آن را L می‌نامیم. رشته‌های $w_1$ و $w_2$ با تعریف زیر را نیز در نظر می‌گیریم. کدام گزاره صحیح است؟\n$G:\\ S\\to aSD\\mid bB,\\quad D\\to dS\\mid a,\\quad B\\to bB\\mid\\varepsilon$\n$w_1=a^{10}ba^7bdb^{10}d$\n$w_2=a^{10}b^9a^{10}d$",
    options: { 1: "$w_1,w_2\\in L$", 2: "$w_1,w_2\\notin L$", 3: "$w_1\\in L,\\ w_2\\notin L$", 4: "$w_1\\notin L,\\ w_2\\in L$" },
  }],
  ["kunkurcomputer-q-1277-1388-b2-061", {
    fullStem: "اگر $M=(Q,Q_0,\\Sigma,F,\\delta)$ یک اتومات متناهی باشد، تعریف می‌کنیم $\\overline M=(Q,Q_0,\\Sigma,Q-F,\\delta)$. همچنین $d(M)$ اتومات قطعی معادل M خواهد بود. اگر $M_1$ و $M_2$ دو اتومات متناهی باشند، $M_1+M_2$ اتومات متناهی‌ای است که زبان آن اجتماع زبان‌های $M_1$ و $M_2$ است. فرض کنید $G_1$ و $G_2$ دو گرامر منظم باشند که زبان آن‌ها به ترتیب معادل زبان‌های $M_1$ و $M_2$ هستند. کدام عبارت زیر صحیح است؟",
    options: { 1: "$L(G_1)-L(G_2)=L(\\overline{\\overline{M_1}+M_2})$", 2: "$L(G_1)-L(G_2)=L(\\overline{d(\\overline{d(M_1)}+M_2)})$", 3: "$L(G_1)-L(G_2)=L(\\overline{d(M_1)}+d(M_2))$", 4: "$L(G_1)-L(G_2)=L(\\overline{d(M_1)+d(M_2)})$" },
  }],
  ["kunkurcomputer-q-1277-1388-b2-062", { fullStem: "زبان L مجموعهٔ تمامی زوج‌های مرتب $\\langle M,w\\rangle$ است که در آن M یک ماشین تورینگ و w یک رشته است به طوری که ماشین M بر ورودی w متوقف نمی‌شود. کدام یک از جملات زیر صحیح است؟\nالف) L بازگشتی است.\nب) L به طور بازگشتی شمارش‌پذیر است.\nج) L بازگشتی نیست.\nد) L به طور بازگشتی شمارش‌پذیر نیست.", options: { 1: "ب", 2: "الف و ب", 3: "ب و ج", 4: "ج و د" } }],
  ["kunkurcomputer-q-1277-1388-b2-063", {
    fullStem: "ماشین تورینگ M با دستورات حرکت زیر مفروض است که در آن $q_0$ حالت شروع، $q_f$ حالت پایانی و B علامت خانه‌های خالی دو طرف نوار است. منظور از $\\delta(q,a)=(P,X,R)$ این است که اگر M در حالت q و سر آن مقابل حرف a روی نوار باشد، آنگاه به حالت P رفته، a را با X عوض کرده و سر را به اندازهٔ یک خانه به راست می‌برد (اگر به جای R، L باشد آنگاه به چپ می‌رود). اگر در شروع کار M (یعنی حالت $q_0$ و سر در ابتدای ورودی روی نوار) محتوای نوار برابر رشتهٔ aaabbb باشد، پس از دقیقاً ۱۱ حرکت δ محتوای نوار کدام است؟\n$\\delta(q_0,a)=(q_1,X,R)$، $\\delta(q_1,a)=(q_1,a,R)$، $\\delta(q_1,b)=(q_2,Y,L)$، $\\delta(q_2,a)=(q_2,a,L)$، $\\delta(q_2,X)=(q_1,X,R)$، $\\delta(q_0,B)=(q_f,B,R)$، $\\delta(q_1,Y)=(q_1,Y,R)$، $\\delta(q_2,Y)=(q_2,Y,L)$، $\\delta(q_1,B)=(q_f,B,R)$",
    options: { 1: "XaaYYb", 2: "XXaYYb", 3: "XXaYbb", 4: "XXXYYY" },
  }],
  ["kunkurcomputer-q-1277-1388-b2-064", { fullStem: "در تابع $f(a,b,c,d)=\\sum m(3,7,8,9,12)+d(2,6,11,14)$ به ترتیب چند Prime Implicant و Essential Prime Implicant وجود دارد؟", options: { 1: "۵ و ۱", 2: "۵ و ۲", 3: "۷ و ۱", 4: "۷ و ۲" } }],
  ["kunkurcomputer-q-1277-1388-b2-065", {
    fullStem: "مدار زیر دو LUT را نشان می‌دهد. ورودی A پرارزش‌ترین ورودی است و در هر LUT مقدارهای حافظهٔ آن نوشته شده است (به ترتیب ۰ تا ۷). LUT1 ورودی‌های $A=i$، $B=j$ و $C=k$ را می‌گیرد و خروجی‌اش ورودی A در LUT2 است؛ ورودی‌های B و C در LUT2 به ترتیب l و m هستند. خروجی w چه تابعی است؟",
    table: { headers: ["آدرس", "0", "1", "2", "3", "4", "5", "6", "7"], rows: [["LUT1", "0", "1", "0", "1", "0", "0", "1", "1"], ["LUT2", "0", "1", "0", "0", "1", "1", "1", "1"]] },
    dropFigures: true,
    options: { 1: "$w=ij\\bar l+\\bar km$", 2: "$w=ij+\\bar ik+l$", 3: "$w=i\\bar j+i\\bar k+l\\bar m$", 4: "$w=ij+\\bar ik+\\bar lm$" },
  }],
  ["kunkurcomputer-q-1277-1388-b2-070", {
    fullStem: "جدول حالت زیر پس از کاهش تعداد حالات دارای چند حالت خواهد بود؟",
    table: { headers: ["PS", "x=0 (NS/Output)", "x=1 (NS/Output)"], rows: [["a", "c/0", "g/0"], ["b", "f/0", "b/0"], ["c", "b/1", "f/1"], ["d", "c/0", "g/1"], ["e", "d/0", "g/1"], ["f", "g/1", "c/1"], ["g", "f/0", "a/0"]] },
    options: { 1: "۳", 2: "۴", 3: "۵", 4: "۶" },
  }],
  ["kunkurcomputer-q-1277-1388-b2-071", {
    fullStem: "چهار قطعه برنامهٔ زیر را در نظر بگیرید. کدام برنامه در صورت اجرا روی یک پردازنده با قابلیت اجرای موازی دستورات مستقل کارآیی بیشتری دارد؟ (فرض کنید $\\text{OP}\\ R_1,R_2\\equiv R_1\\leftarrow(R_1)\\ \\text{OP}\\ (R_2)$؛ برای مثال $\\text{Add}\\ R_1,R_2\\equiv R_1\\leftarrow(R_1)+(R_2)$.)",
    table: { headers: ["A", "B", "C", "D"], rows: [["load R1,(R2+100)", "load R1,(R2+100)", "load R1,(R2+100)", "load R1,(R2+100)"], ["Add R4,R1", "Add R4,R1", "Add R4,R1", "Add R4,R1"], ["Sub R5,R1", "Sub R4,R5", "Sub R4,R6", "Sub R2,R3"], ["Add R6,R1", "Add R6,R1", "Add R4,R2", "Add R2,R5"]] },
    options: { 1: "A", 2: "B", 3: "C", 4: "D" },
  }],
  ["kunkurcomputer-q-1277-1388-b2-073", { fullStem: "در یک سیستم حافظهٔ مجازی، فضای آدرس‌دهی توسط ۲۴ بیت و فضای حافظهٔ در دسترس توسط ۱۹ بیت مشخص می‌شوند. در این سیستم هر صفحه شامل 8 kw است. تعداد صفحه در حافظهٔ مجازی و تعداد بلوک در حافظهٔ اصلی به ترتیب کدام است؟", options: { 1: "128 , 2048", 2: "64 , 2048", 3: "128 , 4096", 4: "64 , 4096" } }],
  ["kunkurcomputer-q-1277-1388-b2-077", {
    fullStem: "در صورتی که دو پروسس A و B به صورت هم‌روند اجرا شوند، خروجی حاصله توسط کدام مورد قابل بیان است؟\n" + code(["int x = 0;   // initialization", "int y = 0;", "", "process A                      process B", "while (x == 0) {do nothing};   printf(\"b\");", "printf(\"a\");                   x = 1;", "y = 1;                         while (y == 0) {do nothing};", "y = 0;                         printf(\"c\");", "printf(\"d\");", "y = 1;"]),
    options: { 1: "adbc", 2: "badc", 3: "bcad", 4: "badc و bcad هر دو امکان‌پذیر است." },
  }],
  ["kunkurcomputer-q-1277-1388-b2-078", {
    fullStem: "با فرض این که اندازهٔ هر صفحه در سیستمی با مدیریت حافظهٔ مجازی به روش demand paging، ۲۵۶ بایت باشد و حافظهٔ سیستم دارای ۳ قاب صفحه (در ابتدا خالی) باشد و یکی از قاب‌های صفحه برای کد و دو قاب دیگر برای داده‌ها (آرایه) استفاده شوند، در این صورت با الگوریتم جایگزینی FIFO، پس از درخواست اجرا، قطعه برنامهٔ زیر دچار چند خطای صفحه خواهد شد؟ (با فرض این که هر کلمه (word) چهار بایت باشد.) (توضیح: متغیرهایی از نوع reg int در حافظه ذخیره نمی‌گردند و بنابراین فضایی از صفحات فوق را پر نمی‌کنند.)\n" + code(["A: Array [1..64][1..64] of word;", "for reg int i = 1 to 64 do", "  for reg int j = 1 to 64 do", "    A[i][j] = 0;"]),
    options: { 1: "۱۶", 2: "۶۴", 3: "۶۵", 4: "۴۰۹۶" },
  }],
  ["kunkurcomputer-q-1277-1388-b2-079", {
    fullStem: "کدام عبارت نادرست است؟",
    options: {
      1: "در سیستم‌های عامل، یک فرآیند (Process) قادر است که روی دو رویداد منتظر بماند ولی پیاده‌سازی آن امکان‌پذیر نیست.",
      2: "عمل سوئیچینگ مابین دو نخ (thread) متعلق به دو فرآیند جداگانه از نوع تعویض متن فرآیندی (Process context switch) است.",
      3: "با افزایش سطح چندبرنامه‌نویسی (multiprogramming) مبتنی بر اشتراک زمانی (time sharing)، کارایی CPU به صورت غیرخطی افزایش و سپس به صورت غیرخطی کاهش می‌یابد.",
      4: "در سیستم عامل اگر نخ (Thread) مربوط به یک فرآیند در حال اجرا باشد و آن فرآیند به حالت خروج (exit) برود، امکان این که آن نخ به اجرا ادامه دهد وجود ندارد.",
    },
  }],
  // CE 1388 shared section q74 and q80 (no official key), typed from the booklet.
  ["kunkurcomputer-q-1277-1388-b2-074", {
    fullStem: "در یک کامپیوتر اعداد ممیز شناور به صورت ۳۲ بیتی ذخیره می‌شوند. مقدار عددی رشتهٔ ۳۲ بیتی $b_{31}b_{30}\ldots b_1b_0$ برابر است با:\n$2^{E-64}\times(2\times b_{31}-1)\times\sum_{i=0}^{23}\left(\bar b_i\times2^{i-12}\right)$ که در آن $E=\sum_{i=24}^{30}\left(2^{i-24}\times b_i\right)$.\nمقدار عددی کوچک‌ترین عدد مثبت و کوچک‌ترین عدد منفی قابل نمایش چقدر است؟",
    options: { 1: "$-2^{51}$ و $2^{-64}$", 2: "$-2^{75}$ و $2^{-76}$", 3: "$2^{51}-2^{75}$ و $2^{-76}$", 4: "$-2^{63}$ و $2^{-64}$" },
  }],
  ["kunkurcomputer-q-1277-1388-b2-080", {
    fullStem: "فرض کنید دو فرآیند $P_1$ و $P_2$ در لحظهٔ ۰ آمادهٔ زمان‌بندی در یک سیستم توسط الگوریتم زمان‌بندی چرخشی (Round-Robin) با برش زمانی $q=2$ باشند. با فرض این که هر کدام از فرآیندها دارای نخ‌هایی به شرح زیر باشد:\nفرآیند $P_1$: نخ $T_{11}$ با زمان اجرای ۱٫۵ و نخ $T_{12}$ با زمان اجرای ۱٫۵\nفرآیند $P_2$: نخ $T_{21}$ با زمان اجرای ۲٫۵ و نخ $T_{22}$ با زمان اجرای ۲\nاگر الگوریتم زمان‌بندی نخ‌ها درون هر فرآیند (به صورت thread-level) Preemptive LCFS (Last-Come First-Served) باشد و نخ اول هر فرآیند در لحظهٔ آغاز اجرای آن و نخ دوم آن فرآیند پس از یک واحد زمانی از لحظهٔ آغاز به کار آن فرآیند به سیستم وارد شوند، متوسط زمان کامل (turnaround time) نخ‌های فرآیندهای $P_1$ و $P_2$ به ترتیب (از راست به چپ) عبارت‌اند از:",
    options: { 1: "4.75 , 6.75", 2: "4 , 3.5", 3: "3.5 , 4", 4: "4.25 , 4.25" },
  }],
  // The last eight CE 1385-1388 questions: drawn options or dense drawings, cut from the booklet (ce_ours) and typed.
  ["kunkurcomputer-q-1277-1385-b1-042", {
    dropFigures: true,
    verified: true,
    fullStem: "الگوریتم زیر را در نظر بگیرید. فرض کنید الگوریتم $g$ با تعریف $g(x,y)$ در محل $x$ از محور، $y$ علامت ستاره را روی هم می‌نویسد؛ مثلاً $g(3,2)$ در محل ۳ دو ستاره می‌گذارد. خروجی الگوریتم $f(0,8,3)$ کدام یک از موارد زیر است؟\n" + code([
      "f(int a, int b, int c)",
      "{",
      "  int m = (a + b) / 2;",
      "  if (c > 0)",
      "  {",
      "    g(m, c);",
      "    f(a, m, c - 1);",
      "    f(m, b, c - 1);",
      "  }",
      "}",
    ]),
    optionImages: {
      1: "outputs/source_fidelity/assets/ce_ours/ce1385_q042_opt1.png",
      2: "outputs/source_fidelity/assets/ce_ours/ce1385_q042_opt2.png",
      3: "outputs/source_fidelity/assets/ce_ours/ce1385_q042_opt3.png",
      4: "outputs/source_fidelity/assets/ce_ours/ce1385_q042_opt4.png",
    },
  }],
  ["kunkurcomputer-q-1277-1385-b2h-066", {
    dropFigures: true,
    verified: true,
    fullStem: "مدار زیر را در نظر بگیرید. هر المان این مدار می‌تواند در دو حالت مستقیم ($a$ به $a'$ و $b$ به $b'$) یا زیگزاگ ($a$ به $b'$ و $b$ به $a'$) قرار گیرد. اگر ورودی‌ها ۱ تا ۴ باشند، با تعیین حالت‌های همهٔ المان‌ها کدام یک از گزینه‌های زیر را می‌توان تولید کرد؟\n![](ce1385h_q066_network.png)",
    figures: ["outputs/source_fidelity/assets/ce_ours/ce1385h_q066_network.png"],
    options: { 1: "$3-1-4-2$", 2: "فقط $4-2-1-3$", 3: "$2-3-1-4$", 4: "همهٔ موارد فوق" },
  }],
  ["kunkurcomputer-q-1277-1386-b2-066", {
    dropFigures: true,
    verified: true,
    fullStem: "در شکل زیر به جای مدار «?» کدام گزینه را قرار دهیم تا بتوان به کمک یک مقایسه‌کنندهٔ اعداد هشت‌بیتی بدون علامت، دو عدد علامت‌دار (مکمل ۲) هشت‌بیتی را مقایسه کرد؟\n![](ce1386_q066_fig.png)",
    figures: ["outputs/source_fidelity/assets/ce_ours/ce1386_q066_fig.png"],
    optionImages: {
      1: "outputs/source_fidelity/assets/ce_ours/ce1386_q066_opt1.png",
      2: "outputs/source_fidelity/assets/ce_ours/ce1386_q066_opt2.png",
      3: "outputs/source_fidelity/assets/ce_ours/ce1386_q066_opt3.png",
      4: "outputs/source_fidelity/assets/ce_ours/ce1386_q066_opt4.png",
    },
  }],
  ["kunkurcomputer-q-1277-1386-b2-067", {
    dropFigures: true,
    verified: true,
    fullStem: "در ماشین زیر که تغییر حالت‌ها در لبهٔ بالارونده CLK صورت می‌گیرد، به فرض آن که ماشین در حالت اولیهٔ A باشد، خروجی W بر حسب ورودی x مطابق کدام گزینه است؟\n![](ce1386_q067_fig.png)\nشکل موج‌های گزینه‌ها:\n![](ce1386_q067_options.png)",
    figures: ["outputs/source_fidelity/assets/ce_ours/ce1386_q067_fig.png", "outputs/source_fidelity/assets/ce_ours/ce1386_q067_options.png"],
    options: { 1: "شکل موج (۱)", 2: "شکل موج (۲)", 3: "شکل موج (۳)", 4: "شکل موج (۴)" },
  }],
  ["kunkurcomputer-q-1277-1386-b2-070", {
    dropFigures: true,
    verified: true,
    fullStem: "با فرض اینکه رجیسترهای $R_1$، $R_2$ و $R_3$ ۱۶ بیتی هستند، سخت‌افزار زیر کدام میکروآپ را پیاده‌سازی می‌کند؟\n![](ce1386_q070_fig.png)",
    figures: ["outputs/source_fidelity/assets/ce_ours/ce1386_q070_fig.png"],
    options: {
      1: String.raw`$T_4:\ \text{if}\ (R_1=R_2\neq1)\ \text{then}\ R_1\leftarrow R_3\ \text{else if}\ (R_1=0)\wedge(R_2\neq1)\ \text{then}\ R_1\leftarrow R_2\ \text{else if}\ (R_1\neq1)\wedge(R_2=0)\ \text{then}\ R_1\leftarrow0\ \text{else}\ R_1\leftarrow1234_H$`,
      2: String.raw`$T_4:\ \text{if}\ (R_1=R_2\neq0)\ \text{then}\ R_3\leftarrow R_1\ \text{else if}\ (R_1=1)\wedge(R_2\neq0)\ \text{then}\ R_1\leftarrow R_2\ \text{else if}\ (R_1\neq0)\wedge(R_2=0)\ \text{then}\ R_1\leftarrow0\ \text{else}\ R_1\leftarrow1234_H$`,
      3: String.raw`$T_4:\ \text{if}\ (R_1=R_2\neq1)\ \text{then}\ R_2\leftarrow R_3\ \text{else if}\ (R_1=1)\wedge(R_2\neq0)\ \text{then}\ R_1\leftarrow R_2\ \text{else if}\ (R_1\neq0)\wedge(R_2=0)\ \text{then}\ R_1\leftarrow0\ \text{else}\ R_1\leftarrow1234_H$`,
      4: String.raw`$T_4:\ \text{if}\ (R_1=R_2\neq0)\ \text{then}\ R_1\leftarrow R_3\ \text{else if}\ (R_1=0)\wedge(R_2\neq0)\ \text{then}\ R_1\leftarrow R_2\ \text{else if}\ (R_1\neq0)\wedge(R_2=0)\ \text{then}\ R_1\leftarrow0\ \text{else}\ R_1\leftarrow1234_H$`,
    },
  }],
  ["kunkurcomputer-q-1277-1387-b2-075", {
    dropFigures: true,
    verified: true,
    fullStem: "محتویات ثبات‌های ۴ بیتی $R_1$ و $R_2$ اعداد بدون علامت است. وظیفهٔ سخت‌افزار زیر را کدام میکروآپ بیان می‌کند؟\n![](ce1387_q075_fig.png)",
    figures: ["outputs/source_fidelity/assets/ce_ours/ce1387_q075_fig.png"],
    options: {
      1: String.raw`$T_5q_6:\ \text{if}\ (R_1<R_2)\ \text{then}\ R_3\leftarrow R_1-R_2\ \text{else}\ R_3\leftarrow R_2-R_1$`,
      2: String.raw`$T_5q_6:\ \text{if}\ (R_1>R_2)\ \text{then}\ R_3\leftarrow R_2-R_1\ \text{else}\ R_3\leftarrow R_1-R_2$`,
      3: String.raw`$T_5q_6:\ \text{if}\ (R_1<R_2)\ \text{then}\ R_3\leftarrow R_2-R_1\ \text{else}\ R_3\leftarrow R_1-R_2$`,
      4: String.raw`$T_5q_6:\ \text{if}\ (R_1>R_2)\ \text{then}\ R_3\leftarrow R_1-R_2\ \text{else}\ R_3\leftarrow R_2-R_1$`,
    },
  }],
  ["kunkurcomputer-q-1277-1388-b2-066", {
    dropFigures: true,
    verified: true,
    fullStem: "در مدار زیر، پس از Reset کامل، شمارش مدار به چه گونه است؟ (تمامی اعداد بر اساس $Q_2Q_1Q_0$ می‌باشد)\n![](ce1388_q066_fig.png)",
    figures: ["outputs/source_fidelity/assets/ce_ours/ce1388_q066_fig.png"],
    options: {
      1: String.raw`$001\rightarrow110\rightarrow011\rightarrow000\rightarrow001$`,
      2: String.raw`$001\rightarrow010\rightarrow011\rightarrow000\rightarrow001$`,
      3: String.raw`$000\rightarrow001\rightarrow110\rightarrow011\rightarrow000$`,
      4: String.raw`$000\rightarrow001\rightarrow010\rightarrow011\rightarrow000$`,
    },
  }],
  ["kunkurcomputer-q-1277-1388-b2-067", {
    dropFigures: true,
    verified: true,
    fullStem: "در مدار زیر، محتویات اولیه $A=11$ و $B=01$ می‌باشد. خط‌های کنترل Enable A، Enable B، sel A و F پس از لبهٔ پایین‌روندهٔ CLK یک می‌شوند و تا لبهٔ بعدی CLK یک می‌مانند. باقی خطوط کنترل همگی صفر می‌مانند. محتویات A و B پس از کلاک دوم چه خواهند بود؟\n![](ce1388_q067_fig.png)",
    figures: ["outputs/source_fidelity/assets/ce_ours/ce1388_q067_fig.png"],
    options: { 1: "$A=11,\\ B=00$", 2: "$A=00,\\ B=11$", 3: "$A=11,\\ B=10$", 4: "$A=00,\\ B=00$" },
  }],
]);
