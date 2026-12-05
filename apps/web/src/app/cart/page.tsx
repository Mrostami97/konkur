import type { Metadata } from "next";
import { PRIVATE_PAGE_METADATA } from "../../lib/seo";
import { CartCheckout } from "./CartCheckout";
import "./cart.css";

export const metadata: Metadata = {
  ...PRIVATE_PAGE_METADATA,
  title: "سبد خرید",
};

export default function CartPage() {
  return <CartCheckout />;
}