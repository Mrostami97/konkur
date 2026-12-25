import type { ProgramGender, StudyPeriod } from "../../lib/admissions";

export interface CatalogRow {
  id: string;
  code: string;
  set: string;
  group: number;
  orientation: string;
  period: StudyPeriod;
  university: string;
  universityCode: string;
  city: string;
  location: string;
  gender: ProgramGender;
  capacity: number;
  selectionCode: string;
  notes: string;
}

const GENDER_TO_CODE: Record<ProgramGender, 0 | 1 | 2> = {
  ANY: 0,
  FEMALE: 1,
  MALE: 2,
};

const CODE_TO_GENDER: readonly ProgramGender[] = ["ANY", "FEMALE", "MALE"];

/**
 * Dictionary-encoded catalog payload sent across the Server->Client RSC flight
 * boundary on /programs. Deduplicates repeated university titles, orientations,
 * cities, periods, and exam set codes across all 685 rows, cutting ~180 KB of
 * raw RSC flight payload without changing client filtering behavior.
 */
export type CompactCatalogTuple = readonly [
  id: string,
  code: string,
  setIdx: number,
  group: number,
  orientationIdx: number,
  periodIdx: number,
  uniIdx: number,
  cityIdx: number,
  genderCode: 0 | 1 | 2,
  capacity: number,
  selectionCode: string,
  location?: string,
  notes?: string,
];

export interface CompactCatalogPayload {
  s: string[];
  o: string[];
  p: StudyPeriod[];
  u: [string, string][];
  c: string[];
  r: CompactCatalogTuple[];
}

export function packCatalogRows(rows: readonly CatalogRow[]): CompactCatalogPayload {
  const s: string[] = [];
  const sMap = new Map<string, number>();
  const o: string[] = [];
  const oMap = new Map<string, number>();
  const p: StudyPeriod[] = [];
  const pMap = new Map<StudyPeriod, number>();
  const u: [string, string][] = [];
  const uMap = new Map<string, number>();
  const c: string[] = [];
  const cMap = new Map<string, number>();

  const intern = <T,>(arr: T[], map: Map<T, number>, value: T): number => {
    const existing = map.get(value);
    if (existing !== undefined) return existing;
    const idx = arr.length;
    arr.push(value);
    map.set(value, idx);
    return idx;
  };

  const r: CompactCatalogTuple[] = rows.map((row) => {
    const uniKey = `${row.universityCode}\0${row.university}`;
    let uIdx = uMap.get(uniKey);
    if (uIdx === undefined) {
      uIdx = u.length;
      u.push([row.universityCode, row.university]);
      uMap.set(uniKey, uIdx);
    }
    const loc = row.location === row.city ? "" : row.location;
    const base: [
      string,
      string,
      number,
      number,
      number,
      number,
      number,
      number,
      0 | 1 | 2,
      number,
      string,
      string?,
      string?,
    ] = [
      row.id,
      row.code,
      intern(s, sMap, row.set),
      row.group,
      intern(o, oMap, row.orientation),
      intern(p, pMap, row.period),
      uIdx,
      intern(c, cMap, row.city),
      GENDER_TO_CODE[row.gender] ?? 0,
      row.capacity,
      row.selectionCode,
    ];
    if (row.notes) {
      base.push(loc, row.notes);
    } else if (loc) {
      base.push(loc);
    }
    return base;
  });

  return { s, o, p, u, c, r };
}

export function unpackCatalogPayload(payload: CompactCatalogPayload): CatalogRow[] {
  return payload.r.map((tuple) => {
    const [universityCode, university] = payload.u[tuple[6]] ?? ["", ""];
    const city = payload.c[tuple[7]] ?? "";
    const location = tuple[11] !== undefined && tuple[11] !== "" ? tuple[11] : city;
    return {
      id: tuple[0],
      code: tuple[1],
      set: payload.s[tuple[2]] ?? "",
      group: tuple[3],
      orientation: payload.o[tuple[4]] ?? "",
      period: payload.p[tuple[5]],
      university,
      universityCode,
      city,
      location,
      gender: CODE_TO_GENDER[tuple[8]] ?? "ANY",
      capacity: tuple[9],
      selectionCode: tuple[10],
      notes: tuple[12] ?? "",
    };
  });
}
