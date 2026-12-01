"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import { Glyph } from "../../../../components/SubjectIcon";
import type { PublicResourceRecord } from "../../../../components/PublicContent";
import { apiFetch, ApiError, API_URL } from "../../../../lib/api";
import { AccountShell } from "../../AccountShell";
import { READABLE_HOSTING } from "../../data";

/**
 * On a free sample (e.g. the first chapters): which paid handout it comes
 * from, and the way to get all of it.
 */
function SampleCta({ resource }: { resource: PublicResourceRecord }) {
  const paid = resource.sampleFor ?? [];
  if (paid.length === 0) return null;
  return (
    <div className="st-sample-cta">
      <p>
        این نمونهٔ رایگان است. جزوهٔ کامل: <b>{paid[0].title}</b>
      </p>
      <Link href={`/resources/${paid[0].slug}`} className="st-btn st-btn-primary">
        دیدن جزوهٔ کامل
      </Link>
    </div>
  );
}

export default function LibraryDownloadPage({ params: pendingParams }: { params: Promise<{ slug: string }> }) {
  const params = use(pendingParams);
  const [resource, setResource] = useState<PublicResourceRecord | null | undefined>(undefined);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    apiFetch<PublicResourceRecord>(`/resources/${encodeURIComponent(params.slug)}`)
      .then(setResource)
      .catch((error) => (error instanceof ApiError && error.status === 404 ? setResource(null) : setFailed(true)));
  }, [params.slug]);

  const downloadHref = resource ? `${API_URL}/resources/${encodeURIComponent(resource.slug)}/content?download=1` : "";

  return (
    <AccountShell
      title={resource?.title ?? "جزوه"}
      subtitle="فایل PDF این جزوه آمادهٔ دانلود است."
      action={<Link href="/account/library" className="st-btn st-btn-soft">همهٔ جزوه‌ها</Link>}
    >
      {failed ? (
        <p className="st-alert st-alert-danger">جزوه الان بارگذاری نشد. صفحه را دوباره باز کن.</p>
      ) : resource === undefined ? (
        <div className="st-skel st-skel-card-lg" aria-busy="true" />
      ) : resource === null ? (
        <div className="st-card">
          <div className="st-empty st-empty-lg">
            <strong>این جزوه پیدا نشد</strong>
            <Link href="/account/library" className="st-btn st-btn-primary">جزوه‌ها و منابع من</Link>
          </div>
        </div>
      ) : !resource.canAccess ? (
        <div className="st-card">
          <div className="st-empty st-empty-lg">
            <strong>این جزوه هنوز برای تو باز نشده</strong>
            <p>اگر خریده‌ای و هنوز در پروفایلت درج نشده، به ادمین کانال پیام بده تا فعال شود.</p>
            <Link href={`/resources/${resource.slug}`} className="st-btn st-btn-primary">صفحهٔ جزوه</Link>
          </div>
        </div>
      ) : !READABLE_HOSTING.has(resource.hostingMode) ? (
        <div className="st-card">
          <div className="st-empty st-empty-lg">
            <strong>این منبع فایل قابل دانلود ندارد</strong>
            <Link href={`/resources/${resource.slug}`} className="st-btn st-btn-primary">صفحهٔ منبع</Link>
          </div>
        </div>
      ) : (
        <>
          <SampleCta resource={resource} />
          <div className="st-card">
            <div className="st-empty st-empty-lg">
              <span className="st-empty-icon"><Glyph name="book" /></span>
              <strong>{resource.title}</strong>
              {resource.summary && <p>{resource.summary}</p>}
              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap", justifyContent: "center" }}>
                <a href={downloadHref} className="st-btn st-btn-primary">دانلود فایل PDF</a>
                <Link href={`/resources/${resource.slug}`} className="st-btn st-btn-soft">صفحهٔ جزوه</Link>
              </div>
            </div>
          </div>
        </>
      )}
    </AccountShell>
  );
}
