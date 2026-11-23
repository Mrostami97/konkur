"use client";

import Link from "next/link";
import { useState } from "react";

type PracticeTrack = {
  slug: string;
  label: string;
  practicePath?: string;
  description?: string;
};

export function SharedBookletTracks({ tracks }: { tracks: readonly PracticeTrack[] }) {
  const [selectedSlug, setSelectedSlug] = useState(tracks[0]?.slug);
  const selected = tracks.find((track) => track.slug === selectedSlug) ?? tracks[0];
  if (!selected) return null;

  return (
    <div className="ba-tracks">
      <h3>تمرین به تفکیک گرایش</h3>
      <div className="ba-pills" role="group" aria-label="گرایش">
        {tracks.map((track) => (
          <button
            key={track.slug}
            type="button"
            className="ba-pill"
            aria-pressed={track.slug === selected.slug}
            onClick={() => setSelectedSlug(track.slug)}
          >
            {track.label}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {selected.description && <p className="ba-note">{selected.description}</p>}
        {selected.practicePath && (
          <Link className="text-link ba-practice-link" href={selected.practicePath}>
            تمرین پیشنهادی {selected.label} ←
          </Link>
        )}
      </div>
    </div>
  );
}
