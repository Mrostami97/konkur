# Bank vs. source image: differences found while building articles

Found while checking each published question against its crop image (2026-10-13).
Fix these in the bank; articles built here already use the image's text.

## Text errors (the question on the site would be wrong)

| Question id | Exam | Bank says | Image says |
|---|---|---|---|
| doc-0d6b4ac841e02bf1-q-0044 | CE 1405 q44, option 2 | `2^8` | `3^8` (۳ به توان ۸) — the key (option 1, `2^64`) is unaffected |
| doc-aa34d7e9ba352ebc-q-0047 | CE 1404 q47, option 4 | `(0+ε)(11*0*)*` | `(0+ε)(11*0)*1*` — with the bank text option 4 would also differ and the key (2) would not hold |
| cs-early-fa3a82f4-1382-q-0099 | CS 1382 q99, stem | «اگر خانه‌های ۱، ۴، ۶ و ۷ این جدول پر باشند» | «اگر خانه‌های ۱، ۲، ۴ و ۶ این جدول پر باشد» (the key ۱٫۶۲۵ holds for both) |
| doc-0d6b4ac841e02bf1-q-0058 | CE 1405 q58, stem | `2T([sqrt n])` | `2T(⌊√n⌋)` (floor sign) |
| doc-0d6b4ac841e02bf1-q-0075 | CE 1405 q75, last option | ends with «مجموعه دروس تخصصی ۳ (مدار منطقی، …):» | that line is the next section heading, not part of the question |
| doc-aa34d7e9ba352ebc-q-0035 | CE 1404 q35, stem | `۰/۰۱٪` of requests are real attacks | `۰/۱٪` — with the bank number the answer is 0.005, not the key (3) 0.047 |
| doc-aa34d7e9ba352ebc-q-0039 | CE 1404 q39, option 4 | `۶۰۰۰` lines | `۶۰۰۰۰` lines — with the bank number option 4 is also false and the key (2) is no longer the only answer |
| it-1388-C-q0096 | IT 1388 q96, stem | «(با کوانتوم زمانی q=1 و NP-LCFS» | «(با کوانتوم زمانی q=1) و NP-LCFS» (closing parenthesis) |
| kunkurcomputer-q-1209-1392-370C-063 | CS 1392 q63, option 3 | ۱۲۵ | ۱۲۰ (the Huffman merge cost; the key 3 holds with the booklet). Fixed in questions/text-fixes.mjs |
| kunkurcomputer-q-1209-1389-3077-057 | CS 1389 q57, option 2 | «۲ و ۱۰» (the same as option 4) | «۳ و ۱۰». Found by the 2026-10-20 text audit (duplicate options); key 1 unaffected. Fixed in text-fixes.mjs |
| kunkurcomputer-q-1209-1395-271F-093 (and its repeat -185) | CS 1395 q93, options 3 and 4 | option 3 untyped (crop only); option 4 «زمان O(n³) و حافظه O(n²)» (the same as option 1) | option 3 «زمان O(n³) و حافظه O(n³)», option 4 «زمان O(n²) و حافظه O(n³)». Key 1 unaffected. Fixed in text-fixes.mjs |

Missing content found by the same audit (stems that point at «زیر/روبه‌رو» with nothing attached), now attached from the clean hand cuts or typed: CE 1381 q139 (the functions f and g), CE 1382 q52 (F₁ and F₂), CE 1383 q43 (Concow), CE 1386 q43 (both graphs), CE 1390 q57 of the AI set (the distance table, typed), CE 1390 q78 (the request table, typed), CE 1391 q50 (the C function), PhD 2355 1402 q10 (the circuit), and CE 1389 q40 (the ANOVA summary, typed).

The same audit found two booklets that print two options identically themselves: CE 1389 q53 (options 3 and 4, `O(n lg n)`) and CE 1390 q76 (options 1 and 4, «۹۰٪، ۵/۹»). The bank keeps the booklet's text.

## Key errors (the bank's key misses a final-key change)

| Question id | Exam | Bank | Final key |
|---|---|---|---|
| doc-0d6b4ac841e02bf1-q-0086 | CE 1405 q86 | option 2 only | options 2 and 3 (۱۳ and ۱۱) — the final key (booklet 135B) marks «۳,۴»; mapped to 135A by the two readings of the question, confirmed by the owner 2026-10-13 |

## Labels added to options (not in the booklet)

| Question id | Exam | Bank says | Image says |
|---|---|---|---|
| doc-64e3de2de6db498a-q-0071 | CE 1395 q71 | `ATT = 41.8, AWT = 55.5` … | `41.8، 55.5` … (the stem says «از راست به چپ») |
| doc-7adaa40c11e371ac-q-0083 | CE 1403 q83 | `index = 16، TAG = 11` … | `۱۶ و ۱۱` … |
| doc-7adaa40c11e371ac-q-0104 | CE 1403 q104 | `مبدأ: ۵؛ مقصد: بدون تغییر` … | `۵ ـ بدون تغییر` … |

## Crop images that do not show the whole question

The text was checked against the full booklet page instead; it is right, but the crop
beside the question is incomplete.

| Question id | Exam | Problem |
|---|---|---|
| doc-aa34d7e9ba352ebc-q-0036 | CE 1404 q36 | crop stops after option 3 |
| doc-aa34d7e9ba352ebc-q-0086 | CE 1404 q86 | crop has only the options, no stem |
| doc-aa34d7e9ba352ebc-q-0103 | CE 1404 q103 | crop stops after option 2 and includes the end of q102 |
| doc-7adaa40c11e371ac-q-0104, doc-95fb09b12836fade-q-0047 / q-0097, doc-b08b0a453fcade0c-q-0048 | CE 1403 q104, 1391 q47 / q97, 1392 q48 | no question crop; only the page image |

## Consequence for the subject-page samples

The samples bundle `kunkurcomputer-question-imports/2026-10-07-samples/` was built from
the bank before these checks and carries the three errors above (1405 q44, 1403 q83,
1403 q104). Do not upload it; rebuild it after the bank is corrected. On 2026-10-13 no
sample was live on the site (`/api/questions/samples` returned none). The other 31
samples match their images.

## Keys that the mathematics does not reach (found writing solutions, 2026-10-18)

The text matches the booklet; the recorded key cannot be right. Left without a
written solution until the owner decides (build.mjs refuses a solution that does
not reach the key).

| Question id | Exam | Key | Why |
|---|---|---|---|
| kunkurcomputer-q-1209-1389-3077-058 | CS 1389 q58 | 4 (`o(ln n)`) | `T(n)=H_n=Θ(ln n)`, so `T(n)∈o(ln n)` is false and only option 2 (`o(n)`) holds |
| kunkurcomputer-q-1209-1387-b0-087 | CS 1387 q87 | 1 (۲۲) | BSTs on five keys: 6 have 3 levels, 20 have 4 and 16 have 5 (6+20+16=42=C₅); «depth 4 with the root on level 1» gives 20, which is not an option |
| kunkurcomputer-q-1209-1383-b0-097 | CS 1383 q97 | 4 (۱۴) | 23 numbers exceed 1000; t of them on the bottom (10th) level need at least Σ⌈t/2^(9−l)⌉ ancestors above 1000. t=8 uses 21, t=9 needs 25, so the maximum is 8 — not an option. 14 looks like 23−9 (one root path), which ignores that the leaves need different parents |
| kunkurcomputer-q-1209-1385-b0-079 | CS 1385 q79 | 4 | f(n,k) counts onto maps from a k-set to an n-set: f(4,4)=24, f(3,3)=6, f(4,5)=240, f(5,4)=0. The false statement is option 3 (f(4,5)=0), not 4 |
| kunkurcomputer-q-1209-1385-b0-073 | CS 1385 q73 | 2 (4×5!) | choose the greatest and least element (5·4=20 ways) and any partial order on the other three (19 labelled posets): 380, which is none of the options |
| kunkurcomputer-q-1209-1387-b0-058 | CS 1387 q58 | 4 (1024×1024 bytes) | that is a megabyte; options 1–3 (10⁹, 1000 million, 2³⁰) are the two usual meanings of a gigabyte. Booklet text matches the bank |
| kunkurcomputer-q-1209-1397-262F-076 | CS 1397 q76 | 3 ((A(BC))D) | multiplications: ((AB)C)D = 2250+1500+1020 = 4770, (A(BC))D = 3750+900+1020 = 5670, A((BC)D) = 7830, (AB)(CD) = 9050. The fastest is option 4; booklet text matches the bank |
| kunkurcomputer-q-1277-1390-b2-049 | CE 1390 q49 (doc-1201552de810011a q129) | 3 («۲ گزاره») | adding 1 to every edge keeps the MST (order unchanged) but can change the minimum cut (a cut with more edges grows more) and the shortest path (a path with more edges grows more): only II holds, option 1 |
| kunkurcomputer-q-1209-1391-368C-056 | CS 1391 q56 | 1 | column-major position of A[i,j,k] in A[1..a,2..b,3..c] is (k−3)(b−1)a+(j−2)a+i; option 1 ends in +k (booklet misprint, matches the bank). Intended answer 1 |

## Questions whose figure, code or language is missing (2026-10-18)

The stem points at something that is only in the booklet crop, which students do
not see. `needs-figure.mjs` keeps these ten in the review queue until the part is
typed in or cut as a figure: CS 1382 q144 (the language), CS 1384 q117 and q121
(automaton), CS 1392 q88 (matrix sizes), CE 1382 q60 (graph), CE 1383 q50 (program),
q52 (tree), q63 (matrix P), CE 1384 q52 (tree), q53 (algorithm).

**Closed from the booklet crops (2026-10-18).** `text-fixes.mjs` now types the missing
part (`append`, `stem`, `table`) or adds the drawing already cut from the booklet
(`figures`) for 13 of the 15: CS 1382 q144, CS 1383 q139 (the definition of f),
CS 1384 q121, CS 1392 q88, CE 1382 q60, CE 1383 q50, q52, q63, CE 1384 q52, q53,
CE 1389 q74 (stack program), CE 1389 q50 (DFS table), CE 1390 q34 (MAYBESORT). Each
key was checked against the typed text and holds. In CE 1389 q50 the booklet prints
the fourth and eighth columns blurred as «a» and «n»; the options name d and h, so
the table is typed with d and h.

Two stay in the queue with their gap typed in, because no option is exactly right:

| Question id | Exam | Key | Why |
|---|---|---|---|
| kunkurcomputer-q-1209-1384-b0-117 | CS 1384 q117 | 4 | in the drawn automaton the middle edge goes from the lower state up to the upper one on 0, so 10 and 100 are accepted too; option 4, 0+(00+1+11)00*, leaves them out |
| kunkurcomputer-q-1277-1389-b1-033 | CE 1389 q33 | 4 (p_ik*p_kj) | with independent failures a path fails with probability p+q−pq; the product is the probability that both edges fail. No option is exact |

## Texts the bank marked ambiguous, compared with the booklet (2026-10-18)

Released (`verified: true` in `text-fixes.mjs`) after reading the crop: CS 1397 q92,
1398 q77, q85, q94, 1400 q85, 1404 q69 (text complete as printed); CS 1396 q212 (the
booklet asks about «M», the set defined is R); CS 1402 q85 (option 3's «SL» is L);
CS 1402 q84 and 1403 q88 (the booklet prints the terminal c as «C» in Y → cY and, in
1403, Z as «z»; both keys read it as c; the duplicate grammar crop is dropped);
CS 1400 q67 (the program, two copies of one crop, typed as printed — its outer loop
starts at i = 0, where the inner loop would not advance; the key, n lg n, reads it
from i = 1).

Still held:

| Question id | Exam | Key | Why |
|---|---|---|---|
| kunkurcomputer-q-1209-1392-370C-093 | CS 1392 q93 | 3 (5, 1101) | the booklet prints f's frequency as «s»; read as 5 the depth is 5, but f's code under the usual convention (smaller weight on 0) is 1100, option 4 |
| kunkurcomputer-q-1209-1402-760F-062 | CS 1402 q62 | 4 (initial) | the booklet's loop multiplies j by 3 with i, so it prints n; the options (and the key) fit j = j*i, which gives 3^(k(k+1)/2) with k = log₃n |

## Old CS questions without a key (1380–1385), solved from the booklet (2026-10-18)

The republished compiler key of these years does not match the booklet (the bank set
it aside), so each question was solved from its crop. Our key (`ourKey` in
`solutions.mjs`) is given only where one option is clearly right: CS 1380 q51, q62,
q70, q76, q79; 1381 q72, q84, q111, q139; 1382 q91, q147; 1383 q91, q110, q142;
1384 q82, q93, q140; and CS 1404 q68 (whose key sources conflict). Text fixes from the
booklet: 1383 q110 (22313 instructions, B's CPI is 3; the bank typed 33333 and 2),
1384 q140 (tridiagonal means a_ij = 0 for |i−j| > 1; the booklet prints ≥ 1),
1383 q91 (distance table typed out). In 1380 q70 and 1381 q84 the booklet writes
«خارج قسمت» where it means the dividend's upper half; the solution says so.

Left without a key, and why:

| Question | Why |
|---|---|
| CS 1380 q43 | the program ends with S[i]='\0' and i is 0 there, so it prints nothing; the options fit S[k] (AF3) |
| CS 1380 q57, 1381 q110, 1380 q95, 1381 q61, 1382 q148, 1381 q150 | two options are true (1380 q57: 1 and 4; 1381 q110: 1 and 4; 1380 q95: 1 and 3; 1381 q61: 2 and 3 are not tautologies; 1382 q148: 2 and 3 are false; 1381 q150: 1 and 4) |
| CS 1380 q61 | «word» can be the word within a block (3 bits, option 1) or the byte offset (5 bits, option 2) |
| CS 1380 q67, q69, q77, q120; 1381 q96, q147, q148, q149 | the wording admits more than one reading (≈100 bits between 90 and 120; «maximum» speed-up; tape reasons; this; tape figures that give 73%; functional-language claims) |
| CS 1380 q101, q109, q110; 1381 q136 | hand-drawn automata / a TM table not yet worked through |
| CS 1381 q74 | both loops end in «;», so the body runs once after them (and n, i are out of scope in standard C++) |
| CS 1381 q78, q104 | written with little o: read literally, o(n²) and o(n log n) are false for Θ(n²) and Θ(n log n) |
| CS 1381 q85 | no option matches the XY table (next state is xQ + x̄ȳ + x̄Q̄) |
| CS 1381 q156 | the grammar gives k ≥ 2 in both parts; option 3 says k ≥ 1 |
| CS 1381 q157 | the grammar gives only abba and bbaabbabba; all four statements hold |
| CS 1383 q77, q82, q84 | C macros/expressions with x++ twice or y==y++: undefined or unspecified order |
| CS 1383 q129 | an orthogonal triangular matrix is diagonal with ±1, so its trace is not fixed |
| CS 1383 q138 | f(3) = 3^(3^3) = 3^27, not an option |
| CS 1384 q52 | Y = 2 is outside the support 0 < y < 1 |
| CS 1385 q62 | the loop runs while m == 1, so for (42, 13) it stops after one pass and returns 0; the options fit m >= 1 (546) |

## More keys the mathematics does not reach (2026-10-18, later)

| Question id | Exam | Key | Why |
|---|---|---|---|
| kunkurcomputer-q-1209-1384-b0-062 | CS 1384 q62 | 2 (O(n²)) | the program is heapsort's sort-down: in the inner loop c = 2p+1 and p = c, so p at least doubles and the loop runs O(log i) times; the whole is O(n log n), option 3 |
| kunkurcomputer-q-1209-1396-265A-197 | CS 1396 q197 | 1 (10 or 18) | in 6,8,4,10,18,23,22,11 everything left of 10 is smaller and everything right is larger, but 11 sits right of 18, so 18 cannot have been the pivot: option 3 |

Text: CS 1399 q72 sorts a 10-element array in the booklet; the bank typed 15 (`text-fixes.mjs`).
| kunkurcomputer-q-1209-1393-370E-101 (and its repeat q191) | CS 1393 q101 | 4 (O(n³)) | the k-core is found by repeatedly deleting a vertex of degree < k: degrees in O(n²) from the matrix, each deletion updates its n neighbours, so O(n²) in all — option 2 |
| kunkurcomputer-q-1209-1404-460C-072 | CS 1404 q72 | 3 (۶) | counting by machine: \|N_n(i,j)\| takes the values 3,5,6,7,8,10 for n = 4 (six values) but 3,5,…,12 (nine values) for every n ≥ 6, so «for n > 3» has no single answer; 6 holds only for n = 4 |
| kunkurcomputer-q-1209-1391-368C-082 | CS 1391 q82 | 4 (Θ(log n / n)) | the recurrence is solved exactly by T(n) = 1 + (log₂ n)/n (check: 3/2·T(n/2) − 1/2·T(n/4) = 1 + (log₂ n + 1)/n, minus 1/n), with T(1) = 1 and T(2) = 3/2; so T(n) = Θ(1), not an option |
| kunkurcomputer-q-1209-1390-372B-094 | CS 1390 q94 | 4 (2^(⌊log₂n⌋+1)) | the star is printed outside the if, so A(0) prints one too: S(0) = 1, S(i) = 2S(i/2) + 1, giving S(n) = 2^(⌊log₂n⌋+2) − 1 (A(1) prints 3); no option matches |
| kunkurcomputer-q-1209-1391-368C-092 | CS 1391 q92 | 1 (backtracking, O(2ⁿ)) | the weights 1..n add up to n(n+1)/2 ≤ 2ⁿ, so every object fits and the answer is «take all» in O(n); the greedy option (O(n log n)) does that, backtracking is not the best method |
| kunkurcomputer-q-1209-1385-b0-089 | CS 1385 q89 | 3 (skewed right) | an inorder walk pushes the keys in ascending order, so they come off the stack largest first; inserting keys in descending order puts each new key left of the last: a left-skewed tree, option 2 |
| kunkurcomputer-q-1209-1382-b0-145 | CS 1382 q145 | 3 | the complement of L = {aⁿbˡ : n ≠ 3k} in {a,b}* is (aaa)*b* together with every string outside a*b* (those containing «ba»); option 3 equals a*b*, which contains ab ∈ L, and option 4 is all of {a,b}*; no option is the complement |
| kunkurcomputer-q-1209-1383-b0-128 | CS 1383 q128 | 2 (√(a+d)) | the Frobenius norm of B itself is √(a²+b²+c²+d²), option 3; √(a+d) = √tr(AAᵀ) is the Frobenius norm of A, not of B |
| kunkurcomputer-q-1209-1401-461E-076 | CS 1401 q76 | 2 (n) | with equal weights any spanning tree is minimum, so BFS/DFS finds one in Θ(n+e) = Θ(e) for a connected graph; it has to look at the edges, so n alone is not reachable (option 1) |
| kunkurcomputer-q-1209-1389-3077-084 | CS 1389 q84 | 4 | as printed, option 4 says n(lg n)⁵ = O(n^½), which is false (and every option has one false half); the booklet's «lg n» with a small ۲ under it is unclear |
| kunkurcomputer-q-1209-1399-462F-076 | CS 1399 q76 | 1 (θ(1)) | the sum Σ1/i² converges, so its value is θ(1), but the question asks for the time to compute it, which takes n terms: θ(n), option 2 |
| kunkurcomputer-q-1209-1405-257A-074 | CS 1405 q74 | 3 (231) | optimal three-way merging (ternary Huffman) of 3,7,8,9,15,16,17,20,33: 3+7+8=18, 9+15+16=40, 17+18+20=55, 33+40+55=128; moves 18+40+55+128 = 241, not an option |
| kunkurcomputer-q-1209-1405-257A-079 | CS 1405 q79 | 3 (40) | job 3 (d=1) at time 1, job 1 (d=2) at time 2, job 2 (d=3) at time 3 all meet their deadlines: 10+20+15 = 45, option 4 |
| kunkurcomputer-q-1209-1386-309-122 | CS 1386 q122 | 1 | option 2 is also true: in S→S(SS)|λ the inner SS can be any balanced string (take the second S→λ), so G″ also generates every balanced string, the same as G and G′ |
| kunkurcomputer-q-1209-1405-257A-086 | CS 1405 q86 | 1 | L₂ (n_a+n_b = 2n_c) is also context-free: a one-counter PDA pushes one mark per a or b and pops two per c (or the reverse, with a sign state), so both are context-free: option 3 |
| kunkurcomputer-q-1209-1405-257A-086 | CS 1405 q86 | 1 | L₂ (n_a+n_b = 2n_c) is also context-free: a one-counter PDA adds one per a or b and subtracts two per c, so both languages are context-free: option 3 |
| kunkurcomputer-q-1209-1387-b0-087 | CS 1387 q87 | 1 (22) | counting BSTs on 5 keys by levels (f(n,h) = Σ f(k,h−1)f(n−1−k,h−1)): at most 3 levels 6, at most 4 levels 26, so exactly 4 levels is 20 (26 if «at most»); 22 matches neither |
| kunkurcomputer-q-1209-1389-3077-058 | CS 1389 q58 | 4 | T(n) = H_n = Θ(ln n), so it is not o(ln n) (little-o, as printed); the true statement is o(n), option 2 |
| kunkurcomputer-q-1209-1391-368C-082 | CS 1391 q82 | 4 | with n = 2^k the solution is T(n) = 1 + (log₂ n)/n exactly (fits T(1)=1, T(2)=3/2), so T(n) = Θ(1), not an option; log n / n is only the decaying part |
| kunkurcomputer-q-1276-1402-758F-033 | IT 1402 q33 | 1 | T(n³) = Σθ(k) for k ≤ n = θ(n²), so T(N) = θ(N^{2/3}), option 3 (booklet order 1, n^{1/3}, n^{2/3}, n checked against the crop) |
| kunkurcomputer-q-1209-1397-262F-076 | CS 1397 q76 | 3 | costs: ((AB)C)D = 2250+1500+1020 = 4770, (A(BC))D = 3750+900+1020 = 5670, A((BC)D) = 7830, (AB)(CD) = 9050; the fastest is ((AB)C)D, option 4 |
| kunkurcomputer-q-1276-1402-758F-032 | IT 1402 q32 | 1 | i and j are both multiplied by 3 the same number of times, so the printed j equals n: θ(n), which is none of the options (θ(n²) is not it) |
| kunkurcomputer-q-1209-1382-b0-059 | CS 1382 q59 | 3 | option 2 is also correct: 2·C(2n−1, n−1) = C(2n, n) = Σ C(n,k)² (checked against the crop: no square on option 2) |
| kunkurcomputer-q-1209-1385-b0-073 | CS 1385 q73 | 2 (4×5!) | choose the greatest (5) and least (4) elements, then any partial order on the remaining 3 labelled elements (19): 5·4·19 = 380, which is none of the options |
| kunkurcomputer-q-1209-1385-b0-079 | CS 1385 q79 | 4 | f(n,k) counts onto maps from a k-set to an n-set: f(4,4)=24, f(3,3)=6, f(5,4)=0 are true; f(4,5)=4!·S(5,4)=240≠0, so the false statement is option 3 |
| kunkurcomputer-q-1276-1401-459C-035 | IT 1401 q35 | 1 (۲) | three of the six are always equivalences: h(f(g(R))), h(g(f(R))) and f(h(g(R))) (the transitive closure of a symmetric relation is symmetric, and adding loops keeps transitivity); 3 is not an option |
| kunkurcomputer-q-1276-1402-758F-030 | IT 1402 q30 | 3 | text fix, not a key dispute: the booklet says oranges in multiples of 3 (the bank typed 2); with that the generating function is 1/(1−x)² and the answer 21 matches the key |
| kunkurcomputer-q-1277-1389-b2-047 | CE 1389 q47 | 1 | 47^74 ≡ 1 (mod 24) and ≡ 4 (mod 7), so 47^74 ≡ 25 (mod 168): one day and one hour after Wednesday 4 pm is Thursday 5 pm, not an option |
| kunkurcomputer-q-1277-1391-b1-045 | CE 1391 q45 | 1 | φn follows from the premises iff (φ1∧…∧φn−1)→φn is a tautology: option 2 (checked against the crop); option 1 (a disjunction being satisfiable) is far too weak |
| kunkurcomputer-q-1277-1391-b2-120 | CE 1391 q120 | 4 | entailment is monotonic, so option 2 (a follows from KB2 = KB1 ∪ {b}) is just as true as option 4; the question has two correct options |
| kunkurcomputer-q-1209-1387-b0-058 | CS 1387 q58 | 4 (1024×1024 bytes) | 1024×1024 bytes is a megabyte; a gigabyte is 2^30 bytes (option 3), or 10^9 = 1000 million bytes in SI units (options 1 and 2) |
| kunkurcomputer-q-1209-1391-368C-056 | CS 1391 q56 | 1 | column-major order of A[1..a,2..b,3..c] puts A[i,j,k] at position (k−3)(b−1)a + (j−2)a + i (counting from 1); no option ends in i, option 1 ends in k |
| kunkurcomputer-q-1209-1384-b0-067 | CS 1384 q67 | 1 | option 4 (A = p, q = p→Link) also sorts the list correctly: for the last node the inner loop is simply empty; options 1 and 4 are both right |
| kunkurcomputer-q-1209-1386-309-087 | CS 1386 q87 | 1 | as printed (checked against the crop) the test is ⌊i/2⌋ ≠ i, which holds for every i ≥ 1, so x is multiplied every round and ends as m^(2^k − 1) for a k-bit n, not m^n; the intended test is ⌊i/2⌋ ≠ i/2 (i odd), which gives x = m^n |
| kunkurcomputer-q-1209-1386-309-091 | CS 1386 q91 | 3 (all cases) | merging two sorted halves takes n−1 comparisons only in the worst case (as few as n/2 in the best), so T(n)=2T(n/2)+n−1 counts mergesort exactly in the worst case, option 1 |
| kunkurcomputer-q-1209-1391-368C-094 | CS 1391 q94 | 4 (all) | for an NP-complete A, option 2 («no deterministic polynomial algorithm exists») is not known — it is the P≠NP question; only options 1 and 3 are established |
| kunkurcomputer-q-1209-1393-370E-092 | CS 1393 q92 (= q182) | 1 | arrays 1, 2 and 3 all satisfy the min-max heap property (every min-level node is ≤ its descendants and every max-level node ≥ them); only option 4 fails (30 above 12) |
| kunkurcomputer-q-1209-1393-370E-191 | CS 1393 q191 | 4 (O(n³)) | the k-core is found by repeatedly deleting a vertex of degree < k and updating its neighbours: O(n²) with an adjacency matrix (option 2), not O(n³) |
| kunkurcomputer-q-1209-1395-271F-185 | CS 1395 q185 | 4 | the same Floyd–Warshall question as CS 1395 q93 (key 1, O(n³) time and O(n²) memory); this copy carries key 4, which is wrong |
| kunkurcomputer-q-1209-1397-262F-081 | CS 1397 q81 | 2 | with A ≤p B and A NP-complete, B is only NP-hard; it is NP-complete only if B ∈ NP, which the option does not say. None of the four statements holds in general |
| kunkurcomputer-q-1209-1399-462F-069 | CS 1399 q69 | 1 (H) | deleting I keeps the tree AVL just as deleting H does (E becomes a leaf, B stays height 2 against C height 3); deleting J or K unbalances C or G. Options 1 and 2 are both right |
| kunkurcomputer-q-1209-1404-460C-073 | CS 1404 q73 | 4 (product) | with independent edges a path fails with probability 1 − Π(1 − w); none of the options computes that. The product of failure probabilities (option 4) is the chance that every edge fails. The intended fix is to run Floyd on reliabilities with max of products |
| kunkurcomputer-q-1209-1405-257A-063 | CS 1405 q63 | 2 (O(n)) | Q is a middle node, so its successor exists: copy the successor into Q and unlink the successor, O(1) (option 1). O(n) is only needed when the predecessor must be found |
| kunkurcomputer-q-1276-1402-758F-036 | IT 1402 q36 (= CS 1402 q69) | 2 (8) | quicksort on 7 keys needs at least 6 comparisons to partition, then 2+2 for two 3-key halves with a median pivot: 10 in the best case; 8 is not reachable (and the sorted input with a first-element pivot takes 21) |
| kunkurcomputer-q-1276-1402-758F-037 | IT 1402 q37 (= CS 1402 q71) | 1 (θ(1)) | DFS scans every adjacency list once, so each edge (s,v) is met twice, once from s and once from v: 2·deg(s) = θ(deg s), option 4 |
| kunkurcomputer-q-1276-1389-3057A-053 | IT 1389 q53 | 1 | the booklet crop of the four graphs is too faint to read every edge reliably; held for a clear scan |
| kunkurcomputer-q-1276-1403-257C-038 | IT 1403 q38 | 3 | both branches set i = k and j never moves, so every unsuccessful search spins forever at k = 8 (all four inputs except some found keys loop); no option gives a «wrong answer» rather than a hang |
| kunkurcomputer-q-1276-1403-257C-041 | IT 1403 q41 | 3 (۲) | statement 1 is also true: an algorithm that tries all n! permutations takes Ω(n!), and statements 2 (⌈lg 720⌉ = 10) and 3 (merge sort W(10) = 25) are true, so three hold |
| kunkurcomputer-q-1277-1390-b1-052 | CE 1390 q52 | 4 (3445) | doubling from size 1 for 1389 inserts moves 1+2+…+1024 = 2047 items plus 1389 writes = 3436, none of the options |
| kunkurcomputer-q-1277-1390-b1-054 | CE 1390 q54 | 4 | a chain of h internal nodes with a 1-element leaf already gives n = h+1, so n ≤ h+2^h (option 1) also holds and is tighter; the intended model is unclear |
| kunkurcomputer-q-1277-1392-b1-047 | CE 1392 q47 | 1 (150) | 99 Push(S1) then one dequeue costs 99 + 2·99 + 1 = 298 in total, and the single dequeue alone 199; 150 is reached by no sequence |
| kunkurcomputer-q-1277-1392-b1-051 | CE 1392 q51 | 4 | growing at 3/4 to double and shrinking below 1/4 to half keeps a constant gap, so each operation is Θ(1) amortized (option 1) |
| kunkurcomputer-q-1209-1387-b0-114 | CS 1387 q114 | 3 | option 4 is also true: the minimal complete DFAs of L and Σ*−L differ only in which states accept, so they have the same number of states |
| kunkurcomputer-q-1209-1387-b0-116 | CS 1387 q116 | 4 | all four statements hold: the grammar is in CNF and baba has the single derivation S→XY, X→YS→ba, Y→XS→ba; no statement is false |
| kunkurcomputer-q-1209-1387-b0-124 | CS 1387 q124 | 2 | a machine whose language is decidable may still loop on rejected words, so option 1 (T may loop on w ∉ L) is true and option 2 is false |
| kunkurcomputer-q-1209-1388-D-117 | CS 1388 q117 | 2 | option 4 ({aⁿbᵐcᵏ : n = m or m ≤ k}) is also context-free, as a union of two context-free languages |
| kunkurcomputer-q-1209-1390-372B-121 | CS 1390 q121 | 2 | statement 3 is also false: membership of a word in the language of a context-free grammar is decidable (CYK), so options 2 and 3 are both false statements |
| kunkurcomputer-q-1209-1394-371F-111 | CS 1394 q111 | 2 | «always neither regular nor context-free» cannot hold: with S regular (or S = ∅) the language L_{A,S} is regular; no option is always true |
| kunkurcomputer-q-1209-1394-371F-112 | CS 1394 q112 | 1 | a right-linear grammar with k rules gives an NFA with about k+1 states, but a DFA may need exponentially many (e.g. (a+b)*a(a+b)^n); option 1 does not hold for DFAs |
| kunkurcomputer-q-1209-1398-861A-089 | CS 1398 q89 | 4 | option 1 also works: λ+0(0+1)* = (0⁺1*)* is accepted by an ε-free NFA whose only accepting state is the start (start –0→ start, start –0→ q, q –0,1→ q, q –0,1→ start); options 1 and 4 are both right |
| kunkurcomputer-q-1277-1391-b1-055 | CE 1391 q55 | 4 | option 4 cannot produce ε, which is in L (the empty prefix condition holds trivially); option 1 (S → aS \| aSbS \| ε) generates exactly the strings whose every prefix has at least as many a as b |
| kunkurcomputer-q-1209-1382-b0-071 | CS 1382 q71 | 2 | option 4 (IF NOT(x OR y) THEN statement 2 ELSE statement 1) is the same statement as option 2; both are right |
| kunkurcomputer-q-1209-1383-b0-085 | CS 1383 q85 | 1 | option 3 fills the same board: (J + J/8)%2 = (row+col)%2 is symmetric, so writing it at T[J%8][J/8] gives the identical matrix; options 1 and 3 are both right |
| kunkurcomputer-q-1209-1388-D-062 | CS 1388 q62 | 1 (18) | after the in-place A[i] = A[8−i] the array is 3,2,1,3,2,3,1,2,3, whose sum is 20 (option 2); 18 is the sum before the loop |
| kunkurcomputer-q-1209-1392-370C-060 | CS 1392 q60 | 2 | with while (p > 0) the last pass has p = 0 and prints a spurious 1 (n ≥ 0 always holds), e.g. n = 4 prints 1001; none of the four changes gives a correct program |
| kunkurcomputer-q-1209-1392-370C-061 | CS 1392 q61 | 4 | swapping lines 2 and 4 gives r := n; n := m mod n; m := r, which is Euclid (option 3); moving line 4 before the loop makes n := m mod n compute n mod n = 0 on the first pass |

## Discrete mathematics: keys and booklets the mathematics does not reach (2026-10-20)

Each was checked against the booklet crop; the bank's text matches the booklet. No worked solution is written until the owner decides.

| Question id | Exam | Key | Why |
|---|---|---|---|
| kunkurcomputer-q-1209-1382-b0-051 | CS 1382 q51 | 3 | graph 3 is planar, but graph 4 is planar too: 6 vertices, 12 edges, and it embeds as a triangulation (8 triangular faces, V−E+F = 2); graphs 1 (K₅) and 2 (K₃,₃) are not |
| kunkurcomputer-q-1209-1382-b0-059 | CS 1382 q59 | 3 | the coefficient is C(2n,n); option 3 (Σ C(n,k)²) equals it, but so does option 2, since 2·C(2n−1,n−1) = C(2n,n) |
| kunkurcomputer-q-1209-1383-b0-064 | CS 1383 q64 | 1 | option 2 as printed has an unclosed parenthesis; read as S(x) → (∀y(…) → P(x,x)) it is logically equivalent to option 1 (A∧B→C ≡ A→(B→C)) |
| kunkurcomputer-q-1209-1385-b0-073 | CS 1385 q73 | 2 (4×5!) | choose the greatest (5 ways) and the least (4 ways), then any partial order on the other three (19): 5·4·19 = 380, which is no option |
| kunkurcomputer-q-1209-1385-b0-079 | CS 1385 q79 | 4 | f(n,k) counts onto maps from k to n elements (n!·S(k,n)): f(5,4) = 0 is true, while f(4,5) = 4!·S(5,4) = 240 ≠ 0, so the false statement is option 3 |
| kunkurcomputer-q-1276-1388-C-034 | IT 1388 q34 | 3 (91) | the booklet prints F(F(n+1)); with n+1 the recursion never ends (F(100) = F(91) = F(F(92)) = … = F(91)), and any constant value on 1..100 satisfies the equations, so F(72) is not determined. With F(F(n+11)) (McCarthy's 91 function) the key holds |
| kunkurcomputer-q-1276-1401-459C-035 | IT 1401 q35 | 1 (۲) | three are always equivalences: h(g(f(R))), h(f(g(R))) and f(h(g(R))) (the transitive closure of a symmetric relation is symmetric, and adding the diagonal keeps it transitive); 3 is no option |
| kunkurcomputer-q-1277-1389-b2-047 | CE 1389 q47 | 1 | 47^74 mod 168 = 25 (checked by machine), so it is 25 hours later: Thursday 5 p.m., which is no option |
| kunkurcomputer-q-1277-1391-b1-044 | CE 1391 q44 | 4 | counted by machine: a₁…a₅ = 9, 78, 680, 5923, 51598; option 4 gives a₃ = 681 and none of the four recurrences holds |
| kunkurcomputer-q-1277-1391-b1-045 | CE 1391 q45 | 1 | φₙ follows from the premises exactly when (φ₁∧…∧φₙ₋₁) → φₙ is a tautology, option 2; option 1 (a satisfiable disjunction) does not make an argument valid |

| kunkurcomputer-q-1209-1383-b0-128 | CS 1383 q128 | 2 (√(a+d)) | the booklet asks for the Frobenius norm of B, which is √(a²+b²+c²+d²) (option 3); √(a+d) = √trace(AA^T) is the Frobenius norm of A |
| kunkurcomputer-q-1209-1405-257A-045 | CS 1405 q45 | 2 | the eigenvector for 3 is orthogonal to (1,1,1) and (1,0,−1), i.e. a multiple of (1,−2,1); option 1 (−1,2,−1) is the same eigenvector, so options 1 and 2 are both right |
| kunkurcomputer-q-1277-1389-b2-036 | CE 1389 q36 | 2 | the probability of exactly one defective is ≈ 0.30 (hypergeometric) or 0.28 (binomial, 0.4·0.96⁹); option 1 exceeds 1 and options 2–4 are 0.039, 0.885, 0.013 — none is close |
| kunkurcomputer-q-1277-1391-b1-035 | CE 1391 q35 | 2 | Σ_{i=k}^{n} C(i−1,k−1) = C(n,k) (the hockey-stick identity), option 1; option 2 (2ⁿ(n−1)) does not even depend on k |
| kunkurcomputer-q-1277-1391-b1-037 | CE 1391 q37 | 1 (۳۷۴٫۵) | the expected payout is 3.5 coins = 350 rials; a profit of a quarter of the coins needs a ticket of 350 × 1.25 = 437.5, option 2 |

Note: four wrong keys from CE 1391 (q35, q37, q44, q45) suggest checking that year's key source as a whole.

## Data structures and algorithms: checked against the booklet crops (2026-10-24)

Text fix applied in `questions/text-fixes.mjs`:

- kunkurcomputer-q-1209-1382-b0-085 (CS 1382 q85): option 4 is «بین تمام رئوس در M مسیری **وجود ندارد**» in the booklet; the bank typed «وجود دارد», which made option 4 true as well.

Keys the reasoning does not settle; no worked solution until the owner decides:

| Question id | Exam | Key | Why |
|---|---|---|---|
| kunkurcomputer-q-1209-1382-b0-089 | CS 1382 q89 | 1 | with integer division only the standard parenthesization keeps the value (key 1); over the reals d*(e/f) = (d*e)/f, so ((a−(b*c))−(d*(e/f))) is equal too and the answer is 2. The booklet does not say which arithmetic |
| kunkurcomputer-q-1209-1383-b0-079 | CS 1383 q79 | 4 | traced on a leaf (z = w = x), the keyed lines set x→right = x and x→left = x, a self-loop; the function's return values (left call returns z, the leftmost node) also do not give the inorder predecessor the keyed lines assume |
| kunkurcomputer-q-1209-1385-b0-095 | CS 1385 q95 | 2 | the first postorder node is reached by going left when possible, the last inorder node by going right only; height n−1 is not enough: a chain of left children (root, its left child, …) has the leaf first in postorder but the root last in inorder. The condition is that the right spine has no left children, which no option states |
| kunkurcomputer-q-1209-1386-309-099 | CS 1386 q99 | 1 (O(nm)) | adding two sparse matrices kept as row-ordered triples merges the two lists in O(r_A + r_B) (O(n + m + r_A + r_B) with row headers, option 3); O(nm) is the dense algorithm, which a sparse representation exists to avoid |
| kunkurcomputer-q-1209-1388-D-093 | CS 1388 q93 | 4 | option 4 is false (A ≤p B says nothing about A ∈ NP unless B ∈ NP), but option 1 is false too: P ⊄ NP-Complete, since ∅ and Σ* are in P and are not NP-complete (and in general P ⊂ NPC would need P = NP) |
| kunkurcomputer-q-1209-1389-3077-085 | CS 1389 q85 | 3 | T(n) = Σ T(i)T(n−i), T(1)=1 is the Catalan number C(n−1): the binary trees with n−1 nodes (option 3), but also the ways to parenthesize a chain product of n matrices (option 1) |
| kunkurcomputer-q-1209-1390-372B-092 | CS 1390 q92 | 3 | O gives only upper bounds, so it cannot say when one algorithm is faster; even reading the bounds as exact times, c′n log n ≤ cn² needs log n ≤ (c/c′)n, which the threshold c/c′ in option 3 does not express |
| kunkurcomputer-q-1209-1391-368C-057 | CS 1391 q57 | 3 (۱۱) | the program's loop is `while (L!=L)`, which is never true, so nothing is printed; the intended condition (L != NULL?) cannot be read from the booklet |
| kunkurcomputer-q-1209-1392-370C-094 | CS 1392 q94 | 1 | the keyed order 2,3,4,6,5,1 is Prim's algorithm from vertex 2; Kruskal does not start from a vertex and adds edges in weight order (6–4, 2–3, 3–4, 4–5, 1–5), i.e. vertices 6,4,2,3,5,1, which is no option |
| kunkurcomputer-q-1209-1392-370C-095 | CS 1392 q95 | 2 (30) | the printed array is not a max-heap (index 10 holds 35 under index 5 = 23); deleting the max anyway (move 25 to the root, sift down past 40) leaves 25 at index 2. 30 appears nowhere in the heap |
| kunkurcomputer-q-1209-1393-370E-182 | CS 1393 q92/182 | 1 | checked node by node, options 1 and 2 are both min-max heaps (option 2 only swaps 30 and 15 between a min-level node with children 45, 50 and a childless min-level leaf); option 3 fails at 15 > 12, option 4 at 30 > 12 |
| kunkurcomputer-q-1209-1393-370E-196 | CS 1393 q196 | 2 | the booklet's own example needs two strings while only x has in-degree 0 (t has a self-loop), so option 3 is false as well as option 2; the definition of a k-formula is never given beyond the example |
| kunkurcomputer-q-1209-1393-370E-197 | CS 1393 q197 | 3 (2996) | the textbook bound for the celebrity problem is 3(n−1) = 2997 (option 4); the exact optimum is 3n − ⌊log₂ n⌋ − 3 = 2988, no option. 2996 matches neither. Re-checked 2026-10-24 |
| kunkurcomputer-q-1209-1394-371F-196 | CS 1394 q196 | 1 | with n = 3 and one leaf there are 4 binary trees (the four chains), while option 1 gives C(4,2)/3 = 2; the count is computable ((1/n)·C(n,k)·C(n,k−1)·2^(n−2k+1) trees with n nodes and k leaves), so option 4 is wrong too and no option is right. Re-checked 2026-10-24 |
| kunkurcomputer-q-1209-1398-861A-076 | CS 1398 q76 | 2 (n log n) | a bipartite graph with n/2 vertices per side can have n²/4 edges, and any MST algorithm must read them all, Ω(n²); O(n log n) holds only for sparse graphs, which the booklet does not say |
| kunkurcomputer-q-1209-1399-462F-085 | CS 1399 q85 | 1 | Floyd–Warshall is wrong on a graph with a negative cycle, so «always correct» (option 1) is false unless negative cycles are excluded; option 4 (correct on a tree) is true. With negative cycles excluded, options 1 and 4 are both true |
| kunkurcomputer-q-1209-1400-660A-068 | CS 1400 q67 | 3 (n²) | text fix applied: the bank's options were n, n², n³, n⁴; the booklet's are n, n lg n, n², n² lg n. The outer loop starts at i = 0, so `j = j + i` never advances and the inner loop never ends; with i from 1 the count is Σ n/i = Θ(n lg n), option 2, not the key |
| kunkurcomputer-q-1209-1400-660A-084 | CS 1400 q84 | 4 | option 4 is true, but so is option 3: if P ⊆ NP-Complete, any problem in P is NP-complete and NP = P (the premise is even impossible, since ∅ ∈ P is not NP-complete, which makes the implication vacuously true) |

## Computer architecture: checked against the booklet crops (2026-10-24)

| Question id | Exam | Key | Why |
|---|---|---|---|
| kunkurcomputer-q-1209-1382-b0-104 | CS 1382 q104 | 3 (009H) | with 4-byte blocks the offset is 2 bits; 888809FH ≫ 2 = 2222027H, whose set index is 027H (256 sets, or 1024 if the 1024 blocks are per way), option 4. 009H needs a 16-byte line (offset 4 bits), which the booklet does not give |
| kunkurcomputer-q-1209-1383-b0-109 | CS 1383 q109 | 2 (FEFE) | the booklet names a Pentium: from the 80286 on, `push sp` stores sp's value before the decrement (FF00), so `pop bp` gives FF00, option 1. FEFE is the 8086/8088 behaviour |
| kunkurcomputer-q-1209-1384-b0-109 | CS 1384 q109 | 1 | for a fixed cache, larger blocks first lower the miss rate (spatial locality, option 4) and only past a point raise it (fewer blocks, option 1); both options state half of the same curve |
| kunkurcomputer-q-1209-1385-b0-108 | CS 1385 q108 | 1 | a one-address machine names one explicit operand (the accumulator is implied), option 2; no instruction of such a machine has more than two operands, so option 1 is false |
| kunkurcomputer-q-1276-1387-b0-103 | IT 1387 q103 | 2 | the statement loads R1 on every negative edge of x (the else-branch never coincides with a positive edge), but the keyed circuit gates R1's load with yT, so R1 loads only when yT = 1 |
| kunkurcomputer-q-1277-1390-b1-069 | CE 1390 q69 | 4 | the bank's crop for this question shows q68 (a digital-logic hazard circuit), so the stem and its figure cannot be checked against the booklet; the crop path needs fixing first |
| kunkurcomputer-q-1277-1390-b1-070 | CE 1390 q70 | 2 (103, 11) | a horizontal microinstruction needs 100 control bits + 3 condition-select bits (six conditions + always) + 8 next-address bits = 111; with a nanomemory of the 15 distinct control words it is 4 + 3 + 8 = 15. Neither 103 nor 11 follows from the chart |
| kunkurcomputer-q-1277-1391-b1-069 | CE 1391 q69 | 4 | traced from the booklet: the right adder adds x, 2y+1 (y shifted with a 1 below it) and Cin = 1, so its Cout is 1 exactly when x + 2y + 2 ≥ 16, i.e. x > 13 − 2y; that Cout inverts B and sets the left adder's Cin, giving A − B. That is option 1, not the key |
| kunkurcomputer-q-1277-1392-b1-067 | CE 1392 q67 | 4 (169000) | the bank's crop for this question shows q66, so the text is unchecked; as the bank has it, a nanoprogrammed unit needs 2000 × 8 (nano addresses for 150 words) + 150 × 100 = 31,000 bits, which is no option |

## Artificial intelligence: checked against the booklet crops (2026-10-24)

Text fix applied: kunkurcomputer-q-1276-1402-758F-085 (IT 1402 q85) option 3 reads «به‌معنی **اثبات‌ناپذیر** بودن» in the booklet; the bank typed «اثبات‌پذیر بودن», which made option 3 true too.

| Question id | Exam | Key | Why |
|---|---|---|---|
| kunkurcomputer-q-1276-1402-758F-083 | IT 1402 q83 | 3 | on a finite state graph option 4 is true as well: A* stores at most every node once, so its memory is linear (polynomial) in the number of nodes; option 3 is true too (graph search on a finite graph terminates) |
| kunkurcomputer-q-1276-1402-758F-086 | IT 1402 q86 | 2 | 429 fits depth 4 only if every expanded node adds 5 new nodes (tree search, the parent re-added): 125 + 4·76 = 429. With graph search the parent is not re-added (4 new per node: 5, 20, 80, 320, …) and no frontier reaches 429 (option 4) |
| kunkurcomputer-q-1276-1403-257C-085 | IT 1403 q85 | 3 (۲) | with the vacuum world's usual actions (move to each neighbouring room plus Suck) each state has 3 successors (b = 3, option 2); the key counts the two moves only |
| kunkurcomputer-q-1277-1389-b2-059-8e54dd | CE 1389 q59 | 3 | traced: options 2 and 3 prune nothing, and neither does the tree as printed (MIN values 1, 2 with leaves never ≤ α before the last child), so options 2, 3 and 4 are all right |

## Questions without a key in the source bank (2026-10-24)

The owner's bank has no key for these reviewed questions, so they stay in the review queue. Where the answer is certain, solutions.mjs now carries an authored key (`ourKey`, shown as «پاسخ تألیفی»). These could not be given one:

| Question id | Exam | Why no authored key |
|---|---|---|
| kunkurcomputer-q-1209-1380-b0-043 | CS 1380 q43 | the program ends the string with `S[i]='\0'`; i is 0 after the loop, so S[0] is cleared and nothing is printed. The intended answer (S[k]) would be AF3, option 2 |
| kunkurcomputer-q-1209-1380-b0-057 | CS 1380 q57 | the bank's crop is booklet q55 (tree depths); the bank's text (growth rates) is not on it, so the question cannot be checked. As typed, options 1 and 4 are both true (Σk^n ≤ n^n·e/(e−1)) |
| kunkurcomputer-q-1209-1380-b0-069 | CS 1380 q69 | «maximum speed-up» is 4× for work that does not use the bus, while the bus bandwidth is unchanged (5 MHz × 32 = 20 MHz × 8); the booklet does not say which it means |
| kunkurcomputer-q-1209-1380-b0-095 | CS 1380 q95 | eigenvalues in reciprocal pairs give det A = 1 = det A⁻¹ (option 1) and the same eigenvalue set for A and A⁻¹ (option 3); two options are right and option 4 includes the false option 2 |
| kunkurcomputer-q-1209-1380-b0-101 | CS 1380 q101 | a lone non-accepting start state with no transitions accepts the empty language (option 1), but with no transitions defined it is also a valid NFA (option 4) |
| kunkurcomputer-q-1209-1380-b0-109 | CS 1380 q109 | four hand-drawn DFAs against a subset construction; left for a careful pass with the owner's own figure reading |
| kunkurcomputer-q-1209-1380-b0-110 | CS 1380 q110 | one edge from the start state to the middle state carries no readable label on the scan, so the language cannot be fixed |
| kunkurcomputer-q-1209-1380-b0-120 | CS 1380 q120 | the options about `this` are matters of wording (whether the object's own name could be used instead); none is definitely right |
| kunkurcomputer-q-1209-1381-b0-061 | CS 1381 q61 | two options are not tautologies: option 2 fails at A=F, B=T and option 3 fails at A=T, B=F |
| kunkurcomputer-q-1209-1381-b0-074 | CS 1381 q74 | the second loop ends in `;` and the next line uses i outside its scope; the code does not compile (with old scope rules it writes s[4], the terminator, and prints garbage) |
| kunkurcomputer-q-1209-1381-b0-078 | CS 1381 q78 | the loops run 3·n(n−1)/2 = Θ(n²) times, but the options use little o, under which only o(n³) is true; big O would make option 4 right |
| kunkurcomputer-q-1209-1381-b0-085 | CS 1381 q85 | the table gives Q⁺ = x̄ȳ + x̄yQ̄ + xQ; no option matches (option 4 gives 0 at XY=11, Q=1 where the table keeps Q=1; options 1–3 fail at XY=01 or 00) |
| kunkurcomputer-q-1209-1381-b0-096 | CS 1381 q96 | a 2575-byte block at 125 bytes/inch is 20.6 inches; with 7.5-inch gaps the use is 20.6/28.1 ≈ 73%, which is no option, and «رکورد ۱ اینچ» is not defined |
| kunkurcomputer-q-1209-1381-b0-104 | CS 1381 q104 | Θ(n log n) by sorting B and searching (option 1) in the comparison model, but O(n) expected with hashing (option 2); the booklet does not fix the model |
| kunkurcomputer-q-1209-1381-b0-110 | CS 1381 q110 | options 1 (Σi² = O(n³)) and 4 (n²/log n = O(n²)) are both true |
| kunkurcomputer-q-1209-1381-b0-136 | CS 1381 q136 | run step by step on baba²ba³, the machine halts when q2 reads b (no move defined) with b⁵ on the tape, which is no option |
| kunkurcomputer-q-1209-1381-b0-147 | CS 1381 q147 | «no side effects» (2) is the defining property, but «no loops» (3) is also usually said of pure functional languages, and «all three» depends on reading (1); not certain |
| kunkurcomputer-q-1209-1381-b0-148 | CS 1381 q148 | single-assignment variables: none of the four claims is clearly what the booklet wants (programming and recursion are possible; «most variables on the stack» is a reading of one design) |
| kunkurcomputer-q-1209-1381-b0-149 | CS 1381 q149 | whether «always» (2) or «only some programs» (4) is meant for side-effect-free procedural code is a matter of reading |
| kunkurcomputer-q-1209-1381-b0-150 | CS 1381 q150 | interpreted languages are both more flexible (1) and usually slower (4); two options are right |
| kunkurcomputer-q-1209-1381-b0-156 | CS 1381 q156 | the grammar gives aᵏbᵏ and aᵏb²ᵏ only for k ≥ 2 (ab and abb are not generated); option 3 says k ≥ 1, the nearest option but not exact |
| kunkurcomputer-q-1209-1381-b0-157 | CS 1381 q157 | the bank's crop is booklet q155 (an identifier grammar), so the text cannot be checked; as typed, all four statements are true and there is no false option |
| kunkurcomputer-q-1209-1383-b0-077 | CS 1383 q77 | sumsqr(x++, y++) expands to x++*x++ + y++*y++, which modifies x and y twice without a sequence point: undefined behaviour in C, no single output |
| kunkurcomputer-q-1209-1383-b0-082 | CS 1383 q82 | Squr(Max(C, A++)) repeats A++ in both factors (and the Squr macro's parentheses do not balance as printed); undefined behaviour |
| kunkurcomputer-q-1209-1383-b0-084 | CS 1383 q84 | `y == y++` and `y == ++y` read and modify y without a sequence point; undefined behaviour |
| kunkurcomputer-q-1209-1383-b0-129 | CS 1383 q129 | a triangular orthogonal matrix is diagonal with entries ±1, so its trace can be any of −n, −n+2, …, n; it is not determined |
| kunkurcomputer-q-1209-1383-b0-138 | CS 1383 q138 | f(1)=1, f(2)=2²=4, f(3)=3^(3^3)=3²⁷; no option has 3²⁷ |
| kunkurcomputer-q-1209-1384-b0-052 | CS 1384 q52 | the condition Y = 2 lies outside the density's support (0 < x < y < 1), so P(X < 1/2 \| Y = 2) is undefined |
| kunkurcomputer-q-1209-1385-b0-062 | CS 1385 q62 | the loop condition is `while (m == 1)`, so the body runs once and the function returns 0 for (42, 13); the intended Russian-peasant loop (m ≥ 1) would give 546, option 3 |

## Databases: checked against the booklet crops (2026-10-24)

| Question id | Exam | Key | Why |
|---|---|---|---|
| kunkurcomputer-q-1276-1402-758F-076 | IT 1402 q76 | 2 (three true) | only (الف) is always true: (ب) fails when the whole schema is the only key (one superkey, one candidate key), (ج) constraints are DDL, (د) a view on B alone can have more rows (a self-join of B), so the count is 1, option 4 |
| kunkurcomputer-q-1276-1403-257C-078 | IT 1403 q78 | 4 | under a RESTRICT rule both deleting a referenced customer (option 4) and updating a referenced CustomerID (option 3) are refused; two options are right |
| kunkurcomputer-q-1277-1391-b2-105 | CE 1391 q105 | 1 (only 1NF) | with AB→CD, EF→GH, GH→AB the only key is EF, and neither E nor F alone determines anything, so the relation is in 2NF (GH→AB is transitive, so not 3NF); «only 1NF» understates it and no option says 2NF |

## Operating systems: checked against the booklet crops (2026-10-24)

| Question id | Exam | Key | Why |
|---|---|---|---|
| kunkurcomputer-q-1276-1401-459C-096 | IT 1401 q96 | 1 (17) | round robin with q = 4 and a 1 ms switch gives an average wait of 11 (new arrival queued before the preempted process; 9.75 the other way, 12 with a switch before the first run); no option is near any of these |
| kunkurcomputer-q-1276-1401-459C-100 | IT 1401 q100 | 1 | «static/dynamic sparsity» are one textbook's terms; pure demand paging relies on both (a process needs little of its image at load and little in each interval), so the choice between options 1, 2 and 3 is a matter of that book's wording |

## Computer networks: checked against the booklet crops (2026-10-24)

| Question id | Exam | Key | Why |
|---|---|---|---|
| kunkurcomputer-q-1276-1401-459C-059 | IT 1401 q59 | 1 | bind((210.17.0.5, 1200)) is the server's own address, so the keyed option's «requests from source 210.17.0.5» is wrong; option 2 describes the socket correctly but calls it the client's. No option is exact |
| kunkurcomputer-q-1276-1402-758F-050 | IT 1402 q50 | 3 | a fabric slower than the slowest output link (option 3) keeps output queues empty, but so does each output serving a single input (option 1) when links have equal rates; two options can be right |
| kunkurcomputer-q-1276-1402-758F-053 | IT 1402 q53 | 1 | the average throughput of a long transfer is set by the bottleneck link on the path (option 2); the inverse RTT (key) bounds a single window per round trip but is not «the main factor» the booklet asks for |

## Digital logic (CE 1406 subjects): checked against the booklet crops (2026-10-24)

| Question id | Exam | Key | Why |
|---|---|---|---|
| kunkurcomputer-q-1277-1391-b1-059 | CE 1391 q59 | 1 | read from the diagram: 00→(0)00,(1)01; 01→(0)10,(1)11; 10→(0)11,(1)00; 11→(0)11,(1)00, which gives D1 = q̄1q0 + q1ā and D0 = q1ā + q̄1a, option 4. The keyed D1 = q1q̄0 + q̄1a sends 00 with a = 1 to 11, against the diagram |
| kunkurcomputer-q-1277-1391-b1-061 | CE 1391 q61 | 4 | a full adder is self-dual (inverting all three inputs inverts both outputs), so the alternating inverters cancel and the circuit computes a + b̄ + 1 = a − b in two's complement, option 1 |
| kunkurcomputer-q-1277-1391-b1-062 | CE 1391 q62 | 1 | traced from the booklet: I0 = (b⊙d) + b̄c, I1 = (b⊙d) + bc̄, select a, which gives Σ(0,2,3,5,7,8,10,12,13,15), option 4 |
| kunkurcomputer-q-1277-1391-b1-063 | CE 1391 q63 | 4 | with T_C = Q_A + Q̄_C, D_B = Q_C, T_A = Q_B from 000 the counter runs 0, 1, 3, 7, 2, 5, 6, 1 (option 1), not 0, 2, 4, 6, … |
| kunkurcomputer-q-1276-1388-C-069 | IT 1388 q69 | 2 | computed from the four tables: net3 4 via D, net6 4 via B, net7 3 via C, net8 4 via D. Option 2 is the only table with all eight routes, but it prints net7's next hop as B (B never advertised net7; C did), so no option is exactly right |
| kunkurcomputer-q-1277-1393-b2-078 | CE 1393 q78 | 2 | the three series pass NMOS (gates c, d, a) all take external gate signals, so a high level loses one threshold only: y reaches V_DD − V_tn; with a = 1, c = d = 1 and b = 0 the NMOS chain passes a full 0. The swing is 0 to V_DD − V_tn, option 1; V_DD − 2V_tn would need one transistor's output to drive another's gate |

Text fix (2026-10-24): kunkurcomputer-q-1277-1394-b1-047 (CE 1394 q47, untagged, added by us): the booklet's array is ⟨3,1,2,4,5,8,7,6,9⟩; the bank typed (2,1,3,4,5,8,7,6,9).

## Wrong official keys settled (2026-11-11; owner chose both groups, 2026-10-30)

Every question of wrong-keys-review.md was checked again against its booklet crop and solved again. Group A
questions now carry our answer as the key (key-fixes.mjs `ours: true`, shown as «پاسخ کنکور کامپیوتر») and a
solution that names the official key and why it fails; group B questions carry `noCorrectOption` (scored for
nobody). Changes found on this pass:

- kunkurcomputer-q-1209-1403-259A-089 (CS 1403 q89): the booklet's α is 000011 (four zeros); the bank typed
  00011. With the booklet's string the PDA accepts α, so the official key (option 1) is right. Text fixed; it
  is solved with the official key and left out of the wrong-key list.
- kunkurcomputer-q-1209-1392-370C-060 (CS 1392 q60): option 3 is «n%=p» in the booklet (printed «n٪=p»); the
  bank typed n/=p. Still no option fixes the program (group B).
- kunkurcomputer-q-2312-1395-b0-005 (PhD 2312 1395 q5): «یک بال از T» → «یک یال از T».
- kunkurcomputer-q-1277-1395-b1-042 (CE 1395 q42): option 1 is ۱۳ in the booklet; the bank typed 12.
- kunkurcomputer-q-1276-1394-351C-091 (IT 1394 q91): the program is typed as one code block; its crop, which
  only repeated it, is dropped. The crops of IT 1391 q79 and PhD 2247 1402 q9 are dropped for the same reason.
- PhD 2356 1400 q10 and PhD 2247 1402 q9 moved from group B to group A: option 1 of 2356 1400 q10 is «۰» (no
  statement true, which is our answer), and option 3 of 2247 1402 q9 is «n, n» (both problems have expected
  O(n) algorithms).
- CS 1396 q217 and CS 1393 q212 are the second copies of q118 and q117 (duplicate-copies.json); the kept
  copies carry the fix.

## Last package leftovers (2026-11-11)

Solved: CE 1390 q69, CE 1392 q51, CE 1402 q68/q70/q71/q72/q74, PhD 2355 1401 q6, 2355 1402 q2/q10, 2354 1404 q37
(initial keys our solutions reach now stand). Text fix: IT 1405 q43 option 1 is ۱٫۲ (the bank typed ۱/۲).
Left unsolved, with reasons:

| Question id | Exam | Key | Why |
|---|---|---|---|
| kunkurcomputer-q-1277-1391-b2-120 | CE 1391 q120 | 4 | a follows from KB2 too (entailment is monotonic), so options 2, 3 and 4 are all true |
| kunkurcomputer-q-1277-1392-b1-067 | CE 1392 q67 | 4 | the nano scheme needs 2000 x 8 + 150 x 100 = 31000 bits; no reading gives any option |
| kunkurcomputer-q-2247-1404-b0-040 | PhD 2247 1404 q40 | 1 | option 1 prints «f, i ≠ 1» (meant i = 1) and contradicts its own second line; misprint |
| kunkurcomputer-q-1276-1405-254A-043 | IT 1405 q43 | 1 | the stated assumption does not fix the node count of B without A's pruning rate |

## Specialized-course leftovers (2026-11-11, second pass)

- CE 1390 q67: the bank showed q66's circuit; the multiplexer is now cut from the booklet page (text-fixes.mjs).
- Our key (official key wrong, answer among the options): CS 1405 q63 (O(1), key O(n)), IT 1404 q83 (false/true),
  IT 1405 q39 (O(m·n)), CS 1391 q92 (greedy; all items fit), CS 1393 q101 (k-core in O(n²)).
- No correct option: CS 1387 q87 (20 BSTs of exactly 4 levels), CS 1405 q74 (optimal 3-way merge 241),
  CS 1404 q73 (path failure is 1-(1-p)(1-q)), CS 1395 q112 (every grammar derives λ), CS 1394 q111 (S arbitrary).
- Left unsolved: CE 1391 q68 (instruction count depends on unstated format choices).

## CS «اصول سیستم‌های کامپیوتری» 1386-1392 (2026-11-11)

The bank had this section set aside (architecture, operating systems, logic). Checked against the crops, tagged and solved.
- Our key (official key wrong): CS 1386 q108 (a page fault means the page is not in main memory; key 1 says cache).
- Text: CS 1387 q97, q98, q106, q107 options typed from the booklet (the bank ran them into the stem).
- Not added (skip.txt): CS 1387 q96 (B's hit time misprinted; no option fits 1.2 ns), q101 (key says right shift halves
  only powers of two; it halves every even number), q108 (tag 13 or 19 bits depending on physical or virtual cache).
- CS 1388: 13 added; not added q102 (doubtful key on polling), q109 (core clock not derivable from the bus rate).
- CS 1389: 10 added. Text from the booklet: q96 options (digits came out reversed), q98 excess-64 formula, q103-q107
  (run together into q102's record), q109 «۱۰٪ store» (bank: ۱۵٪, which made the shares sum to 105%).
  Not added: q97 and q99 (no option fits), q102 (options 2 and 4 both true), q106 (key O(N²) unfounded), q108 (vague).
- CS 1390 (372B): 12 added. Text from the booklet: q96 cycle list, q101/q104/q105/q110 options, q102 stem and circuit
  (cut from the page: outputs/source_fidelity/assets/cs_ours/cs1390_q102_decoder.png), q107 options 2 and 3 swapped.
  Not added: q97 (finitely many floats between 255 and 256; key says infinitely many), q99 (options 1 and 2 both
  false), q108 (key -128..+126 fits no reading of an 8-bit displacement).
- CS 1391 (368C): 14 added; nearly every stem/option list retyped from the booklet (fullStem in text-fixes.mjs; q102's
  «۲۵۰ ثانیه» is ۲۵۰ nanoseconds in the booklet). Not added: q103 (option 2 true as worded too).
- CS 1392 (370C): 12 added; q99/q101/q107/q109 retyped, q100-q102 numbers and formulas, q96/q105 option 4.
  Not added: q103 (doubtful key), q104 (vague), q110 (key calls FP addition non-commutative; no false option).

## CE 1385-1388 specialized sections (2026-11-13)

The bank had these older combined sections set aside («دروس تخصصی مشترک/معماری/نرم‌افزار/هوش مصنوعی»). Only the
1406-package courses are taken (DSA, automata, logic, architecture, OS, AI); circuits, VLSI, data communication,
compilers, programming languages and databases stay out.
- CE 1385 shared section (booklet 2): 19 added. Drawings cut from the page for q60 (DFA) and q67 (D flip-flop);
  q61/q74/q75/q77/q78 retyped; q55/q79 tables typed as tables; q79 options 3 and 4 were swapped.
  Our key: q77 (150 frames still leave a safe order; the key says 50).
  Not added: q50/q64/q65 (deleted in the final key), q56 (two nonregular options), q62/q66/q72/q76 (drawing or
  subscripts unreadable), q69 (gate model unstated), q70 (no option fits), q71 (opcode layout unstated).
- CE 1385 software section (booklet 1), algorithms part: 5 added (q38, q39, q41, q43, q44; options and q44's program
  typed from the booklet; q44's sums are printed with index i but run over l). Not added: q40 (the graph has no cycle;
  key unexplained), q42 (options are star drawings, not cut yet).
- CE 1385 AI section (booklet 2, Saturday-morning session): 14 added (DSA q59-65, AI q68-75). Its numbers overlap the
  shared section's in the same booklet, so build.mjs labels it b2h (CE 1385-1388 only). q71's options were out of
  order in the bank (booklet order restored). Our key: q60 (bit flips sum to Σ n/2^(i-1); key Θ(n²)).
  Not added: q61 (cross edges, graph type unstated), q66 (switching-network drawing), q67 (probability, out of scope).
- CE 1386 shared section (booklet 2): 24 added. Retyped from the booklet: mid-sentence breaks, q52/q54 programs (q54's
  four algorithms go in the stem), q61's grammar (missing in the bank), options of q55/q63/q65/q72, q73 «8×8» and
  option 2, q78 powers of two; q63's circuit cut from the page (its drawn pulses written as text).
  Not added: q56 (doubtful), q66/q67 (drawn options, not cut yet), q70 (dense drawing, pending), q71 (option 4 drops
  the 2^9 term), q76 (deleted in the final key).
- CE 1387 shared section (booklet 2): 20 added. Retyped: q63 languages, q64 equations (bars lost), options of
  q68/q70-q73, q73 powers of two, q77-q79 stray numbers, q79's program. Our key: q57 (leaves ≤ n^h; key log_h k).
  q71 keeps both accepted options (1 and 4). Not added: q51/q53/q65/q67/q74/q76/q80 (deleted in the final key),
  q62 (doubtful for arbitrary α, γ), q66 (gate inputs unreadable), q75 (dense drawing, pending).
- CE 1387 software section (booklet 1), algorithms: 5 added (q32-q36; q34 subscripts, q36 matrix typed as a table).
  Not added: q31 (deleted in the final key).
- CE 1387 AI section (booklet 2, b2h): 12 added (DSA q48-q53, AI q54-q60). q48's table and q53's program typed;
  q48 keeps both accepted options (1 and 3). Our key: q51 (T(2n)=T(n)+2; key T(3n/2)+2).
  Not added: q57 (SMA* below RBFS in memory is doubtful).
- CE 1388 software section (booklet 1), algorithms: 5 added (q32-q36). The bank's q32 record held q33's text; q32 is
  typed from the booklet. Not added: q31 (heapsort claim doubtful).
- CE 1388 AI section (booklet 2, b2h): 12 added (DSA q48-q53, AI q55-q60). Our keys: q52 (O(e+n); key O(n²)) and q53
  (statement 3 is the false one; key 1). Not added: q54 (A* trace gives option 1; key 4).
- CE 1388 shared section: the bank has no key for it (only q60); not started.
- CE 1388 shared section (booklet 2): the bank has no key for it (only q60). 18 added with our own worked answers
  (ourKey, shown as «پاسخ کنکور کامپیوتر»); q60 keeps its official key, which our solution matches. Every stem and
  option set typed from the booklet. Not added: q56 (deleted), q58/q59 (no option or ambiguous), q66-q69/q72/q74-q76/q80
  (drawings, unstated assumptions or not worked through yet).
- CE 1388 shared section q74 and q80 added later (ourKey 3 and 4); 20 added in that section in all.
