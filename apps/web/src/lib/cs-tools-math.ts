/**
 * Pure, deterministic engineering calculation utilities for /cs-tools:
 * 1. Multi-base integer conversion + 1's/2's complement (8 & 16-bit)
 * 2. Exact IEEE-754 32-bit Single Precision breakdown via DataView
 * 3. IPv4 Subnetting & CIDR calculator + subnet split preview
 * 4. Quine-McCluskey Karnaugh Map (3 & 4 variable) SOP minimizer
 */

export interface BaseConversionResult {
  readonly valid: boolean;
  readonly error?: string;
  readonly decimal: number;
  readonly bin: string;
  readonly oct: string;
  readonly dec: string;
  readonly hex: string;
  readonly ones8: string;
  readonly twos8: string;
  readonly twos16: string;
  readonly overflow8: boolean;
  readonly overflow16: boolean;
}

export function convertIntegerBase(rawInput: string, fromBase: 2 | 8 | 10 | 16): BaseConversionResult {
  const cleaned = rawInput.trim().replace(/[\s_]/g, "").toUpperCase();
  if (!cleaned) {
    return {
      valid: false,
      error: "لطفاً یک عدد صحیح وارد کن.",
      decimal: 0,
      bin: "",
      oct: "",
      dec: "",
      hex: "",
      ones8: "",
      twos8: "",
      twos16: "",
      overflow8: false,
      overflow16: false,
    };
  }
  const neg = cleaned.startsWith("-");
  const digits = neg ? cleaned.slice(1) : cleaned.startsWith("+") ? cleaned.slice(1) : cleaned;
  const regexByBase: Record<2 | 8 | 10 | 16, RegExp> = {
    2: /^[01]+$/,
    8: /^[0-7]+$/,
    10: /^[0-9]+$/,
    16: /^[0-9A-F]+$/,
  };
  if (!digits || !regexByBase[fromBase].test(digits)) {
    return {
      valid: false,
      error: `ارقام واردشده برای مبنای ${fromBase} معتبر نیستند.`,
      decimal: 0,
      bin: "",
      oct: "",
      dec: "",
      hex: "",
      ones8: "",
      twos8: "",
      twos16: "",
      overflow8: false,
      overflow16: false,
    };
  }
  const absVal = Number.parseInt(digits, fromBase);
  if (!Number.isSafeInteger(absVal) || absVal > 2_147_483_647) {
    return {
      valid: false,
      error: "عدد خارج از بازهٔ ۳۲ بیتی امن است.",
      decimal: 0,
      bin: "",
      oct: "",
      dec: "",
      hex: "",
      ones8: "",
      twos8: "",
      twos16: "",
      overflow8: true,
      overflow16: true,
    };
  }
  const val = neg ? -absVal : absVal;
  const signPrefix = val < 0 ? "-" : "";
  const mag = Math.abs(val);

  const overflow8 = val < -128 || val > 127;
  const overflow16 = val < -32768 || val > 32767;
  const twos8 = ((val & 0xff) >>> 0).toString(2).padStart(8, "0");
  const ones8 =
    val >= 0
      ? (val & 0xff).toString(2).padStart(8, "0")
      : ((~mag) & 0xff).toString(2).padStart(8, "0");
  const twos16 = ((val & 0xffff) >>> 0).toString(2).padStart(16, "0");

  return {
    valid: true,
    decimal: val,
    bin: signPrefix + mag.toString(2),
    oct: signPrefix + mag.toString(8),
    dec: String(val),
    hex: signPrefix + mag.toString(16).toUpperCase(),
    ones8: `${ones8.slice(0, 4)} ${ones8.slice(4)}`,
    twos8: `${twos8.slice(0, 4)} ${twos8.slice(4)}`,
    twos16: `${twos16.slice(0, 4)} ${twos16.slice(4, 8)} ${twos16.slice(8, 12)} ${twos16.slice(12)}`,
    overflow8,
    overflow16,
  };
}

export interface Ieee754Result {
  readonly valid: boolean;
  readonly signBit: string;
  readonly exponentBits: string;
  readonly mantissaBits: string;
  readonly biasedExponent: number;
  readonly actualExponent: number;
  readonly hex: string;
  readonly fullBits: string;
  readonly storedValue: number;
  readonly roundingError: number;
  readonly specialKind: "normal" | "subnormal" | "zero" | "infinity" | "nan";
}

export function encodeIeee754Single(value: number): Ieee754Result {
  const buf = new ArrayBuffer(4);
  const view = new DataView(buf);
  view.setFloat32(0, value, false);
  const uint = view.getUint32(0, false);
  const storedValue = view.getFloat32(0, false);
  const fullBits = uint.toString(2).padStart(32, "0");
  const signBit = fullBits.slice(0, 1);
  const exponentBits = fullBits.slice(1, 9);
  const mantissaBits = fullBits.slice(9, 32);
  const biasedExponent = Number.parseInt(exponentBits, 2);
  const mantissaInt = Number.parseInt(mantissaBits, 2);

  let specialKind: Ieee754Result["specialKind"] = "normal";
  let actualExponent = biasedExponent - 127;
  if (biasedExponent === 255) {
    specialKind = mantissaInt === 0 ? "infinity" : "nan";
  } else if (biasedExponent === 0) {
    specialKind = mantissaInt === 0 ? "zero" : "subnormal";
    actualExponent = -126;
  }

  return {
    valid: Number.isFinite(value),
    signBit,
    exponentBits,
    mantissaBits,
    biasedExponent,
    actualExponent,
    hex: `0x${uint.toString(16).toUpperCase().padStart(8, "0")}`,
    fullBits,
    storedValue,
    roundingError: Number.isFinite(value) ? Math.abs(value - storedValue) : 0,
    specialKind,
  };
}

export interface SubnetPreviewRow {
  readonly index: number;
  readonly network: string;
  readonly range: string;
  readonly broadcast: string;
}

export interface Ipv4SubnetResult {
  readonly valid: boolean;
  readonly error?: string;
  readonly ip: string;
  readonly prefix: number;
  readonly mask: string;
  readonly maskBinary: string;
  readonly wildcard: string;
  readonly network: string;
  readonly broadcast: string;
  readonly firstHost: string;
  readonly lastHost: string;
  readonly totalAddresses: number;
  readonly usableHosts: number;
  readonly ipClass: string;
  readonly scope: string;
  readonly splitSubnets: readonly SubnetPreviewRow[];
}

function ipToUint32(ip: string): number | null {
  const parts = ip.trim().split(".");
  if (parts.length !== 4) return null;
  let acc = 0;
  for (const part of parts) {
    if (!/^\d+$/.test(part)) return null;
    const n = Number(part);
    if (n < 0 || n > 255) return null;
    acc = (acc * 256) + n;
  }
  return acc >>> 0;
}

function uint32ToIp(n: number): string {
  const u = n >>> 0;
  return [(u >>> 24) & 255, (u >>> 16) & 255, (u >>> 8) & 255, u & 255].join(".");
}

function uint32ToBinaryDotted(n: number): string {
  const u = n >>> 0;
  return [(u >>> 24) & 255, (u >>> 16) & 255, (u >>> 8) & 255, u & 255]
    .map((b) => b.toString(2).padStart(8, "0"))
    .join(".");
}

export function calculateIpv4Subnet(ipRaw: string, prefixRaw: number): Ipv4SubnetResult {
  const ipNum = ipToUint32(ipRaw);
  const prefix = Math.min(32, Math.max(0, Math.round(prefixRaw)));
  if (ipNum === null) {
    return {
      valid: false,
      error: "فرمت IPv4 معتبر نیست (نمونهٔ صحیح: 192.168.10.45).",
      ip: ipRaw,
      prefix,
      mask: "",
      maskBinary: "",
      wildcard: "",
      network: "",
      broadcast: "",
      firstHost: "",
      lastHost: "",
      totalAddresses: 0,
      usableHosts: 0,
      ipClass: "",
      scope: "",
      splitSubnets: [],
    };
  }

  const maskNum = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const wildcardNum = (~maskNum) >>> 0;
  const networkNum = (ipNum & maskNum) >>> 0;
  const broadcastNum = (networkNum | wildcardNum) >>> 0;
  const totalAddresses = Math.pow(2, 32 - prefix);

  let usableHosts = 0;
  let firstHost = uint32ToIp(networkNum);
  let lastHost = uint32ToIp(broadcastNum);
  if (prefix === 32) {
    usableHosts = 1;
  } else if (prefix === 31) {
    usableHosts = 2;
  } else {
    usableHosts = Math.max(0, totalAddresses - 2);
    firstHost = uint32ToIp((networkNum + 1) >>> 0);
    lastHost = uint32ToIp((broadcastNum - 1) >>> 0);
  }

  const firstOctet = (ipNum >>> 24) & 255;
  const secondOctet = (ipNum >>> 16) & 255;
  const ipClass =
    firstOctet < 128
      ? "Class A"
      : firstOctet < 192
        ? "Class B"
        : firstOctet < 224
          ? "Class C"
          : firstOctet < 240
            ? "Class D (Multicast)"
            : "Class E (Reserved)";

  const isPrivate =
    firstOctet === 10 ||
    (firstOctet === 172 && secondOctet >= 16 && secondOctet <= 31) ||
    (firstOctet === 192 && secondOctet === 168);
  const isLoopback = firstOctet === 127;
  const scope = isLoopback
    ? "Loopback (127.0.0.0/8)"
    : isPrivate
      ? "Private (شبکهٔ داخلی RFC 1918)"
      : "Public (اینترنت عمومی)";

  // Preview up to 8 sibling subnets inside the natural /24 (or parent block)
  const splitSubnets: SubnetPreviewRow[] = [];
  if (prefix >= 25 && prefix <= 30) {
    const parentBase = (ipNum & 0xffffff00) >>> 0;
    const blockSize = Math.pow(2, 32 - prefix);
    const totalBlocks = Math.min(8, Math.floor(256 / blockSize));
    for (let i = 0; i < totalBlocks; i += 1) {
      const net = (parentBase + i * blockSize) >>> 0;
      const bcast = (net + blockSize - 1) >>> 0;
      splitSubnets.push({
        index: i + 1,
        network: `${uint32ToIp(net)}/${prefix}`,
        range: `${uint32ToIp((net + 1) >>> 0)} – ${uint32ToIp((bcast - 1) >>> 0)}`,
        broadcast: uint32ToIp(bcast),
      });
    }
  }

  return {
    valid: true,
    ip: uint32ToIp(ipNum),
    prefix,
    mask: uint32ToIp(maskNum),
    maskBinary: uint32ToBinaryDotted(maskNum),
    wildcard: uint32ToIp(wildcardNum),
    network: uint32ToIp(networkNum),
    broadcast: uint32ToIp(broadcastNum),
    firstHost,
    lastHost,
    totalAddresses,
    usableHosts,
    ipClass,
    scope,
    splitSubnets,
  };
}

export type KMapCellValue = 0 | 1 | "X";

export interface KMapSolution {
  readonly expression: string;
  readonly terms: readonly string[];
  readonly minterms: readonly number[];
  readonly dontCares: readonly number[];
  readonly literalCount: number;
}

interface Implicant {
  readonly pattern: string;
  readonly covered: readonly number[];
}

function diffByOneBit(a: string, b: string): string | null {
  let diffs = 0;
  let out = "";
  for (let i = 0; i < a.length; i += 1) {
    if (a[i] === b[i]) {
      out += a[i];
    } else if (a[i] !== "-" && b[i] !== "-") {
      diffs += 1;
      if (diffs > 1) return null;
      out += "-";
    } else {
      return null;
    }
  }
  return diffs === 1 ? out : null;
}

function patternToTerm(pattern: string, vars: readonly string[]): string {
  const parts: string[] = [];
  for (let i = 0; i < pattern.length; i += 1) {
    if (pattern[i] === "1") parts.push(vars[i]);
    else if (pattern[i] === "0") parts.push(`${vars[i]}'`);
  }
  return parts.length === 0 ? "1" : parts.join("");
}

function patternLiterals(pattern: string): number {
  let count = 0;
  for (const ch of pattern) {
    if (ch === "0" || ch === "1") count += 1;
  }
  return count;
}

/**
 * Exact Quine-McCluskey + minimal cover solver for 3-variable and 4-variable K-Maps.
 */
export function solveKarnaughMap(
  numVars: 3 | 4,
  cells: readonly KMapCellValue[],
): KMapSolution {
  const size = numVars === 3 ? 8 : 16;
  const vars = numVars === 3 ? ["A", "B", "C"] : ["A", "B", "C", "D"];
  const minterms: number[] = [];
  const dontCares: number[] = [];

  for (let i = 0; i < size; i += 1) {
    if (cells[i] === 1) minterms.push(i);
    else if (cells[i] === "X") dontCares.push(i);
  }

  if (minterms.length === 0) {
    return { expression: "0", terms: ["0"], minterms, dontCares, literalCount: 0 };
  }
  if (minterms.length + dontCares.length === size) {
    return { expression: "1", terms: ["1"], minterms, dontCares, literalCount: 0 };
  }

  const allOn = [...minterms, ...dontCares];
  let current: Implicant[] = allOn.map((m) => ({
    pattern: m.toString(2).padStart(numVars, "0"),
    covered: [m],
  }));

  const primeMap = new Map<string, Implicant>();

  while (current.length > 0) {
    const used = new Set<number>();
    const nextMap = new Map<string, Implicant>();

    for (let i = 0; i < current.length; i += 1) {
      for (let j = i + 1; j < current.length; j += 1) {
        const merged = diffByOneBit(current[i].pattern, current[j].pattern);
        if (merged !== null) {
          used.add(i);
          used.add(j);
          if (!nextMap.has(merged)) {
            const cov = [...new Set([...current[i].covered, ...current[j].covered])].sort(
              (a, b) => a - b,
            );
            nextMap.set(merged, { pattern: merged, covered: cov });
          }
        }
      }
    }

    for (let i = 0; i < current.length; i += 1) {
      if (!used.has(i) && !primeMap.has(current[i].pattern)) {
        primeMap.set(current[i].pattern, current[i]);
      }
    }

    current = [...nextMap.values()];
  }

  // Keep only prime implicants that cover at least one required minterm
  const mintermSet = new Set(minterms);
  const primes = [...primeMap.values()].filter((p) =>
    p.covered.some((m) => mintermSet.has(m)),
  );

  // Extract essential prime implicants
  const selected: Implicant[] = [];
  const uncovered = new Set(minterms);
  let remainingPrimes = [...primes];

  let foundEssential = true;
  while (foundEssential && uncovered.size > 0) {
    foundEssential = false;
    for (const m of [...uncovered]) {
      const covering = remainingPrimes.filter((p) => p.covered.includes(m));
      if (covering.length === 1) {
        const pick = covering[0];
        selected.push(pick);
        for (const cm of pick.covered) uncovered.delete(cm);
        remainingPrimes = remainingPrimes.filter((p) => p.pattern !== pick.pattern);
        foundEssential = true;
        break;
      }
    }
  }

  // Exact branch-and-bound / Petrick search for remaining uncovered minterms (at most 16 minterms, tiny!)
  if (uncovered.size > 0) {
    const remList = remainingPrimes.filter((p) => p.covered.some((m) => uncovered.has(m)));
    let bestCover: Implicant[] | null = null;
    let bestCost = Number.POSITIVE_INFINITY;

    const search = (idx: number, stillUncovered: Set<number>, chosen: Implicant[], litCost: number) => {
      if (chosen.length * 100 + litCost >= bestCost) return;
      if (stillUncovered.size === 0) {
        bestCost = chosen.length * 100 + litCost;
        bestCover = [...chosen];
        return;
      }
      if (idx >= remList.length) return;

      // Pick first uncovered minterm to branch tightly
      const firstUncovered = [...stillUncovered][0];
      const candidates = remList.slice(idx).filter((p) => p.covered.includes(firstUncovered));
      if (candidates.length === 0) return;

      for (const cand of candidates) {
        const nextUnc = new Set(stillUncovered);
        for (const cm of cand.covered) nextUnc.delete(cm);
        const candIdx = remList.indexOf(cand);
        search(
          candIdx + 1,
          nextUnc,
          [...chosen, cand],
          litCost + patternLiterals(cand.pattern),
        );
      }
    };

    search(0, uncovered, [], 0);
    if (bestCover) {
      selected.push(...(bestCover as Implicant[]));
    } else {
      // Fallback greedy cover if needed
      while (uncovered.size > 0 && remList.length > 0) {
        remList.sort(
          (a, b) =>
            b.covered.filter((m) => uncovered.has(m)).length -
            a.covered.filter((m) => uncovered.has(m)).length,
        );
        const top = remList.shift()!;
        selected.push(top);
        for (const cm of top.covered) uncovered.delete(cm);
      }
    }
  }

  const terms = selected.map((p) => patternToTerm(p.pattern, vars));
  const literalCount = selected.reduce((sum, p) => sum + patternLiterals(p.pattern), 0);

  return {
    expression: terms.join(" + "),
    terms,
    minterms,
    dontCares,
    literalCount,
  };
}
