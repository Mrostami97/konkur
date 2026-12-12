/** Two-tone navigation marks. The surrounding label supplies the accessible name. */
const marks = {
  logic: ["M7 5h4a7 7 0 0 1 0 14H7Z", "M7 5h4a7 7 0 0 1 0 14H7ZM2 8.5h5M2 15.5h5M18 12h4"],
  structure: ["M3 6h18v5H3Zm0 9h12v5H3Z", "M3 5h18v6H3Zm0 10h12v5H3Zm6-9v4m6-4v4m-6 6v3M18 17.5h3m-1.5-1.5v3"],
  language: ["M3 5h11a2 2 0 0 1 2 2v8H9l-5 4v-4H3Z", "M2 6h12m-6-3v3m-3 4c1 2 2.5 3.8 5 5m1-9C10.5 10 7 14 3 16m9 4 5-11 5 11m-8-4h6"],
  store: ["M4 10v8a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-8Z", "M4 11v7a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-7M2.5 8l2.1-4a2 2 0 0 1 1.8-1h11.2a2 2 0 0 1 1.8 1l2.1 4v.7a3.2 3.2 0 0 1-6.35.6 3.2 3.2 0 0 1-6.3 0 3.2 3.2 0 0 1-6.35-.6ZM9 21v-5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v5"],
  learn: ["m12 3 10 5.2-10 5.3L2 8.2Z", "m12 3 10 5.2-10 5.3L2 8.2ZM6 10.4v5.9q6 5.8 12 0v-5.9M22 8.4V16"],
  subjects: ["M3 5q4-2.5 9 .7v15q-4-3-9-.6Z", "M12 5.7q-4.5-3.3-9-.7v15q4.5-2.6 9 .7 4.5-3.3 9-.7V5q-4.5-2.6-9 .7Zm0 0v15M6.1 9.2l2.6.4m-2.6 3.3 2.6.4"],
  results: ["M6 3h12v5q0 6.8-6 8-6-1.2-6-8Z", "M6 3h12v5q0 6.8-6 8-6-1.2-6-8ZM12 16v4m-4 1h8M6 5H2v2q0 5 5 5m11-7h4v2q0 5-5 5M10 8l1.4 1.4L14.2 6.6"],
  guides: ["M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z", "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm5 5-3 7-7 3 3-7Z"],
  tools: ["M3 5a2 2 0 0 1 2-2h5v7H3ZM14 14h7v5a2 2 0 0 1-2 2h-5Z","M5 3h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm0 11h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2Zm11 0h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2ZM17.5 3v7M14 6.5h7"],
  articles: ["M3 4h14v16H6a3 3 0 0 1-3-3Z","M3 4h14v14a2 2 0 0 0 4 0V8h-4m2 12H6a3 3 0 0 1-3-3ZM7 8h6m-6 4h6m-6 4h3"],
  search: ["M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15Z","M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15ZM16 16l5 5"],
  saved: ["M5 21V6q0-3 3-3h8q3 0 3 3v15l-7-4Z","M5 21V6q0-3 3-3h8q3 0 3 3v15l-7-4ZM9 9h6"],
  send: ["m2 11 19-8-4 18-7-6Z","m2 11 19-8-4 18-7-6Zm8 4L21 3"],
  arrow: ["","M20 12H4m6-6-6 6 6 6"],
  close: ["","M6 6l12 12M18 6 6 18"],
} as const;

export type NavigationMark = keyof typeof marks;
export function NavigationIcon({ name }: { name: NavigationMark }) {
  const [shape, line] = marks[name];
  return (
    <svg className="mn-icon" viewBox="0 0 24 24" fill="none" width="22" height="22" aria-hidden="true" focusable="false">
      {shape && <path d={shape} fill="currentColor" fillOpacity=".14" />}
      <path d={line} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}


export function PlanCalendar({ months }: { months: number }) {
  return (
    <svg className="mn-calendar" viewBox="0 0 28 28" aria-hidden="true" focusable="false">
      <rect x="3" y="5" width="22" height="20" rx="5" fill="currentColor" fillOpacity=".12" />
      <path d="M3 10h22M9 3v4m10-4v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <text x="14" y="21.8" textAnchor="middle" fontSize="13" fontWeight="850" fill="currentColor">
        {months.toLocaleString("fa-IR")}
      </text>
    </svg>
  );
}
