"use client";

import Link from "next/link";
import { useState } from "react";
import { Glyph, SubjectGlyph } from "../components/SubjectIcon";
import { bankBreakdown, type BankSubject } from "../lib/bank-breakdown";

const colors = ["#087f75", "#7152bb", "#147593", "#2353a4", "#4174ca", "#297e66", "#434590", "#a14e89", "#566984"];
const amount = (value: number) => value.toLocaleString("fa-IR");
const percent = (share: number) => (share * 100).toLocaleString("fa-IR", { maximumFractionDigits: 1 }) + "٪";
const destination = (slug?: string) => slug ? "/questions/subjects/" + slug : "/questions/subjects";

export function HomeBank({ subjects }: { subjects: BankSubject[] }) {
  const { total, slices, featured } = bankBreakdown(subjects);
  const [selected, select] = useState<string | null>(null);
  const [preview, show] = useState<string | null>(null);
  const active = slices.find((slice) => slice.slug === (preview ?? selected));

  return (
    <>
      <figure className="hb-figure">
        <div className="hb-wheel" onPointerLeave={() => show(null)}>
          <svg className="hb-chart" viewBox="0 0 100 100" role="group" aria-label="سهم هر درس از تست‌های موجود در بانک">
            <circle className="hb-scale" cx="50" cy="50" r="49" pathLength="100" strokeDasharray="0.1 0.9" />
            {slices.map(({ slug, title, count, share, start }, i) => {
              const toggle = () => {
                show(null);
                select(selected === slug ? null : slug);
              };
              const gap = slices.length === 1 ? 0 : .37;
              return (
                <circle
                  key={slug}
                  cx="50" cy="50" r="38" pathLength="100"
                  transform="rotate(-90 50 50)"
                  className="hb-slice"
                  stroke={colors[i]}
                  strokeDasharray={`${(share * 100 - gap).toFixed(5)} 100`}
                  strokeDashoffset={(-start * 100 - gap / 2).toFixed(5)}
                  role="button" tabIndex={0}
                  aria-label={`${title}، ${amount(count)} تست، ${percent(share)}`}
                  aria-pressed={slug === selected}
                  data-active={active?.slug === slug}
                  onPointerEnter={(event) => { if (event.pointerType === "mouse") show(slug); }}
                  onClick={toggle}
                  onKeyDown={(event) => {
                    if (event.key === " " || event.key === "Enter") {
                      event.preventDefault();
                      if (!event.repeat) toggle();
                    }
                  }}
                />
              );
            })}
          </svg>
          {slices.map(({ slug, x, y }) => (
            <span aria-hidden="true" key={slug} className="hb-symbol" style={{ left: x, top: y }}>
              {slug ? <SubjectGlyph slug={slug} /> : <Glyph name="layers" />}
            </span>
          ))}
          <Link className="hb-core" href={destination(active?.slug)} prefetch={false}>
            <span>{active?.title ?? "سهم درس‌ها از بانک تست"}</span>
            <strong className="tnum">{active ? percent(active.share) : amount(total)}</strong>
            <small>{active ? amount(active.count) + " تست" : "تست در " + amount(subjects.length) + " درس"}</small>
            <b>{active?.slug ? "تمرین این درس" : "همهٔ درس‌ها"} <Glyph name="arrowLeft" /></b>
          </Link>
        </div>
        <figcaption>برای دیدن سهم هر درس، روی بخش رنگی آن بزن.</figcaption>
      </figure>
      <div className="hb-grid">
        {featured.map(({ slug, title, count }, index) => (
          <Link
            href={destination(slug)} prefetch={false} className="hb-tile" key={slug}
            data-active={active?.slug === slug}
            style={{ "--t": colors[index] } as React.CSSProperties}
            onPointerEnter={(event) => { if (event.pointerType === "mouse") show(slug); }}
            onPointerLeave={() => show(null)}
            onFocus={() => show(slug)}
            onBlur={() => show(null)}
          >
            <span className="hb-tile-icon" aria-hidden="true"><SubjectGlyph slug={slug} /></span>
            <strong>{title}</strong>
            <small className="tnum">{amount(count)} تست · {percent(count / total)}</small>
          </Link>
        ))}
      </div>
    </>
  );
}
