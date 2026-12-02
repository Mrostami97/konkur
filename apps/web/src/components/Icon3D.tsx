/**
 * A three-dimensional picture for the large showcase tiles (home steps, what a
 * course brings) -- Microsoft's Fluent Emoji 3D (MIT, public/icons/3d/LICENSE.txt),
 * kept in the site. The owner chose these for showcases and the Solar line of
 * Glyph for menus, panels and buttons (2026-10-18). Decorative: the tile's
 * text says what it is, so screen readers skip it (aria-hidden); the alt
 * still says what the picture shows, for search engines and image search.
 */
const FILES = {
  book: "books",
  target: "bullseye",
  list: "memo",
  trophy: "trophy",
  play: "clapper_board",
  gift: "wrapped_gift",
  bookmark: "bookmark",
  compass: "compass",
} as const;

const ALTS: Record<keyof typeof FILES, string> = {
  book: "نماد کتاب‌های درسی",
  target: "نماد هدف و تمرین تست",
  list: "نماد یادداشت و جزوه",
  trophy: "نماد جام و رتبهٔ برتر",
  play: "نماد ویدیوی آموزشی",
  gift: "نماد هدیه و محتوای رایگان",
  bookmark: "نماد نشان‌گذاری",
  compass: "نماد قطب‌نما و مسیر مطالعه",
};

export type Icon3DName = keyof typeof FILES;

export function Icon3D({ name, size = 48, className, priority = false }: { name: Icon3DName; size?: number; className?: string; priority?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className ? `icon3d ${className}` : "icon3d"}
      src={`/icons/3d/${FILES[name]}.png`}
      width={size}
      height={size}
      alt={ALTS[name]}
      aria-hidden="true"
      loading={priority ? "eager" : "lazy"}
      decoding="async"
    />
  );
}
