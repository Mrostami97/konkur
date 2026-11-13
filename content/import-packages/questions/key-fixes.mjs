// Keys the bank took from the wrong sheet. build.mjs checks that the bank still holds `from`
// (so a later bank fix is noticed) and uses `to` instead.
//
// CE 1391 (1277, booklet b1): the bank follows «کلید نهایی 91», whose cells for q55, q59, q61, q62,
// q63 and q69 swap options 1 and 4 against the booklet-A initial key. Worked solutions of all six
// reach the initial key's option, so that one stands (owner approved, 2026-10-29). It is printed as
// an initial key, and settles once our solution reaches it.
export const KEY_FIXES = new Map(
  Object.entries({
    "kunkurcomputer-q-1277-1391-b1-055": { from: 4, to: 1, initial: true },
    "kunkurcomputer-q-1277-1391-b1-059": { from: 1, to: 4, initial: true },
    "kunkurcomputer-q-1277-1391-b1-061": { from: 4, to: 1, initial: true },
    "kunkurcomputer-q-1277-1391-b1-062": { from: 1, to: 4, initial: true },
    "kunkurcomputer-q-1277-1391-b1-063": { from: 4, to: 1, initial: true },
    "kunkurcomputer-q-1277-1391-b1-069": { from: 4, to: 1, initial: true },
    // Official keys our worked solutions show to be wrong (content/import-packages/wrong-keys-review.md,
    // group A; owner, 2026-10-30): our answer is the key, shown as «پاسخ کنکور کامپیوتر», and the solution
    // names the official key and why it fails.
    "kunkurcomputer-q-1277-1390-b2-049": { from: 3, to: 1, ours: true },
    "kunkurcomputer-q-1276-1404-457C-032": { from: 3, to: 4, ours: true },
    "kunkurcomputer-q-1209-1403-259A-084": { from: 1, to: 3, ours: true },
    // CS 1386 q108: a page fault means the page is not in main memory; the key says cache.
    "kunkurcomputer-q-1209-1386-309-108": { from: 1, to: 3, ours: true },
    // CE 1385 q77: with 250 free frames, 150 for process 4 still leaves a safe order (P2, P3, P1, P4); the key says 50.
    "kunkurcomputer-q-1277-1385-b2-077": { from: 1, to: 2, ours: true },
    // CE 1385 AI section q60: bit i of a k-bit counter flips 2^k/2^(i-1) times over 2^k increments; the key says Θ(n²).
    "kunkurcomputer-q-1277-1385-b2h-060": { from: 2, to: 3, ours: true },
    // CE 1387 q57: an n-ary tree of height h has at most n^h leaves; the key's log_h k is no upper bound.
    "kunkurcomputer-q-1277-1387-b2-057": { from: 3, to: 2, ours: true },
    // CE 1387 AI section q51: comparing the two medians drops n of the 2n numbers with 2 reads, T(2n)=T(n)+2; the key says T(3n/2)+2.
    "kunkurcomputer-q-1277-1387-b2h-051": { from: 4, to: 1, ours: true },
    // CE 1388 AI section q52: a unicyclic graph's MST drops the heaviest edge of its one cycle, O(e+n); the key says O(n²).
    "kunkurcomputer-q-1277-1388-b2h-052": { from: 1, to: 2, ours: true },
    // CE 1388 AI section q53: statements 1, 2 and 4 hold for BFS of a directed graph; the false one is 3, not 1.
    "kunkurcomputer-q-1277-1388-b2h-053": { from: 1, to: 3, ours: true },
    "kunkurcomputer-q-1209-1403-259A-090": { from: 1, to: 4, ours: true },
    "kunkurcomputer-q-1209-1396-265A-197": { from: 1, to: 3, ours: true },
    "kunkurcomputer-q-1209-1396-265A-118": { from: 2, to: 4, ours: true },
    "kunkurcomputer-q-1209-1393-370E-117": { from: 4, to: 2, ours: true },
    "kunkurcomputer-q-1209-1394-371F-112": { from: 1, to: 4, ours: true },
    "kunkurcomputer-q-1209-1387-b0-058": { from: 4, to: 3, ours: true },
    "kunkurcomputer-q-1209-1388-D-062": { from: 1, to: 2, ours: true },
    "kunkurcomputer-q-1209-1384-b0-062": { from: 2, to: 3, ours: true },
    "kunkurcomputer-q-1209-1386-309-091": { from: 3, to: 1, ours: true },
    "kunkurcomputer-q-1209-1386-309-099": { from: 1, to: 3, ours: true },
    "kunkurcomputer-q-1209-1389-3077-058": { from: 4, to: 2, ours: true },
    "kunkurcomputer-q-1209-1397-262F-076": { from: 3, to: 4, ours: true },
    "kunkurcomputer-q-1209-1401-461E-076": { from: 2, to: 1, ours: true },
    "kunkurcomputer-q-1209-1405-257A-079": { from: 3, to: 4, ours: true },
    "kunkurcomputer-q-2356-1398-b0-006": { from: 2, to: 4, ours: true },
    "kunkurcomputer-q-1209-1383-b0-109": { from: 2, to: 1, ours: true },
    "kunkurcomputer-q-1209-1404-460C-088": { from: 3, to: 2, ours: true },
    "kunkurcomputer-q-1209-1405-257A-082": { from: 4, to: 2, ours: true },
    "kunkurcomputer-q-1209-1405-257A-086": { from: 1, to: 3, ours: true },
    "kunkurcomputer-q-1209-1387-b0-117": { from: 1, to: 2, ours: true },
    "kunkurcomputer-q-2355-1397-b0-016": { from: 4, to: 2, ours: true },
    "kunkurcomputer-q-2355-1397-b0-018": { from: 1, to: 3, ours: true },
    "kunkurcomputer-q-2355-1397-b0-020": { from: 1, to: 4, ours: true },
    "kunkurcomputer-q-2312-1395-b0-005": { from: 3, to: 2, ours: true },
    "kunkurcomputer-q-2312-1395-b0-018": { from: 2, to: 4, ours: true },
    "kunkurcomputer-q-1276-1400-658A-042": { from: 2, to: 3, ours: true },
    "kunkurcomputer-q-1276-1397-260E-046": { from: 2, to: 3, ours: true },
    "kunkurcomputer-q-1276-1396-259C-094": { from: 1, to: 2, ours: true },
    "kunkurcomputer-q-1276-1394-351C-091": { from: 4, to: 2, ours: true },
    "kunkurcomputer-q-1276-1392-350D-047": { from: 3, to: 1, ours: true },
    "kunkurcomputer-q-1276-1390-351B-074": { from: 2, to: 1, ours: true },
    "kunkurcomputer-q-1276-1389-3057A-093": { from: 4, to: 1, ours: true },
    "kunkurcomputer-q-1276-1387-b0-088": { from: 1, to: 2, ours: true },
    "kunkurcomputer-q-1276-1387-b0-091": { from: 3, to: 4, ours: true },
    "kunkurcomputer-q-2358-1405-b0-010": { from: 2, to: 3, ours: true },
    "kunkurcomputer-q-2247-1405-b0-040": { from: 3, to: 4, ours: true },
    "kunkurcomputer-q-2247-1403-b0-002": { from: 3, to: 4, ours: true },
    "kunkurcomputer-q-2247-1402-b0-006": { from: 2, to: 1, ours: true },
    "kunkurcomputer-q-2247-1401-b0-041": { from: 2, to: 4, ours: true },
    "kunkurcomputer-q-2247-1400-b0-007": { from: 2, to: 3, ours: true },
    "kunkurcomputer-q-2246-1393-b0-033": { from: 3, to: 1, ours: true },
    "kunkurcomputer-q-1276-1392-350D-104": { from: 1, to: 2, ours: true },
    "kunkurcomputer-q-1276-1390-351B-089": { from: 1, to: 3, ours: true },
    "kunkurcomputer-q-1277-1395-b1-042": { from: 1, to: 3, ours: true },
    "kunkurcomputer-q-1276-1396-259C-033": { from: 1, to: 3, ours: true },
    "kunkurcomputer-q-2356-1400-b0-010": { from: 2, to: 1, ours: true },
    "kunkurcomputer-q-2247-1402-b0-009": { from: 1, to: 3, ours: true },
    "kunkurcomputer-q-1209-1405-257A-063": { from: 2, to: 1, ours: true },
    "kunkurcomputer-q-1276-1404-457C-083": { from: 4, to: 2, ours: true },
    "kunkurcomputer-q-1276-1405-254A-039": { from: 2, to: 4, ours: true },
    "kunkurcomputer-q-1209-1391-368C-092": { from: 1, to: 4, ours: true },
    "kunkurcomputer-q-1209-1393-370E-101": { from: 4, to: 2, ours: true },
  }),
);
