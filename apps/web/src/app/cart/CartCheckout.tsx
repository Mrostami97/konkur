"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { CartIcon } from "../../components/CartIcon";
import { Alert, Button, Card, Input } from "../../components/ds";
import { ApiError, apiFetch } from "../../lib/api";
import {
  beginCartCheckout,
  finishCartCheckout,
  rejectCartCheckout,
  removeCartItem,
  setCartDiscountCode,
  useCart,
} from "../../lib/cart";
import { formatRial, toPersianDigits } from "../../lib/format";

const LOGIN_URL = "/login?next=%2Fcart";

interface CartQuote {
  code: string | null;
  subtotalRial: number;
  discountRial: number;
  totalRial: number;
  items: { productId: string; title: string; subtotalRial: number; discountRial: number; totalRial: number }[];
}

type Session = { state: "loading" | "guest" | "error" } | { state: "signed-in"; userId: string };
type QuoteResult = { key: string; quote: CartQuote } | { key: string; error: Error };

export function CartCheckout() {
  const router = useRouter();
  const cart = useCart();
  const productIds = useMemo(() => cart.items.map((item) => item.productId), [cart.items]);
  const [session, setSession] = useState<Session>({ state: "loading" });
  const [sessionCheck, setSessionCheck] = useState(0);
  const [quoteResult, setQuoteResult] = useState<QuoteResult | null>(null);
  const [quoteCheck, setQuoteCheck] = useState(0);
  const [draftCode, setDraftCode] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [checkoutMessage, setCheckoutMessage] = useState<{ text: string; tone: "danger" | "warning" } | null>(null);
  const submittingRef = useRef(false);

  const userId = session.state === "signed-in" ? session.userId : null;
  const pendingAttempt = cart.attempt && cart.attempt.userId === userId ? cart.attempt : null;
  const request = useMemo(() => ({
    productIds,
    ...(cart.discountCode ? { discountCode: cart.discountCode } : {}),
  }), [productIds, cart.discountCode]);
  const quoteKey = JSON.stringify([userId, request, quoteCheck]);
  const currentResult = quoteResult?.key === quoteKey ? quoteResult : null;
  const quote = currentResult && "quote" in currentResult ? currentResult.quote : null;
  const quoteError = currentResult && "error" in currentResult ? currentResult.error : null;
  const unavailableId = quoteError instanceof ApiError && quoteError.code === "CART_PRODUCT_UNAVAILABLE"
    ? quoteError.details?.productId
    : null;

  useEffect(() => {
    let active = true;
    apiFetch<{ user: { id: string } | null }>("/auth/session")
      .then(({ user }) => {
        if (active) setSession(user ? { state: "signed-in", userId: user.id } : { state: "guest" });
      })
      .catch(() => {
        if (active) setSession({ state: "error" });
      });
    return () => { active = false; };
  }, [sessionCheck]);

  useEffect(() => {
    if (!userId || request.productIds.length === 0 || pendingAttempt) return;
    let active = true;
    apiFetch<CartQuote>("/checkout/cart/quote", { method: "POST", body: request })
      .then((response) => {
        if (!Array.isArray(response?.items) || !Number.isSafeInteger(response.totalRial)) {
          throw new Error("پاسخ محاسبهٔ مبلغ سبد کامل نبود.");
        }
        if (active) setQuoteResult({ key: quoteKey, quote: response });
      })
      .catch((error: unknown) => {
        if (!active) return;
        if (error instanceof ApiError && error.status === 401) {
          setSession({ state: "guest" });
          return;
        }
        setQuoteResult({
          key: quoteKey,
          error: error instanceof Error ? error : new Error("محاسبهٔ مبلغ سبد ممکن نشد."),
        });
      });
    return () => { active = false; };
  }, [userId, request, quoteKey, pendingAttempt]);

  function applyCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = (draftCode ?? cart.discountCode ?? "").trim();
    if (!code) return;
    setDraftCode(null);
    setCheckoutMessage(null);
    setCartDiscountCode(code);
    setQuoteCheck((previous) => previous + 1);
    if (session.state === "guest") router.push(LOGIN_URL);
  }

  function removeCode() {
    setDraftCode(null);
    setCheckoutMessage(null);
    setCartDiscountCode(null);
  }

  async function submitOrder() {
    const totalRial = pendingAttempt?.totalRial ?? quote?.totalRial;
    if (!userId || totalRial === undefined || submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);
    setCheckoutMessage(null);

    let checkoutKey: string | undefined;
    try {
      const attempt = beginCartCheckout(userId, totalRial, cart.checkoutKey);
      if (!attempt) throw new Error("سبد خرید در زبانهٔ دیگری تغییر کرده است. محصولات را بررسی کن.");
      checkoutKey = attempt.key;
      const order = await apiFetch<{ id: string }>("/checkout/cart", {
        method: "POST",
        body: { ...request, expectedTotalRial: attempt.totalRial, checkoutKey },
      });
      if (!order?.id) throw new Error("پاسخ ثبت سفارش کامل نبود. ثبت سفارش را دوباره بررسی کن.");
      finishCartCheckout(productIds, cart.discountCode, checkoutKey);
      router.push(`/account/orders/${order.id}`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        setSession({ state: "guest" });
        router.push(LOGIN_URL);
        return;
      }

      // A lost response may hide an order that already used the discount code.
      // Keep its checkout key so a retry can recover that same order.
      if (checkoutKey && error instanceof ApiError &&
        error.status >= 400 && error.status < 500 && ![408, 425, 429].includes(error.status)) {
        rejectCartCheckout(checkoutKey);
        setQuoteCheck((previous) => previous + 1);
      }
      const priceChanged = error instanceof ApiError && error.code === "CART_TOTAL_CHANGED";
      setCheckoutMessage({
        text: priceChanged
          ? "مبلغ سفارش تغییر کرده است. مبلغ تازه را بررسی کن و دوباره ادامه بده."
          : error instanceof Error ? error.message : "ثبت سفارش انجام نشد.",
        tone: priceChanged ? "warning" : "danger",
      });
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  const quoteItems = new Map(quote?.items.map((item) => [item.productId, item]));
  const listedSubtotal = cart.items.reduce((sum, item) => sum + item.amountRial, 0);
  const payable = pendingAttempt?.totalRial ?? quote?.totalRial;
  const codeInput = draftCode ?? cart.discountCode ?? "";
  const cartBusy = session.state === "loading" || (userId !== null && !currentResult && !pendingAttempt);

  return (
    <main className="cart-page">
      <header className="cart-heading">
        <h1>سبد خرید</h1>
        {cart.items.length > 0 && <Link className="ds-btn ds-btn-secondary" href="/products">ادامهٔ خرید</Link>}
      </header>

      {!cart.ready ? (
        <p role="status" className="ds-subtitle">در حال نمایش سبد خرید…</p>
      ) : cart.items.length === 0 ? (
        <Card className="cart-empty">
          <span className="cart-empty-icon"><CartIcon /></span>
          <h2>سبد خرید خالی است</h2>
          <Link className="ds-btn ds-btn-primary" href="/products">مشاهدهٔ محصولات</Link>
        </Card>
      ) : (
        <div className="cart-layout">
          <section aria-labelledby="cart-items-title">
            <Card className="cart-items" padded={false}>
              <h2 id="cart-items-title">محصولات سبد <small>{toPersianDigits(cart.items.length)} محصول</small></h2>
              <ul>
                {cart.items.map((item) => {
                  const priced = quoteItems.get(item.productId);
                  const title = priced?.title ?? item.title;
                  return (
                    <li key={item.productId} className="cart-item">
                      <div>
                        <h3>{title}</h3>
                        {unavailableId === item.productId && <p className="cart-item-unavailable">فعلاً قابل خرید نیست.</p>}
                      </div>
                      <div className="cart-item-cost tnum">
                        {priced && priced.discountRial > 0 && <s>{formatRial(priced.subtotalRial)}</s>}
                        <strong>{formatRial(priced?.totalRial ?? item.amountRial)}</strong>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label={`حذف ${title} از سبد خرید`}
                        disabled={submitting}
                        onClick={() => {
                          setCheckoutMessage(null);
                          removeCartItem(item.productId);
                        }}
                      >
                        حذف
                      </Button>
                    </li>
                  );
                })}
              </ul>
            </Card>
          </section>

          <section aria-labelledby="cart-summary-title">
            <Card className="cart-summary">
              <h2 id="cart-summary-title">خلاصهٔ سفارش</h2>

              {quote?.code || pendingAttempt ? (
                cart.discountCode && (
                  <div className="cart-code-applied">
                    <span>کد تخفیف <bdi dir="ltr">{quote?.code ?? cart.discountCode}</bdi></span>
                    <Button type="button" variant="ghost" size="sm" disabled={submitting} onClick={removeCode}>
                      برداشتن کد
                    </Button>
                  </div>
                )
              ) : (
                <>
                  <form className="cart-code" onSubmit={applyCode}>
                    <label htmlFor="cart-code">کد تخفیف</label>
                    <div>
                      <Input
                        id="cart-code"
                        dir="ltr"
                        value={codeInput}
                        onChange={(event) => setDraftCode(event.target.value)}
                        maxLength={40}
                        autoComplete="off"
                        spellCheck={false}
                      />
                      <Button type="submit" disabled={!codeInput.trim() || cartBusy || session.state === "error"}>اعمال</Button>
                    </div>
                  </form>
                  {cart.discountCode && (
                    <Button type="button" variant="ghost" size="sm" onClick={removeCode}>برداشتن کد</Button>
                  )}
                </>
              )}

              <dl className="cart-totals" aria-live="polite">
                <div>
                  <dt>{quote ? "جمع قیمت محصولات" : "جمع قیمت‌های نمایش‌داده‌شده"}</dt>
                  <dd>{formatRial(quote?.subtotalRial ?? listedSubtotal)}</dd>
                </div>
                {quote && quote.discountRial > 0 && (
                  <div className="cart-discount">
                    <dt>تخفیف</dt>
                    <dd>{formatRial(quote.discountRial)}</dd>
                  </div>
                )}
                <div className="cart-payable">
                  <dt>مبلغ قابل پرداخت</dt>
                  <dd>{payable === undefined ? "—" : payable === 0 ? "رایگان" : formatRial(payable)}</dd>
                </div>
              </dl>

              {checkoutMessage && <Alert tone={checkoutMessage.tone}>{checkoutMessage.text}</Alert>}
              {quoteError && !pendingAttempt && <Alert tone="danger">{quoteError.message}</Alert>}

              {session.state === "guest" ? (
                <>
                  <p className="ds-subtitle">برای اعمال تخفیف و ثبت سفارش وارد حساب شو.</p>
                  <Link className="ds-btn ds-btn-primary" href={LOGIN_URL}>ورود و ادامهٔ خرید</Link>
                </>
              ) : session.state === "error" ? (
                <>
                  <Alert tone="danger">بررسی حساب کاربری ممکن نشد.</Alert>
                  <Button type="button" onClick={() => {
                    setSession({ state: "loading" });
                    setSessionCheck((previous) => previous + 1);
                  }}>
                    دوباره تلاش کن
                  </Button>
                </>
              ) : (
                <>
                  {pendingAttempt && !submitting ? (
                    <p className="ds-subtitle">برای پیگیری نتیجه، همان درخواست قبلی با مبلغ نمایش‌داده‌شده دوباره بررسی می‌شود.</p>
                  ) : payable !== 0 && payable !== undefined ? (
                    <p className="ds-subtitle">پس از ثبت سفارش، مبلغ را یک‌جا کارت‌به‌کارت کن و یک رسید ثبت کن.</p>
                  ) : null}

                  {quoteError && !pendingAttempt ? (
                    <Button type="button" onClick={() => setQuoteCheck((previous) => previous + 1)}>بررسی دوبارهٔ مبلغ</Button>
                  ) : (
                    <Button type="button" variant="primary" loading={submitting} disabled={cartBusy || payable === undefined} onClick={submitOrder}>
                      {cartBusy ? "در حال بررسی سبد…" : pendingAttempt ? "پیگیری ثبت سفارش" : payable === 0 ? "ثبت سفارش رایگان" : "ثبت سفارش و ادامه به پرداخت"}
                    </Button>
                  )}
                </>
              )}
            </Card>
          </section>
        </div>
      )}
    </main>
  );
}