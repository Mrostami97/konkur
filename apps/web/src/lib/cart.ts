"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "konkur:cart:v1";
export const CART_LIMIT = 50;

export interface CartItem {
  productId: string;
  title: string;
  amountRial: number;
}

interface CheckoutAttempt {
  userId: string;
  key: string;
  totalRial: number;
}

interface Cart {
  ready: boolean;
  items: CartItem[];
  discountCode: string | null;
  checkoutKey: string | null;
  attempt: CheckoutAttempt | null;
}

const EMPTY_CART: Cart = { ready: false, items: [], discountCode: null, checkoutKey: null, attempt: null };
const listeners = new Set<() => void>();
let current: Cart | undefined;

function readCart(): Cart {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    const parsed: Partial<Cart> | null = saved ? JSON.parse(saved) : null;
    if (Array.isArray(parsed?.items)) {
      const validItems = parsed.items.filter((item) =>
        typeof item?.productId === "string" && typeof item.title === "string" &&
        Number.isSafeInteger(item.amountRial) && item.amountRial >= 0,
      );
      const items = Array.from(new Map(validItems.map((item) => [item.productId, item])).values()).slice(0, CART_LIMIT);
      const checkoutKey = items.length > 0 && typeof parsed.checkoutKey === "string" ? parsed.checkoutKey : null;
      const attempt = parsed.attempt;
      return {
        ready: true,
        items,
        discountCode: typeof parsed.discountCode === "string" ? parsed.discountCode.slice(0, 40) : null,
        checkoutKey,
        attempt: checkoutKey && attempt?.key === checkoutKey &&
          typeof attempt.userId === "string" && Number.isSafeInteger(attempt.totalRial) && attempt.totalRial >= 0
          ? attempt
          : null,
      };
    }
  } catch {
    // The cart remains usable in the current tab if storage is unavailable.
    if (current) return current;
  }
  return { ...EMPTY_CART, ready: true };
}

function getCart() {
  return (current ??= readCart());
}

function onStorage(event: StorageEvent) {
  if (event.key !== STORAGE_KEY && event.key !== null) return;
  current = readCart();
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) {
    current = readCart();
    window.addEventListener("storage", onStorage);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

function saveCart(cart: Cart) {
  current = cart;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Keep the tab's in-memory state when storage is unavailable.
  }
  listeners.forEach((listener) => listener());
}

export function useCart() {
  return useSyncExternalStore(subscribe, getCart, () => EMPTY_CART);
}

function saveSelection(cart: Cart, items: CartItem[], discountCode: string | null) {
  // Tabs with the same selection use the same buyer-scoped retry key.
  saveCart({
    ...cart,
    items,
    discountCode,
    checkoutKey: items.length ? window.crypto.randomUUID() : null,
    attempt: null,
  });
}

export function addCartItem(item: CartItem) {
  const cart = getCart();
  if (cart.items.some((existing) => existing.productId === item.productId)) return true;
  if (cart.items.length >= CART_LIMIT) return false;
  saveSelection(cart, [...cart.items, item], cart.discountCode);
  return true;
}

export function removeCartItem(productId: string) {
  const cart = getCart();
  const items = cart.items.filter((item) => item.productId !== productId);
  saveSelection(cart, items, items.length ? cart.discountCode : null);
}

export function setCartDiscountCode(discountCode: string | null) {
  const cart = getCart();
  if (cart.discountCode === discountCode) return;
  saveSelection(cart, cart.items, discountCode);
}

export function beginCartCheckout(userId: string, totalRial: number, checkoutKey: string | null) {
  const cart = getCart();
  if (cart.checkoutKey !== checkoutKey) return null;
  if (cart.attempt?.userId === userId) return cart.attempt;
  // A retry uses the same key and amount, even after a page refresh.
  const key = checkoutKey ?? window.crypto.randomUUID();
  const attempt = { userId, totalRial, key };
  saveCart({ ...cart, checkoutKey: key, attempt });
  return attempt;
}

export function rejectCartCheckout(checkoutKey: string) {
  const cart = getCart();
  if (cart.attempt?.key === checkoutKey) saveCart({ ...cart, attempt: null });
}

export function finishCartCheckout(productIds: string[], discountCode: string | null, checkoutKey: string) {
  const cart = getCart();
  if (cart.attempt && cart.attempt.key !== checkoutKey) return;
  const items = cart.items.filter((item) => !productIds.includes(item.productId));
  saveSelection(cart, items, items.length === 0 || cart.discountCode === discountCode ? null : cart.discountCode);
}