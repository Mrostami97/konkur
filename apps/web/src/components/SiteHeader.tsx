"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type JSX } from "react";
import { apiFetch } from "../lib/api";
import { useCart } from "../lib/cart";
import { useComingSoon } from "../lib/availability";
import { EXAM_DATES, EXAM_DATES_SOURCE, daysUntil } from "../lib/exam-dates";
import { toPersianDigits } from "../lib/format";
import { MEGA_MENUS, SUBJECT_FAMILIES, TELEGRAM_URL, type NavMenu } from "../lib/site-nav";
import "./public-navigation.css";
import "./menu.css";
import { FindDestination } from "./FindDestination";
import { NavigationIcon, PlanCalendar } from "./NavigationIcon";
import { Icon3D } from "./Icon3D";
import { CartIcon } from "./CartIcon";
import { Glyph, SUBJECT_TONE, SubjectGlyph } from "./SubjectIcon";

export interface NavSubject {
  slug: string;
  title: string;
}

const [LEARN, GUIDES, TOOLS] = MEGA_MENUS;

function SubjectMark({ slug }: { slug: string }) {
  if (slug === "digital-logic") return <NavigationIcon name="logic" />;
  if (slug === "data-structures") return <NavigationIcon name="structure" />;
  if (slug === "english") return <NavigationIcon name="language" />;
  return <SubjectGlyph slug={slug} />;
}

/**
 * One bar covering every area of the product, organised as mega menus: each
 * top-level item opens a panel listing everything under it, so the results,
 * free videos and tools are one hover away instead of hidden behind typed
 * addresses. Below 1100px the same data becomes an accordion drawer.
 *
 * Subjects come from the layout (the editorial corpus is server data) so the
 * client bundle does not carry the whole corpus just to print seventeen names.
 */
export function SiteHeader({ subjects }: { subjects: NavSubject[] }) {
  const pathname = usePathname() ?? "/";
  const shortcutEnabled = !/^\/(?:attempts|questions|exams|daily|rank-calculator|lessons|tg)(?:\/|$)/.test(pathname);
  const [phone, setPhone] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState<string | null>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openedByHover = useRef(false);
  const navRef = useRef<HTMLElement | null>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const finder = useRef<HTMLDialogElement>(null);
  const soon = useComingSoon();
  const { items: cartItems } = useCart();

  useEffect(() => {
    // /auth/session answers 200 even when signed out, so a visitor's every
    // page view is not a 401 (which the CDN swaps for an 86 KB error page).
    // If the CDN still holds an old answer for it, /auth/me decides instead,
    // so a signed-in student is never shown as signed out.
    apiFetch<{ user: { phone: string } | null }>("/auth/session")
      .catch(() => apiFetch<{ user: { phone: string } | null }>("/auth/me"))
      .then((res) => setPhone(res.user?.phone ?? null))
      .catch(() => setPhone(null))
      .finally(() => setChecked(true));
  }, []);

  const cancelHover = useCallback(() => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
  }, []);

  const closeNavigation = useCallback(() => {
    cancelHover();
    setDrawer(false);
    setMenu(null);
  }, [cancelHover]);

  const openFinder = useCallback(() => {
    const dialog = finder.current;
    if (!dialog?.showModal) {
      window.location.assign("/search");
      return;
    }
    if (dialog.open) return;
    closeNavigation();
    if (window.matchMedia("(max-width: 1100px)").matches) burgerRef.current?.focus({ preventScroll: true });
    dialog.showModal();
    dialog.querySelector("input")?.focus({ preventScroll: true });
  }, [closeNavigation]);

  useEffect(() => {
    closeNavigation();
    finder.current?.close();
    return cancelHover;
  }, [pathname, cancelHover, closeNavigation]);

  useEffect(() => {
    // Don't claim shortcuts inside study editors or assessment tools.
    if (!shortcutEnabled) return;
    const shortcut = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || event.altKey || event.shiftKey) return;
      if (event.target instanceof Element && event.target.closest("input,textarea,select,[contenteditable=true]")) return;
      if (document.querySelector("dialog[open]")) return;
      if ((event.ctrlKey || event.metaKey) && event.code === "KeyK") {
        event.preventDefault();
        openFinder();
      }
    };
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [shortcutEnabled, openFinder]);

  useEffect(() => {
    if (!drawer) return;
    // The drawer comes before its toggle in the DOM. Move keyboard focus
    // inside it, then close when switching back to the desktop layout.
    const nav = navRef.current;
    if (nav) {
      nav.scrollTop = 0;
      nav.querySelector<HTMLElement>(".mn-mobile-search")?.focus({ preventScroll: true });
    }
    const desktop = window.matchMedia("(min-width: 1101px)");
    desktop.addEventListener("change", closeNavigation);
    return () => desktop.removeEventListener("change", closeNavigation);
  }, [drawer, closeNavigation]);

  useEffect(() => {
    if (!menu && !drawer) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Tab" && drawer && navRef.current) {
        const stops = Array.from(navRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), a[href]")).filter((item) => item.getClientRects().length);
        const first = stops[0], last = stops.at(-1), close = burgerRef.current;
        const current = document.activeElement;
        if (close && first && last) {
          if (current === close) {
            event.preventDefault();
            (event.shiftKey ? last : first).focus();
          } else if (current === (event.shiftKey ? first : last)) {
            event.preventDefault();
            close.focus();
          }
        }
      }
      if (event.key !== "Escape") return;
      if (drawer) burgerRef.current?.focus({ preventScroll: true });
      else if (navRef.current?.contains(document.activeElement)) {
        navRef.current.querySelector<HTMLButtonElement>(".hd-trigger[aria-expanded=true]")?.focus();
      }
      closeNavigation();
    };
    const closeOutside = (event: Event) => {
      const target = event.target as Node;
      if (!navRef.current?.contains(target) && !burgerRef.current?.contains(target)) closeNavigation();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
    };
  }, [menu, drawer, closeNavigation]);

  // A brief pause prevents a pointer crossing the bar from opening a panel
  // over the content. Taps and keyboard activation work immediately.
  const canHover = () => window.matchMedia("(hover: hover) and (min-width: 1101px)").matches;
  const hoverOpen = (id: string) => {
    if (!canHover() || finder.current?.open) return;
    cancelHover();
    if (menu === id) return;
    hoverTimer.current = setTimeout(() => {
      openedByHover.current = true;
      setMenu(id);
    }, 170);
  };
  const hoverClose = () => {
    if (!canHover()) return;
    cancelHover();
    hoverTimer.current = setTimeout(() => setMenu(null), 160);
  };
  const toggle = (id: string) => {
    cancelHover();
    const keepOpen = menu === id && openedByHover.current;
    openedByHover.current = false;
    setMenu(menu === id && !keepOpen ? null : id);
  };

  const within = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const menuActive = (item: NavMenu) =>
    within(item.href) || item.columns.some((column) => column.links.some((link) => link.href !== "/products" && within(link.href)));

  const master = daysUntil(EXAM_DATES.master1406.iso);
  const phd = daysUntil(EXAM_DATES.phd1406.iso);

  const subjectsBy = (tone: string) => subjects.filter((subject) => (SUBJECT_TONE[subject.slug] ?? "teal") === tone);

  const megaTrigger = (item: NavMenu) => (
    <button
      type="button"
      className="hd-link hd-trigger"
      aria-expanded={menu === item.id}
      aria-controls={`hd-panel-${item.id}`}
      data-active={menuActive(item) || undefined}
      onClick={() => toggle(item.id)}
    >
      <span className="mn-mark" data-icon={item.id}><NavigationIcon name={item.id} /></span>
      {item.label}
      <svg className="hd-caret" viewBox="0 0 24 24" aria-hidden><path d="m6 9 6 6 6-6" /></svg>
    </button>
  );

  const megaPanel = (item: NavMenu, promo?: JSX.Element) => (
    <div className="hd-panel" id={`hd-panel-${item.id}`} role="region" aria-label={item.label} data-open={menu === item.id || undefined}>
      <div className="hd-panel-grid" style={{ ["--cols" as string]: item.columns.length }}>
        {item.columns.map((column) => (
          <div className="hd-col" key={column.title}>
            <p className="hd-col-title">{column.title}</p>
            <ul>
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hd-item" aria-current={pathname === link.href ? "page" : undefined}>
                    {link.glyph && (
                      <span className="hd-item-icon">
                        {link.months ? <PlanCalendar months={link.months} /> : <Glyph name={link.glyph} />}
                      </span>
                    )}
                    <span>
                      <strong>{link.label}{soon.has(link.href) && <span className="soon-pill">به‌زودی</span>}</strong>
                      {link.hint && <small>{link.hint}</small>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        {promo ?? (
          <Link href="/today" className="hd-promo">
            <Icon3D name="list" size={68} />
            <strong>برنامهٔ امروز من</strong>
            <small>کارهای امروز و برنامهٔ مطالعه‌ات را یک‌جا ببین.</small>
            <span className="hd-promo-go">دیدن برنامه ←</span>
          </Link>
        )}
      </div>
      <Link href={item.href} className="hd-panel-all">{item.allLabel} ←</Link>
    </div>
  );

  const resultsPromo = (
    <Link href="/results" className="hd-promo">
      <Icon3D name="trophy" size={74} />
      <strong>نتایج شاگردان کلاس‌ها</strong>
      <small>رتبه‌ها و قبولی‌های واقعی با رضایت خود شاگردان</small>
      <span className="hd-promo-go">دیدن نتایج ←</span>
    </Link>
  );

  const countdownPromo = (
    <Link href="/guides/registration-calendar-1406" className="hd-promo hd-promo-violet">
      <Icon3D name="compass" size={74} />
      <strong suppressHydrationWarning>{toPersianDigits(master)} روز تا کنکور ارشد</strong>
      <small>{EXAM_DATES.master1406.dateLabel}</small>
      <span className="hd-promo-go">تقویم رسمی ۱۴۰۶ ←</span>
    </Link>
  );

  return (
    <>
      <header className="hd" data-drawer={drawer || undefined} onMouseLeave={hoverClose}>
        {drawer && <div className="mn-shade" aria-hidden="true" onClick={closeNavigation} />}
        <a className="hd-skip" href="#main-content">رفتن به محتوای اصلی</a>
        <div className="hd-strip" onMouseEnter={hoverClose}>
          <div className="hd-strip-inner">
            <Link className="hd-countdown" href={EXAM_DATES_SOURCE.href}>
              <Glyph name="calendar" />
              <span className="sr-only">تقویم آزمون‌ها، </span>
              <b suppressHydrationWarning>{toPersianDigits(master)}</b> روز تا ارشد ۱۴۰۶
              <span className="hd-strip-sep" aria-hidden />
              <b suppressHydrationWarning>{toPersianDigits(phd)}</b> روز تا دکتری
            </Link>
            <nav className="hd-strip-links" aria-label="پیوندهای سریع">
              <Link href="/students">مرجع دانشجویان کامپیوتر</Link>
              <Link href="/articles#reading-list" className="mn-saved"><NavigationIcon name="saved" /> ذخیره‌شده‌ها</Link>
              <Link href="/lesson-notes">درس‌نامه‌ها</Link>
              <Link href="/results">نتایج شاگردان{soon.has("/results") && <span className="soon-pill">به‌زودی</span>}</Link>
              <Link href="/free-videos">ویدیوی رایگان{soon.has("/free-videos") && <span className="soon-pill">به‌زودی</span>}</Link>
              <a href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">کانال تلگرام @kunkurcomputer</a>
            </nav>
          </div>
        </div>

        <div className="hd-inner">
          <Link href="/" className="hd-brand" onMouseEnter={hoverClose} aria-label="کنکور کامپیوتر، صفحهٔ اصلی">
            <Image src="/brand/logo-128.webp" alt="لوگوی کنکور کامپیوتر" width={42} height={42} priority unoptimized />
            <span>
              <strong>کنکور کامپیوتر</strong>
              <small>مرجع کنکور ارشد کامپیوتر و دکتری ۱۴۰۶</small>
            </span>
          </Link>

          <nav
            ref={navRef}
            id="hd-navigation"
            className={`hd-nav ${drawer ? "hd-nav-open" : ""}`}
            aria-label="منوی اصلی"
            onClick={(event) => {
              if ((event.target as Element).closest("a")) closeNavigation();
            }}
            onFocus={(event) => {
              if (!drawer && menu && !event.target.closest(".hd-menu")?.querySelector("[data-open]")) setMenu(null);
            }}
          >
            <div className="mn-drawer-head">
              <button type="button" className="mn-mobile-search" onClick={openFinder} aria-haspopup="dialog" aria-controls="mn-lookup">
                <NavigationIcon name="search" /> جست‌وجوی درس و ابزار…
              </button>
            </div>
            <div className="hd-shortcuts">
              <Link href="/lesson-notes"><Icon3D name="book" size={38} />درس‌نامه‌ها</Link>
              <Link href="/daily"><Icon3D name="target" size={38} />تست امروز</Link>
              <Link href="/rank-calculator/master-computer-engineering"><Icon3D name="compass" size={38} />تخمین رتبه</Link>
            </div>
            <Link
              href="/products"
              className="hd-link"
              aria-current={within("/products") ? "page" : undefined}
              onMouseEnter={hoverClose}
            >
              <span className="mn-mark" data-icon="store"><NavigationIcon name="store" /></span>
              محصولات
            </Link>

            <div className="hd-menu" onMouseEnter={() => hoverOpen(LEARN.id)}>
              {megaTrigger(LEARN)}
              {megaPanel(LEARN, resultsPromo)}
            </div>

            <div className="hd-menu" onMouseEnter={() => hoverOpen("subjects")}>
              <button
                type="button"
                className="hd-link hd-trigger"
                aria-expanded={menu === "subjects"}
                aria-controls="hd-panel-subjects"
                data-active={within("/subjects") || undefined}
                onClick={() => toggle("subjects")}
              >
                <span className="mn-mark" data-icon="subjects"><NavigationIcon name="subjects" /></span>
                درس‌ها
                <svg className="hd-caret" viewBox="0 0 24 24" aria-hidden><path d="m6 9 6 6 6-6" /></svg>
              </button>
              <div className="hd-panel hd-panel-wide" id="hd-panel-subjects" role="region" aria-label="درس‌ها" data-open={menu === "subjects" || undefined}>
                <div className="hd-subjects">
                  {SUBJECT_FAMILIES.map((family) => {
                    const list = subjectsBy(family.tone);
                    if (list.length === 0) return null;
                    return (
                      <div className="hd-col" key={family.tone}>
                        <p className="hd-col-title">{family.title}</p>
                        <ul>
                          {list.map((subject) => (
                            <li key={subject.slug}>
                              <Link
                                href={`/subjects/${subject.slug}`}
                                className={`hd-subject hd-tone-${family.tone}`}
                                aria-current={pathname === `/subjects/${subject.slug}` ? "page" : undefined}
                              >
                                <span className="hd-subject-icon"><SubjectMark slug={subject.slug} /></span>
                                {subject.title}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </div>
                <Link href="/subjects" className="hd-panel-all">نقشهٔ همهٔ درس‌ها، ضرایب و پیش‌نیازها ←</Link>
              </div>
            </div>

            <Link
              href="/results"
              className="hd-link hd-link-star"
              aria-current={within("/results") ? "page" : undefined}
              onMouseEnter={hoverClose}
            >
              <span className="mn-mark" data-icon="results"><NavigationIcon name="results" /></span>
              نتایج شاگردان
              {soon.has("/results") && <span className="soon-pill">به‌زودی</span>}
            </Link>

            <div className="hd-menu" onMouseEnter={() => hoverOpen(GUIDES.id)}>
              {megaTrigger(GUIDES)}
              {megaPanel(GUIDES, countdownPromo)}
            </div>

            <div className="hd-menu" onMouseEnter={() => hoverOpen(TOOLS.id)}>
              {megaTrigger(TOOLS)}
              {megaPanel(TOOLS)}
            </div>

            <Link
              href="/articles"
              className="hd-link"
              aria-current={within("/articles") ? "page" : undefined}
              onMouseEnter={hoverClose}
            >
              <span className="mn-mark" data-icon="articles"><NavigationIcon name="articles" /></span>
              مقاله‌ها
            </Link>

            <Link href="/articles#reading-list" className="mn-library">
              <NavigationIcon name="saved" /> نوشته‌های ذخیره‌شده <NavigationIcon name="arrow" />
            </Link>
            <a className="hd-drawer-telegram" href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
              <NavigationIcon name="send" /> کانال تلگرام <bdi dir="ltr">@kunkurcomputer</bdi>
            </a>
          </nav>

          <div className="hd-side" onMouseEnter={hoverClose}>
            <Link className="hd-icon-btn hd-search" href="/search" aria-label="جست‌وجوی سریع" aria-current={within("/search") ? "page" : undefined}
              aria-haspopup="dialog" aria-controls="mn-lookup" title={shortcutEnabled ? "جست‌وجوی سریع (Ctrl + K)" : "جست‌وجوی سریع"} onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !finder.current?.showModal) return;
                event.preventDefault();
                openFinder();
              }}>
              <NavigationIcon name="search" />
              {shortcutEnabled && <kbd dir="ltr" aria-hidden="true">Ctrl K</kbd>}
            </Link>

            <Link
              className="hd-icon-btn hd-cart"
              href="/cart"
              aria-label={cartItems.length ? `سبد خرید، ${toPersianDigits(cartItems.length)} محصول` : "سبد خرید"}
              aria-current={within("/cart") ? "page" : undefined}
            >
              <CartIcon />
              {cartItems.length > 0 && <span className="hd-cart-count" aria-hidden="true">{toPersianDigits(cartItems.length)}</span>}
            </Link>

            {checked ? (
              phone ? (
                <Link className="hd-cta" href="/account" aria-label="حساب من">
                  <svg viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="8" r="3.6" /><path d="M4.5 20c.8-4 3.9-6 7.5-6s6.7 2 7.5 6" /></svg>
                  <span className="hd-cta-label">حساب من</span>
                </Link>
              ) : (
                <Link className="hd-cta" href="/login" aria-label="ورود یا ثبت‌نام">
                  <svg viewBox="0 0 24 24" aria-hidden><circle cx="12" cy="8" r="3.6" /><path d="M4.5 20c.8-4 3.9-6 7.5-6s6.7 2 7.5 6" /></svg>
                  <span className="hd-cta-label">ورود / ثبت‌نام</span>
                </Link>
              )
            ) : (
              <span className="hd-cta hd-cta-ghost" aria-hidden />
            )}

            <button
              type="button"
              className="hd-burger"
              ref={burgerRef}
              aria-controls="hd-navigation"
              aria-expanded={drawer}
              aria-label={drawer ? "بستن منو" : "باز کردن منو"}
              onClick={() => drawer ? closeNavigation() : setDrawer(true)}
            >
              <svg viewBox="0 0 24 24" aria-hidden>
                {drawer ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
              </svg>
            </button>
          </div>
        </div>
      </header>
      <FindDestination subjects={subjects} dialog={finder} />
    </>
  );
}
