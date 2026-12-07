"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch, ApiError } from "../../../lib/api";
import { toPersianDigits } from "../../../lib/format";
import { SUBJECT_NAMES, subjectName } from "../../../content/subject-names";
import { OUTSIDE_1406_SUBJECTS } from "../../../lib/syllabus";
import {
  AdminPageHeader,
  Alert,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  DataState,
  Field,
  FieldRow,
  Input,
  Pagination,
  Select,
  TableWrap,
  Textarea,
} from "../../../components/ds";

interface Course { id: string; title: string }
interface SellableResource { id: string; title: string; accessMode: string; reviewStatus: string }
interface AdminUser { id: string; phone: string; name?: string | null }

interface AdminEntitlement {
  id: string;
  userId: string;
  productId: string;
  grantedVia: "ORDER" | "GIFT" | "TRIAL" | "MANUAL";
  reason: string | null;
  startAt: string;
  endAt: string | null;
  revokedAt: string | null;
  createdAt: string;
  status: "ACTIVE" | "REVOKED" | "EXPIRED" | "SCHEDULED";
  user: { id: string; phone: string; name: string | null };
  product: {
    id: string;
    slug: string;
    title: string;
    kind: string;
    questionBankSubjects: string[];
  };
}

/** Normalizes Persian and Arabic-Indic digits to ASCII digits for phone search. */
function toAsciiDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

/** A bank subject by name, including the few the bank holds outside the 1406 syllabus. */
const bankSubjectName = (code: string) => OUTSIDE_1406_SUBJECTS[code] ?? subjectName(code);

/** How a person reads in a picker: name first when there is one. */
const userLabel = (user: AdminUser) => (user.name ? `${user.name} · ${toPersianDigits(user.phone)}` : toPersianDigits(user.phone));

const CANONICAL_PICKER_SUBJECTS = SUBJECT_NAMES.filter(
  (item) => item.code !== "data-structures" && item.code !== "algorithms",
);

interface Product {
  id: string;
  slug: string;
  title: string;
  kind: ProductKind;
  isActive: boolean;
  prices: { amountRial: number; compareAtRial: number | null; isActive: boolean }[];
  questionBankGrants?: { subjectCode: string }[];
}

interface Order {
  id: string;
  status: string;
  totalAmountRial: number;
  discountRial: number;
  user: { phone: string };
}

type ProductKind = "COURSE" | "RESOURCE" | "BUNDLE" | "QUESTION_BANK";
type GrantMode = "SUBJECT_BANK" | "PRODUCT";

const KINDS: { value: ProductKind; label: string; note: string }[] = [
  { value: "COURSE", label: "دوره", note: "فقط یک دوره را باز می‌کند. بانک سؤال جدا فروخته می‌شود؛ برای فروش دوره و بانک با هم، «بسته» بسازید." },
  { value: "QUESTION_BANK", label: "بانک سؤال", note: "فقط بانک سؤال یک درس را باز می‌کند و مستقل از دوره فروخته می‌شود." },
  { value: "RESOURCE", label: "منبع", note: "دسترسی به یک منبع آموزشی، مثلاً یک جزوهٔ PDF. منبع باید «پولی؛ با دسترسی فعال» و منتشرشده باشد." },
  { value: "BUNDLE", label: "بسته", note: "ترکیبی از چند مورد بالا." },
];
const kindLabel = (kind: string) => KINDS.find((item) => item.value === kind)?.label ?? (kind === "CONSULTATION" ? "مشاوره" : kind);

const GRANT_VIA_LABEL: Record<string, string> = {
  ORDER: "خرید",
  GIFT: "هدیه",
  TRIAL: "آزمایشی",
  MANUAL: "جبرانی",
};

const ENTITLEMENT_STATUS: Record<AdminEntitlement["status"], { label: string; tone: "success" | "neutral" | "warning" | "danger" }> = {
  ACTIVE: { label: "فعال", tone: "success" },
  SCHEDULED: { label: "زمان‌بندی‌شده", tone: "warning" },
  EXPIRED: { label: "منقضی", tone: "neutral" },
  REVOKED: { label: "لغوشده", tone: "danger" },
};

const ORDER_STATUS: Record<string, { label: string; tone: "neutral" | "success" | "warning" | "danger" }> = {
  PENDING: { label: "در انتظار پرداخت", tone: "warning" },
  PAID: { label: "پرداخت‌شده", tone: "success" },
  FAILED: { label: "ناموفق", tone: "danger" },
  CANCELLED: { label: "لغوشده", tone: "neutral" },
  CANCELED: { label: "لغوشده", tone: "neutral" },
  REFUNDED: { label: "بازگردانده‌شده", tone: "neutral" },
};

const PAGE_SIZE = 20;
const activePrice = (product: Product) => product.prices.find((price) => price.isActive);

const faDate = (iso: string) =>
  new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "short",
    day: "numeric",
  }).format(new Date(iso));

/** Clear option label so a video course is never confused with a question bank. */
function productGrantLabel(product: Product): string {
  const banks = product.questionBankGrants ?? [];
  const bankSummary = banks.length
    ? ` · بانک: ${banks.length > 3 ? `${toPersianDigits(banks.length)} درس` : banks.map((g) => bankSubjectName(g.subjectCode)).join("، ")}`
    : product.kind === "COURSE"
      ? " · فقط دورهٔ ویدیویی (بدون بانک سؤال)"
      : "";
  return `${product.title} [${kindLabel(product.kind)}${bankSummary}]`;
}

/** The API's reasons for refusing a product, in Persian. */
function productRefusal(err: unknown) {
  const message = err instanceof ApiError ? err.reason : err instanceof Error ? err.message : "";
  if (/slug already exists/i.test(message)) return "این نشانی یکتا (slug) را محصول دیگری دارد؛ نشانی دیگری بنویسید، مثلاً با پسوند -2.";
  if (/slug must be kebab-case/i.test(message)) return "نشانی یکتا فقط حروف کوچک لاتین، عدد و خط تیره است؛ مثلاً os-handout.";
  if (/COURSE products/i.test(message)) return "برای محصول «دوره»، دوره را انتخاب کنید.";
  if (/RESOURCE products/i.test(message)) return "برای محصول «منبع»، منبع (جزوه) را انتخاب کنید. فقط منبع‌های پولیِ منتشرشده در فهرست‌اند.";
  if (/QUESTION_BANK products/i.test(message)) return "برای محصول «بانک سؤال» دقیقاً یک کد درس بنویسید.";
  if (/BUNDLE products/i.test(message)) return "«بسته» باید دست‌کم دو چیز را باز کند: دوره، منبع یا بانک سؤال.";
  return err instanceof Error && err.message ? err.message : "ساخت محصول ناموفق بود.";
}

export default function CommerceAdminPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [resources, setResources] = useState<SellableResource[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [entitlements, setEntitlements] = useState<AdminEntitlement[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [orderPage, setOrderPage] = useState(1);
  const [entitlementPage, setEntitlementPage] = useState(1);
  const [entitlementQuery, setEntitlementQuery] = useState("");

  const [slug, setSlug] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [kind, setKind] = useState<ProductKind>("COURSE");
  const [courseId, setCourseId] = useState("");
  const [resourceId, setResourceId] = useState("");
  const [bankSubjects, setBankSubjects] = useState<string[]>([]);
  // Subjects the bank actually holds, with their question counts (GET /questions/counts).
  const [bankCounts, setBankCounts] = useState<{ code: string; count: number }[]>([]);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createNotice, setCreateNotice] = useState<string | null>(null);

  const [priceProductId, setPriceProductId] = useState("");
  const [amountRial, setAmountRial] = useState("");
  const [compareAtRial, setCompareAtRial] = useState("");
  const [pricing, setPricing] = useState(false);
  const [priceError, setPriceError] = useState<string | null>(null);

  const [grantMode, setGrantMode] = useState<GrantMode>("SUBJECT_BANK");
  const [userSearch, setUserSearch] = useState("");
  const [grantUserId, setGrantUserId] = useState("");
  const [grantSubjectCode, setGrantSubjectCode] = useState("");
  const [grantProductId, setGrantProductId] = useState("");
  const [grantVia, setGrantVia] = useState<"GIFT" | "TRIAL" | "MANUAL">("GIFT");
  const [grantReason, setGrantReason] = useState("");
  const [granting, setGranting] = useState(false);
  const [grantError, setGrantError] = useState<string | null>(null);
  const [grantNotice, setGrantNotice] = useState<string | null>(null);
  const [grantConfirm, setGrantConfirm] = useState(false);

  const [revokeTarget, setRevokeTarget] = useState<AdminEntitlement | null>(null);
  const [revokeReason, setRevokeReason] = useState("");
  const [revoking, setRevoking] = useState(false);
  const [revokeError, setRevokeError] = useState<string | null>(null);

  const [productAction, setProductAction] = useState<{ product: Product; kind: "activate" | "deactivate" | "delete" } | null>(null);
  const [productBusy, setProductBusy] = useState(false);
  const [productError, setProductError] = useState<string | null>(null);

  async function runProductAction() {
    const action = productAction;
    if (!action) return;
    setProductBusy(true);
    setProductError(null);
    try {
      await apiFetch(
        action.kind === "delete" ? `/admin/products/${action.product.id}` : `/admin/products/${action.product.id}/${action.kind}`,
        { method: action.kind === "delete" ? "DELETE" : "POST" },
      );
      setProductAction(null);
      await load();
    } catch (err) {
      setProductError(err instanceof Error ? err.message : "انجام این کار ممکن نشد.");
      setProductAction(null);
    } finally {
      setProductBusy(false);
    }
  }

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [nextCourses, nextResources, nextProducts, userResponse, nextEntitlements, nextOrders] = await Promise.all([
        apiFetch<Course[]>("/admin/courses").catch(() => []),
        apiFetch<SellableResource[]>("/admin/resources").catch(() => []),
        apiFetch<Product[]>("/admin/products"),
        apiFetch<{ users: AdminUser[] }>("/admin/users").catch(() => ({ users: [] })),
        apiFetch<AdminEntitlement[]>("/admin/entitlements").catch(() => []),
        apiFetch<Order[]>("/admin/orders"),
      ]);
      setCourses(nextCourses);
      setResources(nextResources);
      setProducts(nextProducts);
      setUsers(userResponse.users);
      setEntitlements(nextEntitlements);
      setOrders(nextOrders);
      apiFetch<{ subjects: Record<string, number> }>("/questions/counts")
        .then((counts) =>
          setBankCounts(
            Object.entries(counts.subjects)
              .filter(([, count]) => count > 0)
              .map(([code, count]) => ({ code, count }))
              .sort((a, b) => b.count - a.count),
          ),
        )
        .catch(() => setBankCounts([]));
    } catch (err) {
      setError(err instanceof Error ? err.message : "خواندن داده‌های فروش ممکن نشد.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const subjectOptions = useMemo(() => {
    if (bankCounts.length > 0) return bankCounts;
    return CANONICAL_PICKER_SUBJECTS.map((item) => ({ code: item.code, count: 0 }));
  }, [bankCounts]);

  const filteredUsers = useMemo(() => {
    const ordered = [...users].reverse();
    const raw = userSearch.trim();
    if (!raw) return ordered;
    const ascii = toAsciiDigits(raw).toLowerCase();
    const digitsOnly = ascii.replace(/[^0-9]/g, "");
    return ordered.filter((user) => {
      if (user.id === grantUserId) return true;
      const phoneAscii = toAsciiDigits(user.phone);
      const nameMatch = (user.name ?? "").toLowerCase().includes(ascii);
      const phoneMatch = digitsOnly.length > 0 ? phoneAscii.includes(digitsOnly) : phoneAscii.includes(ascii);
      return nameMatch || phoneMatch;
    });
  }, [users, userSearch, grantUserId]);

  // If the admin typed a unique phone number that matches exactly one user, pre-select them.
  useEffect(() => {
    const raw = userSearch.trim();
    if (!raw) return;
    const ascii = toAsciiDigits(raw).toLowerCase();
    const digitsOnly = ascii.replace(/[^0-9]/g, "");
    const exactMatches = users.filter((user) => {
      const phoneAscii = toAsciiDigits(user.phone);
      const nameMatch = (user.name ?? "").toLowerCase().includes(ascii);
      const phoneMatch = digitsOnly.length > 0 ? phoneAscii.includes(digitsOnly) : phoneAscii.includes(ascii);
      return nameMatch || phoneMatch;
    });
    if (exactMatches.length === 1 && exactMatches[0].id !== grantUserId) {
      setGrantUserId(exactMatches[0].id);
    }
  }, [userSearch, users, grantUserId]);

  const filteredEntitlements = useMemo(() => {
    const raw = entitlementQuery.trim();
    if (!raw) return entitlements;
    const ascii = toAsciiDigits(raw).toLowerCase();
    const digitsOnly = ascii.replace(/[^0-9]/g, "");
    return entitlements.filter((item) => {
      const phoneMatch = digitsOnly.length > 0 && toAsciiDigits(item.user.phone).includes(digitsOnly);
      const nameMatch = (item.user.name ?? "").toLowerCase().includes(ascii);
      const productMatch = item.product.title.toLowerCase().includes(ascii);
      const subjectMatch = item.product.questionBankSubjects.some(
        (code) => code.includes(ascii) || bankSubjectName(code).toLowerCase().includes(ascii),
      );
      return phoneMatch || nameMatch || productMatch || subjectMatch;
    });
  }, [entitlements, entitlementQuery]);

  async function createProduct(event: FormEvent) {
    event.preventDefault();
    setCreating(true);
    setCreateError(null);
    setCreateNotice(null);
    const subjectCodes = bankSubjects;
    try {
      const created = await apiFetch<{ id: string; title: string }>("/admin/products", {
        method: "POST",
        body: {
          slug,
          title,
          description,
          kind,
          ...(kind === "COURSE" && courseId ? { courseId } : {}),
          ...(kind === "RESOURCE" && resourceId ? { resourceIds: [resourceId] } : {}),
          ...((kind === "QUESTION_BANK" || kind === "BUNDLE") && subjectCodes.length ? { questionBankSubjectCodes: subjectCodes } : {}),
        },
      });
      setSlug("");
      setTitle("");
      setDescription("");
      setBankSubjects([]);
      setResourceId("");
      await load();
      // The next step is its price: pick the new product there already.
      setPriceProductId(created.id);
      setCreateNotice(`محصول «${created.title}» ساخته شد. حالا در «افزودن قیمت» همین پایین، قیمتش را ثبت کنید تا فروشش باز شود.`);
    } catch (err) {
      setCreateError(productRefusal(err));
    } finally {
      setCreating(false);
    }
  }

  async function addPrice(event: FormEvent) {
    event.preventDefault();
    setPricing(true);
    setPriceError(null);
    try {
      await apiFetch(`/admin/products/${priceProductId}/prices`, {
        method: "POST",
        body: { amountRial: Number(amountRial), ...(compareAtRial.trim() ? { compareAtRial: Number(compareAtRial) } : {}) },
      });
      setAmountRial("");
      setCompareAtRial("");
      await load();
    } catch (err) {
      setPriceError(err instanceof Error ? err.message : "ثبت قیمت ناموفق بود.");
    } finally {
      setPricing(false);
    }
  }

  async function grantEntitlement() {
    setGranting(true);
    setGrantError(null);
    setGrantNotice(null);
    try {
      const targetUser = users.find((user) => user.id === grantUserId);
      const targetUserText = targetUser ? userLabel(targetUser) : "کاربر انتخاب‌شده";
      if (grantMode === "SUBJECT_BANK") {
        const result = await apiFetch<{ product: { title: string }; subjectCode: string }>(
          "/admin/entitlements/grant-subject-bank",
          {
            method: "POST",
            body: {
              userId: grantUserId,
              subjectCode: grantSubjectCode,
              grantedVia: grantVia,
              reason: grantReason.trim(),
            },
          },
        );
        setGrantNotice(
          `دسترسی «${result.product.title}» (${bankSubjectName(result.subjectCode)}) برای ${targetUserText} فعال شد و اکنون همهٔ تست‌ها و پاسخ‌های تشریحی این درس در حسابش باز است.`,
        );
      } else {
        const targetProduct = products.find((product) => product.id === grantProductId);
        await apiFetch("/admin/entitlements/grant", {
          method: "POST",
          body: {
            userId: grantUserId,
            productId: grantProductId,
            grantedVia: grantVia,
            reason: grantReason.trim(),
          },
        });
        setGrantNotice(`دسترسی «${targetProduct?.title ?? "محصول"}» برای ${targetUserText} فعال شد.`);
      }
      setGrantReason("");
      setGrantConfirm(false);
      await load();
    } catch (err) {
      setGrantError(err instanceof Error ? err.message : "اعطای دسترسی ناموفق بود.");
      setGrantConfirm(false);
    } finally {
      setGranting(false);
    }
  }

  async function revokeEntitlement() {
    if (!revokeTarget) return;
    setRevoking(true);
    setRevokeError(null);
    try {
      await apiFetch(`/admin/entitlements/${revokeTarget.id}/revoke`, {
        method: "POST",
        body: revokeReason.trim() ? { reason: revokeReason.trim() } : {},
      });
      setRevokeTarget(null);
      setRevokeReason("");
      await load();
    } catch (err) {
      setRevokeError(err instanceof Error ? err.message : "لغو دسترسی ناموفق بود.");
    } finally {
      setRevoking(false);
    }
  }

  const visibleOrders = orders.slice((orderPage - 1) * PAGE_SIZE, orderPage * PAGE_SIZE);
  const visibleEntitlements = filteredEntitlements.slice((entitlementPage - 1) * PAGE_SIZE, entitlementPage * PAGE_SIZE);
  const grantedUser = users.find((user) => user.id === grantUserId);
  const grantedProduct = products.find((product) => product.id === grantProductId);
  const grantedTargetTitle =
    grantMode === "SUBJECT_BANK"
      ? grantSubjectCode
        ? `بانک سؤال ${bankSubjectName(grantSubjectCode)}`
        : ""
      : grantedProduct?.title ?? "";
  const selectedCourseWithoutBank =
    grantMode === "PRODUCT" &&
    grantedProduct?.kind === "COURSE" &&
    (grantedProduct.questionBankGrants?.length ?? 0) === 0;

  return (
    <>
      <AdminPageHeader
        title="فروش و دسترسی‌ها"
        description="محصول تعیین می‌کند خرید چه چیزی را باز می‌کند. برای فعال‌سازی بانک سؤال تک‌درس نیازی به ساخت محصول جدا نیست؛ در کارت «اعطای دسترسی» مستقیماً درس را انتخاب کنید."
      />

      <div className="ds-stack-lg">
        <Card>
          <h2 className="ds-card-title">اعطای دسترسی (بانک تک‌درس یا محصول)</h2>
          <p className="ds-subtitle" style={{ marginTop: "var(--sp-2)" }}>
            برای فعال‌سازی بانک سؤال یک درس، هدیه، دورهٔ آزمایشی یا جبران خطا. دسترسی همان لحظه در بانک سؤال و پنل دانشجو فعال می‌شود.
          </p>
          <form
            className="ds-form"
            onSubmit={(event) => {
              event.preventDefault();
              setGrantError(null);
              setGrantNotice(null);
              setGrantConfirm(true);
            }}
          >
            <FieldRow>
              <Field label="جست‌وجوی سریع کاربر" hint="شماره موبایل (فارسی یا انگلیسی) یا نام کاربر را بنویسید">
                {(props) => (
                  <Input
                    {...props}
                    value={userSearch}
                    onChange={(event) => setUserSearch(event.target.value)}
                    placeholder="مثلاً 0912 یا علی"
                  />
                )}
              </Field>
              <Field
                label="کاربر"
                hint={
                  userSearch.trim()
                    ? `${toPersianDigits(filteredUsers.length)} کاربر مطابق جست‌وجو`
                    : `${toPersianDigits(users.length)} کاربر ثبت‌نام‌شده`
                }
                required
              >
                {(props) => (
                  <Select {...props} value={grantUserId} onChange={(event) => setGrantUserId(event.target.value)} required>
                    <option value="">کاربر را انتخاب کنید</option>
                    {filteredUsers.map((user) => (
                      <option key={user.id} value={user.id}>
                        {userLabel(user)}
                      </option>
                    ))}
                  </Select>
                )}
              </Field>
            </FieldRow>

            <FieldRow>
              <Field label="نوع دسترسی برای فعال‌سازی" required>
                {(props) => (
                  <Select
                    {...props}
                    value={grantMode}
                    onChange={(event) => {
                      setGrantMode(event.target.value as GrantMode);
                      setGrantError(null);
                    }}
                  >
                    <option value="SUBJECT_BANK">بانک سؤال تک‌درس (مستقیم — بدون نیاز به ساخت محصول)</option>
                    <option value="PRODUCT">محصول موجود (دوره، جزوه، بستهٔ کامل یا مشاوره)</option>
                  </Select>
                )}
              </Field>

              {grantMode === "SUBJECT_BANK" ? (
                <Field
                  label="بانک کدام درس فعال شود؟"
                  hint="همهٔ تست‌ها، کلیدها، پاسخ‌های تشریحی و آزمون‌ساز همین درس برای کاربر باز می‌شود"
                  required
                >
                  {(props) => (
                    <Select
                      {...props}
                      value={grantSubjectCode}
                      onChange={(event) => setGrantSubjectCode(event.target.value)}
                      required
                    >
                      <option value="">درس را انتخاب کنید</option>
                      {subjectOptions.map((subject) => (
                        <option key={subject.code} value={subject.code}>
                          {bankSubjectName(subject.code)}
                          {subject.count > 0 ? ` · ${toPersianDigits(subject.count)} سؤال` : ""}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
              ) : (
                <Field label="محصول" required>
                  {(props) => (
                    <Select {...props} value={grantProductId} onChange={(event) => setGrantProductId(event.target.value)} required>
                      <option value="">محصول را انتخاب کنید</option>
                      {products.map((product) => (
                        <option key={product.id} value={product.id}>
                          {productGrantLabel(product)}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
              )}
            </FieldRow>

            {selectedCourseWithoutBank && (
              <Alert tone="warning">
                توجه: «{grantedProduct?.title}» از نوع <strong>دورهٔ ویدیویی</strong> است و بانک سؤال درس را فعال نمی‌کند. اگر می‌خواهید بانک تست تک‌درس فعال شود، در فیلد بالا «بانک سؤال تک‌درس» را انتخاب کنید.
              </Alert>
            )}

            <FieldRow>
              <Field label="نوع اعطا" required>
                {(props) => (
                  <Select {...props} value={grantVia} onChange={(event) => setGrantVia(event.target.value as "GIFT" | "TRIAL" | "MANUAL")}>
                    <option value="GIFT">هدیه</option>
                    <option value="TRIAL">آزمایشی</option>
                    <option value="MANUAL">جبرانی / ثبت دستی</option>
                  </Select>
                )}
              </Field>
              <Field label="دلیل" hint="در سوابق حسابرسی ثبت می‌شود؛ بعداً برای پیگیری لازم است" required>
                {(props) => <Input {...props} value={grantReason} onChange={(event) => setGrantReason(event.target.value)} required />}
              </Field>
            </FieldRow>
            {grantError && <Alert tone="danger">{grantError}</Alert>}
            {grantNotice && <Alert tone="success">{grantNotice}</Alert>}
            <div>
              <Button
                type="submit"
                variant="primary"
                disabled={
                  !grantUserId ||
                  !grantReason.trim() ||
                  (grantMode === "SUBJECT_BANK" ? !grantSubjectCode : !grantProductId)
                }
              >
                {grantMode === "SUBJECT_BANK" ? "فعال‌سازی بانک تک‌درس" : "اعطای دسترسی محصول"}
              </Button>
            </div>
          </form>
        </Card>

        <Card padded={false}>
          <div className="ds-card-head" style={{ display: "flex", flexWrap: "wrap", gap: "var(--sp-3)", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h2 className="ds-card-title">دسترسی‌های فعال و اعطاشده</h2>
              <p>فهرست همهٔ دسترسی‌های ثبت‌شده (خرید و اعطای دستی) به همراه بانک‌های بازشده برای هر کاربر.</p>
            </div>
            <div style={{ minWidth: "16rem" }}>
              <Input
                value={entitlementQuery}
                onChange={(event) => {
                  setEntitlementQuery(event.target.value);
                  setEntitlementPage(1);
                }}
                placeholder="جست‌وجو با موبایل، نام یا درس…"
                aria-label="جست‌وجو در دسترسی‌ها"
              />
            </div>
          </div>
          <div className={`ds-card-body ${visibleEntitlements.length && !loading && !error ? "ds-card-body-flush" : ""}`}>
            <DataState
              loading={loading}
              error={error}
              isEmpty={filteredEntitlements.length === 0}
              onRetry={load}
              emptyTitle={entitlementQuery.trim() ? "دسترسی‌ای با این جست‌وجو پیدا نشد" : "هنوز دسترسی‌ای ثبت نشده"}
              emptyDescription={
                entitlementQuery.trim()
                  ? "شماره موبایل یا نام دیگری را امتحان کنید."
                  : "هر خرید تأییدشده یا دسترسی دستی که فعال کنید، همین‌جا دیده می‌شود."
              }
            >
              <TableWrap
                pagination={
                  filteredEntitlements.length > PAGE_SIZE ? (
                    <Pagination
                      page={entitlementPage}
                      pageSize={PAGE_SIZE}
                      total={filteredEntitlements.length}
                      onPageChange={setEntitlementPage}
                    />
                  ) : undefined
                }
              >
                <thead>
                  <tr>
                    <th>کاربر</th>
                    <th>محصول</th>
                    <th>بانک سؤال بازشده</th>
                    <th>از طریق</th>
                    <th>تاریخ</th>
                    <th>وضعیت</th>
                    <th>عملیات</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleEntitlements.map((item) => {
                    const st = ENTITLEMENT_STATUS[item.status] ?? { label: item.status, tone: "neutral" as const };
                    const banks = item.product.questionBankSubjects;
                    return (
                      <tr key={item.id}>
                        <td>
                          <div>{item.user.name ? <strong>{item.user.name}</strong> : null}</div>
                          <div dir="ltr" style={{ textAlign: "right", color: "var(--ink-600)", fontSize: "var(--text-sm)" }}>
                            {toPersianDigits(item.user.phone)}
                          </div>
                        </td>
                        <td>
                          <div>{item.product.title}</div>
                          {item.reason && (
                            <div className="ds-hint" style={{ margin: 0 }}>
                              دلیل: {item.reason}
                            </div>
                          )}
                        </td>
                        <td>
                          {banks.length === 0
                            ? "—"
                            : banks.length > 4
                              ? `کل بانک (${toPersianDigits(banks.length)} درس)`
                              : banks.map((code) => bankSubjectName(code)).join("، ")}
                        </td>
                        <td>{GRANT_VIA_LABEL[item.grantedVia] ?? item.grantedVia}</td>
                        <td>{faDate(item.startAt)}</td>
                        <td>
                          <Badge tone={st.tone}>{st.label}</Badge>
                        </td>
                        <td>
                          {item.status === "ACTIVE" || item.status === "SCHEDULED" ? (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => {
                                setRevokeError(null);
                                setRevokeReason("");
                                setRevokeTarget(item);
                              }}
                            >
                              لغو دسترسی
                            </Button>
                          ) : (
                            "—"
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </TableWrap>
            </DataState>
          </div>
        </Card>

        <Card>
          <h2 className="ds-card-title">محصول تازه</h2>
          <form onSubmit={createProduct} className="ds-form">
            <FieldRow>
              <Field label="نشانی یکتا (slug)" hint="لاتین و با خط تیره، مثلاً algorithms-bank" required>
                {(props) => <Input {...props} value={slug} onChange={(event) => setSlug(event.target.value)} required />}
              </Field>
              <Field label="عنوان محصول" required>
                {(props) => <Input {...props} value={title} onChange={(event) => setTitle(event.target.value)} required />}
              </Field>
            </FieldRow>

            <Field label="توضیح" required>
              {(props) => <Textarea {...props} value={description} onChange={(event) => setDescription(event.target.value)} required />}
            </Field>

            <Field label="نوع محصول" hint={KINDS.find((item) => item.value === kind)?.note} required>
              {(props) => (
                <Select {...props} value={kind} onChange={(event) => { setKind(event.target.value as ProductKind); setBankSubjects([]); }}>
                  {KINDS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
                </Select>
              )}
            </Field>

            {kind === "COURSE" && (
              <Field label="دورهٔ مرتبط" required>
                {(props) => (
                  <Select {...props} value={courseId} onChange={(event) => setCourseId(event.target.value)} required>
                    <option value="">دوره را انتخاب کنید</option>
                    {courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}
                  </Select>
                )}
              </Field>
            )}

            {kind === "RESOURCE" && (
              <Field
                label="منبع مرتبط"
                hint="فقط منبع‌های پولی و منتشرشده در فهرست‌اند. اگر منبعتان نیست، اول در «منابع آموزشی» منتشرش کنید."
                required
              >
                {(props) => (
                  <Select {...props} value={resourceId} onChange={(event) => setResourceId(event.target.value)} required>
                    <option value="">منبع را انتخاب کنید</option>
                    {resources
                      .filter((resource) => resource.accessMode === "ENTITLEMENT" && resource.reviewStatus === "PUBLISHED")
                      .map((resource) => <option key={resource.id} value={resource.id}>{resource.title}</option>)}
                  </Select>
                )}
              </Field>
            )}

            {/* The bank is sold on its own or inside a bundle, never with a course product. */}
            {(kind === "QUESTION_BANK" || kind === "BUNDLE") && (
            <Field
              label={kind === "QUESTION_BANK" ? "بانک کدام درس" : "بانک سؤال در این بسته (اختیاری)"}
              hint={
                kind === "QUESTION_BANK"
                  ? "خریدار بانک همین یک درس را می‌گیرد. برای فروش کل بانک، «بسته» بسازید و همهٔ درس‌ها را تیک بزنید."
                  : "بانک درس‌هایی که تیک بخورند جزو این بسته است. بستهٔ «کل بانک» یعنی همه را تیک بزنید و دوره یا جزوه‌ای انتخاب نکنید."
              }
              required={kind === "QUESTION_BANK"}
            >
              {(props) =>
                kind === "QUESTION_BANK" ? (
                  <Select
                    {...props}
                    value={bankSubjects[0] ?? ""}
                    onChange={(event) => setBankSubjects(event.target.value ? [event.target.value] : [])}
                    required
                  >
                    <option value="">درس را انتخاب کنید</option>
                    {subjectOptions.map((subject) => (
                      <option key={subject.code} value={subject.code}>
                        {bankSubjectName(subject.code)}
                        {subject.count > 0 ? ` · ${toPersianDigits(subject.count)} سؤال` : ""}
                      </option>
                    ))}
                  </Select>
                ) : (
                  <div id={props.id} style={{ display: "grid", gap: "var(--sp-2)" }}>
                    <div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() =>
                          setBankSubjects(bankSubjects.length === subjectOptions.length ? [] : subjectOptions.map((subject) => subject.code))
                        }
                      >
                        {bankSubjects.length === subjectOptions.length && subjectOptions.length ? "برداشتن همه" : "همهٔ درس‌ها (کل بانک)"}
                      </Button>
                    </div>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(14rem, 1fr))", gap: "var(--sp-2)" }}>
                      {subjectOptions.map((subject) => (
                        <label className="ds-check" key={subject.code}>
                          <input
                            type="checkbox"
                            checked={bankSubjects.includes(subject.code)}
                            onChange={(event) =>
                              setBankSubjects(
                                event.target.checked
                                  ? [...bankSubjects, subject.code]
                                  : bankSubjects.filter((code) => code !== subject.code),
                              )
                            }
                          />
                          {bankSubjectName(subject.code)}
                          {subject.count > 0 ? ` · ${toPersianDigits(subject.count)} سؤال` : ""}
                        </label>
                      ))}
                    </div>
                  </div>
                )
              }
            </Field>
            )}

            {createError && <Alert tone="danger">{createError}</Alert>}
            {createNotice && <Alert tone="success">{createNotice}</Alert>}
            <div><Button type="submit" variant="primary" loading={creating}>ساخت محصول</Button></div>
          </form>
        </Card>

        <Card>
          <h2 className="ds-card-title">افزودن قیمت</h2>
          <p className="ds-subtitle" style={{ marginTop: "var(--sp-2)" }}>
            قیمت تازه، قیمت فعال قبلی همان محصول را جایگزین می‌کند. برای حراج، «قیمت پیش از تخفیف» را هم بنویسید تا
            روی کارت دوره خط‌خورده و با درصد تخفیف دیده شود. کد تخفیف در صفحهٔ «کدهای تخفیف» ساخته می‌شود.
          </p>
          <form onSubmit={addPrice} className="ds-form">
            <FieldRow>
              <Field label="محصول" required>
                {(props) => (
                  <Select {...props} value={priceProductId} onChange={(event) => setPriceProductId(event.target.value)} required>
                    <option value="">محصول را انتخاب کنید</option>
                    {products.map((product) => <option key={product.id} value={product.id}>{product.title}</option>)}
                  </Select>
                )}
              </Field>
              <Field label="مبلغ (ریال)" required>
                {(props) => (
                  <Input {...props} value={amountRial} onChange={(event) => setAmountRial(event.target.value)} inputMode="numeric" required />
                )}
              </Field>
              <Field label="قیمت پیش از تخفیف (ریال)" hint="اختیاری؛ باید بیشتر از مبلغ فروش باشد">
                {(props) => (
                  <Input {...props} value={compareAtRial} onChange={(event) => setCompareAtRial(event.target.value)} inputMode="numeric" />
                )}
              </Field>
            </FieldRow>
            {priceError && <Alert tone="danger">{priceError}</Alert>}
            <div><Button type="submit" loading={pricing}>ثبت قیمت</Button></div>
          </form>
        </Card>

        <Card padded={false}>
          <div className="ds-card-head"><h2 className="ds-card-title">محصول‌ها</h2></div>
          <div className={`ds-card-body ${products.length && !loading && !error ? "ds-card-body-flush" : ""}`}>
            <DataState
              loading={loading}
              error={error}
              isEmpty={products.length === 0}
              onRetry={load}
              emptyTitle="هنوز محصولی ساخته نشده"
              emptyDescription="با فرم بالا اولین محصول را بسازید."
            >
              {productError && <div style={{ padding: "var(--sp-4)" }}><Alert tone="danger">{productError}</Alert></div>}
              <TableWrap>
                <thead><tr><th>عنوان</th><th>نوع</th><th>بانک همراه</th><th>قیمت فعال</th><th>وضعیت</th><th>عملیات</th></tr></thead>
                <tbody>
                  {products.map((product) => {
                    const price = activePrice(product);
                    const banks = product.questionBankGrants ?? [];
                    return (
                      <tr key={product.id}>
                        <td>{product.title}</td>
                        <td><Badge tone="info">{kindLabel(product.kind)}</Badge></td>
                        <td>{banks.length ? banks.map((grant) => bankSubjectName(grant.subjectCode)).join("، ") : "—"}</td>
                        <td className="ds-table-numeric">
                          {price ? (
                            <>
                              {price.compareAtRial ? <s className="ds-hint" style={{ margin: 0, marginInlineEnd: "var(--sp-2)" }}>{price.compareAtRial.toLocaleString("fa-IR")}</s> : null}
                              {price.amountRial.toLocaleString("fa-IR")} ریال
                            </>
                          ) : <span className="ds-hint" style={{ margin: 0 }}>بدون قیمت فعال (فقط اعطای دستی)</span>}
                        </td>
                        <td>{product.isActive ? <Badge tone="success">فعال</Badge> : <Badge>غیرفعال</Badge>}</td>
                        <td>
                          <div className="ds-table-actions">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => { setProductError(null); setProductAction({ product, kind: product.isActive ? "deactivate" : "activate" }); }}
                            >
                              {product.isActive ? "غیرفعال کردن" : "فعال کردن"}
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => { setProductError(null); setProductAction({ product, kind: "delete" }); }}>
                              حذف
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </TableWrap>
            </DataState>
          </div>
        </Card>

        <Card padded={false}>
          <div className="ds-card-head">
            <div>
              <h2 className="ds-card-title">سفارش‌ها</h2>
              <p>سرویس همهٔ سفارش‌ها را یکجا برمی‌گرداند؛ صفحه‌بندی فعلاً سمت مرورگر است.</p>
            </div>
          </div>
          <div className={`ds-card-body ${visibleOrders.length && !loading && !error ? "ds-card-body-flush" : ""}`}>
            <DataState
              loading={loading}
              error={error}
              isEmpty={orders.length === 0}
              onRetry={load}
              emptyTitle="هنوز سفارشی ثبت نشده"
              emptyDescription="سفارش‌ها پس از اولین خرید اینجا دیده می‌شوند."
            >
              <TableWrap
                pagination={
                  orders.length > PAGE_SIZE ? (
                    <Pagination page={orderPage} pageSize={PAGE_SIZE} total={orders.length} onPageChange={setOrderPage} />
                  ) : undefined
                }
              >
                <thead><tr><th>کاربر</th><th>وضعیت</th><th>مبلغ</th><th>تخفیف</th></tr></thead>
                <tbody>
                  {visibleOrders.map((order) => {
                    const status = ORDER_STATUS[order.status];
                    return (
                      <tr key={order.id}>
                        <td dir="ltr" style={{ textAlign: "right" }}>{toPersianDigits(order.user.phone)}</td>
                        <td>{status ? <Badge tone={status.tone}>{status.label}</Badge> : <Badge>{order.status}</Badge>}</td>
                        <td className="ds-table-numeric">{order.totalAmountRial.toLocaleString("fa-IR")} ریال</td>
                        <td className="ds-table-numeric">{order.discountRial ? `${order.discountRial.toLocaleString("fa-IR")} ریال` : "—"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </TableWrap>
            </DataState>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={productAction !== null}
        title={
          productAction?.kind === "delete"
            ? `حذف «${productAction.product.title}»؟`
            : productAction?.kind === "deactivate"
              ? `غیرفعال کردن «${productAction.product.title}»؟`
              : `فعال کردن «${productAction?.product.title ?? ""}»؟`
        }
        description={
          productAction?.kind === "delete"
            ? "محصول و قیمت‌هایش پاک می‌شوند. اگر سفارش یا دسترسی ثبت‌شده داشته باشد، حذف انجام نمی‌شود؛ آن را غیرفعال کنید."
            : productAction?.kind === "deactivate"
              ? "محصول از فروشگاه برداشته می‌شود و دیگر خریدنی نیست. دسترسی کسانی که خریده‌اند سر جایش می‌ماند."
              : "محصول دوباره در فروشگاه دیده و خریدنی می‌شود."
        }
        confirmLabel={productAction?.kind === "delete" ? "حذف محصول" : productAction?.kind === "deactivate" ? "غیرفعال کن" : "فعال کن"}
        tone={productAction?.kind === "activate" ? "primary" : "danger"}
        busy={productBusy}
        onConfirm={() => void runProductAction()}
        onCancel={() => setProductAction(null)}
      />

      <ConfirmDialog
        open={grantConfirm}
        title="اعطای دسترسی بدون پرداخت؟"
        description={`«${grantedTargetTitle}» برای ${grantedUser ? userLabel(grantedUser) : ""} بلافاصله فعال می‌شود.`}
        confirmLabel="اعطا کن"
        busy={granting}
        onConfirm={grantEntitlement}
        onCancel={() => setGrantConfirm(false)}
      />

      <ConfirmDialog
        open={revokeTarget !== null}
        title="لغو دسترسی این کاربر؟"
        description={
          revokeTarget
            ? `دسترسی «${revokeTarget.product.title}» برای ${revokeTarget.user.name ? `${revokeTarget.user.name} · ` : ""}${toPersianDigits(revokeTarget.user.phone)} بلافاصله بسته می‌شود.`
            : undefined
        }
        confirmLabel="لغو دسترسی"
        tone="danger"
        busy={revoking}
        onConfirm={() => void revokeEntitlement()}
        onCancel={() => setRevokeTarget(null)}
      >
        <div className="ds-stack-sm">
          <Field label="دلیل لغو (اختیاری)">
            {(props) => (
              <Input
                {...props}
                value={revokeReason}
                onChange={(event) => setRevokeReason(event.target.value)}
                placeholder="مثلاً ثبت اشتباه یا درخواست کاربر"
              />
            )}
          </Field>
          {revokeError && <Alert tone="danger">{revokeError}</Alert>}
        </div>
      </ConfirmDialog>
    </>
  );
}
