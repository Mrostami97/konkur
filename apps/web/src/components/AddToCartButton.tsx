"use client";

import Link from "next/link";
import { useState } from "react";
import { addCartItem, CART_LIMIT, type CartItem, useCart } from "../lib/cart";
import { toPersianDigits } from "../lib/format";
import { Button } from "./ds";

export function AddToCartButton({ productId, title, amountRial, label = "افزودن به سبد خرید" }: CartItem & { label?: string }) {
  const { items, ready } = useCart();
  const [added, setAdded] = useState(false);
  const [atLimit, setAtLimit] = useState(false);
  const inCart = items.some((item) => item.productId === productId);

  return (
    <span className="cart-action">
      {inCart ? (
        <Link className="ds-btn ds-btn-secondary" href="/cart" aria-label={`مشاهدهٔ سبد خرید، شامل ${title}`}>
          مشاهدهٔ سبد خرید
        </Link>
      ) : (
        <Button
          type="button"
          variant="primary"
          disabled={!ready}
          aria-busy={!ready || undefined}
          aria-label={`افزودن ${title} به سبد خرید`}
          onClick={() => {
            const success = addCartItem({ productId, title, amountRial });
            setAdded(success);
            setAtLimit(!success);
          }}
        >
          {label}
        </Button>
      )}
      <span className="sr-only" role="status">{added && inCart ? `${title} به سبد اضافه شد.` : ""}</span>
      {atLimit && !inCart && items.length >= CART_LIMIT && (
        <span className="cart-add-error" role="alert">هر سفارش حداکثر {toPersianDigits(CART_LIMIT)} محصول می‌پذیرد.</span>
      )}
    </span>
  );
}