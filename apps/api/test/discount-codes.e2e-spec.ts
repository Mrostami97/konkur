import "reflect-metadata";
import { randomUUID } from "node:crypto";
import { INestApplication, ValidationPipe } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import cookieParser from "cookie-parser";
import request from "supertest";
import { AppModule } from "../src/app.module";
import { PrismaService } from "../src/prisma/prisma.service";
import { OTP_PROVIDER, OtpProvider } from "../src/modules/identity/otp-provider";
import { seed, SEED_ADMIN_PHONE } from "../src/seed";
import { purchaseConfirm } from "./helpers/purchase";

class CapturingOtpProvider implements OtpProvider {
  public sent: { phone: string; code: string }[] = [];
  async send(phone: string, code: string): Promise<void> {
    this.sent.push({ phone, code });
  }
}

function randomPhone(): string {
  return `+9891${Math.floor(1_000_000 + Math.random() * 8_999_999)}`;
}

describe("Discount codes (e2e)", () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let otpProvider: CapturingOtpProvider;
  let adminCookie: string;
  let productId: string;
  let otherProductId: string;
  let courseId: string;
  let otherCourseId: string;

  const suffix = Date.now();
  const tag = String(suffix).slice(-8);

  async function login(phone: string) {
    await request(app.getHttpServer()).post("/auth/otp/request").send({ phone }).expect(200);
    const code = otpProvider.sent[otpProvider.sent.length - 1].code;
    const res = await request(app.getHttpServer()).post("/auth/otp/verify").send({ phone, code }).expect(200);
    return res.headers["set-cookie"][0] as string;
  }

  function createCode(body: Record<string, unknown>) {
    return request(app.getHttpServer()).post("/admin/discount-codes").set("Cookie", adminCookie).send(body);
  }

  beforeAll(async () => {
    otpProvider = new CapturingOtpProvider();
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(OTP_PROVIDER)
      .useValue(otpProvider)
      .compile();

    app = moduleRef.createNestApplication();
    app.use(cookieParser());
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
    prisma = app.get(PrismaService);
    await seed();
    adminCookie = await login(SEED_ADMIN_PHONE);

    const course = await prisma.course.create({
      data: { slug: `disc-course-${suffix}`, title: "Discounted course", description: "d", isPublished: true },
    });
    courseId = course.id;
    const product = await prisma.product.create({
      data: {
        slug: `disc-product-${suffix}`,
        title: "Discounted course",
        description: "d",
        kind: "COURSE",
        courseId: course.id,
        courseGrants: { create: [{ courseId: course.id }] },
        prices: { create: [{ amountRial: 2_500_000, isActive: true }] },
      },
    });
    productId = product.id;
    const otherCourse = await prisma.course.create({
      data: { slug: `disc-other-course-${suffix}`, title: "Another course", description: "d", isPublished: true },
    });
    otherCourseId = otherCourse.id;
    const other = await prisma.product.create({
      data: {
        slug: `disc-other-${suffix}`,
        title: "Another product",
        description: "d",
        kind: "COURSE",
        courseId: otherCourseId,
        prices: { create: [{ amountRial: 1_000_000, isActive: true }] },
      },
    });
    otherProductId = other.id;
  });

  afterAll(async () => {
    await app.close();
  });

  it("is managed by staff only, and a code is stored in capitals", async () => {
    const student = await login(randomPhone());
    await request(app.getHttpServer())
      .post("/admin/discount-codes")
      .set("Cookie", student)
      .send({ code: `NOPE${tag}`, percentOff: 10 })
      .expect(403);

    const res = await createCode({ code: ` pct${tag} `, percentOff: 20 }).expect(201);
    expect(res.body.code).toBe(`PCT${tag}`);
    // The same code twice, or a code with both kinds of discount, is refused.
    await createCode({ code: `PCT${tag}`, percentOff: 5 }).expect(409);
    await createCode({ code: `BOTH${tag}`, percentOff: 5, amountOffRial: 1000 }).expect(400);
  });

  it("quotes and charges the discounted amount, typed in any case", async () => {
    const buyer = await login(randomPhone());
    const quote = await request(app.getHttpServer())
      .post("/checkout/quote")
      .set("Cookie", buyer)
      .send({ productId, discountCode: `pct${tag}` })
      .expect(201);
    expect(quote.body).toEqual({ code: `PCT${tag}`, subtotalRial: 2_500_000, discountRial: 500_000, totalRial: 2_000_000 });

    const order = await request(app.getHttpServer())
      .post("/checkout")
      .set("Cookie", buyer)
      .send({ productId, discountCode: `pct${tag}` })
      .expect(201);
    expect(order.body.status).toBe("PENDING");
    expect(order.body.totalAmountRial).toBe(2_000_000);
    expect(order.body.discountRial).toBe(500_000);
    expect(order.body.payments[0].amountRial).toBe(2_000_000);
    // The line keeps the list price, so the order shows what was taken off.
    expect(order.body.items[0].amountRial).toBe(2_500_000);

    // One use per buyer by default: the open order holds it.
    await request(app.getHttpServer())
      .post("/checkout")
      .set("Cookie", buyer)
      .send({ productId, discountCode: `PCT${tag}` })
      .expect(400);
  });

  it("refuses unknown, switched-off, expired, not-yet-started and other-product codes", async () => {
    const buyer = await login(randomPhone());
    const quote = (code: string, id = productId) =>
      request(app.getHttpServer()).post("/checkout/quote").set("Cookie", buyer).send({ productId: id, discountCode: code });

    await quote(`MISSING${tag}`).expect(400);

    const off = await createCode({ code: `OFF${tag}`, percentOff: 10 }).expect(201);
    await request(app.getHttpServer()).patch(`/admin/discount-codes/${off.body.id}`).set("Cookie", adminCookie).send({ isActive: false }).expect(200);
    await quote(`OFF${tag}`).expect(400);

    await createCode({ code: `OLD${tag}`, percentOff: 10, endsAt: new Date(Date.now() - 60_000).toISOString() }).expect(201);
    await quote(`OLD${tag}`).expect(400);

    await createCode({ code: `SOON${tag}`, percentOff: 10, startsAt: new Date(Date.now() + 3_600_000).toISOString() }).expect(201);
    await quote(`SOON${tag}`).expect(400);

    await createCode({ code: `ONLY${tag}`, amountOffRial: 100_000, productIds: [otherProductId] }).expect(201);
    await quote(`ONLY${tag}`).expect(400);
    const ok = await quote(`ONLY${tag}`, otherProductId).expect(201);
    expect(ok.body.totalRial).toBe(900_000);
  });

  it("stops at its total number of uses", async () => {
    await createCode({ code: `ONE${tag}`, amountOffRial: 300_000, maxRedemptions: 1 }).expect(201);
    const first = await login(randomPhone());
    const second = await login(randomPhone());
    await request(app.getHttpServer()).post("/checkout").set("Cookie", first).send({ productId, discountCode: `ONE${tag}` }).expect(201);
    await request(app.getHttpServer()).post("/checkout").set("Cookie", second).send({ productId, discountCode: `ONE${tag}` }).expect(400);
  });

  it("makes an order free when it covers the whole price, and grants access at once", async () => {
    const created = await createCode({ code: `FREE${tag}`, percentOff: 100 }).expect(201);
    const buyer = await login(randomPhone());
    const order = await request(app.getHttpServer())
      .post("/checkout")
      .set("Cookie", buyer)
      .send({ productId, discountCode: `FREE${tag}` })
      .expect(201);
    expect(order.body.status).toBe("PAID");
    expect(order.body.totalAmountRial).toBe(0);
    expect(order.body.payments[0]).toMatchObject({ provider: "discount", status: "SUCCEEDED", amountRial: 0 });

    const entitlements = await request(app.getHttpServer()).get("/me/entitlements").set("Cookie", buyer).expect(200);
    expect(entitlements.body.some((row: { productId: string }) => row.productId === productId)).toBe(true);
    const user = await prisma.user.findFirstOrThrow({ where: { orders: { some: { id: order.body.id } } } });
    expect(await prisma.enrollment.count({ where: { userId: user.id, courseId } })).toBe(1);

    // The admin list counts the use; a used code can only be switched off.
    const list = await request(app.getHttpServer()).get("/admin/discount-codes").set("Cookie", adminCookie).expect(200);
    const row = list.body.find((c: { id: string }) => c.id === created.body.id);
    expect(row).toMatchObject({ paidUses: 1, pendingUses: 0, discountGivenRial: 2_500_000 });
    await request(app.getHttpServer()).delete(`/admin/discount-codes/${created.body.id}`).set("Cookie", adminCookie).expect(409);
  });

  it("applies a product-specific code to eligible cart lines and fulfills all lines after one transfer", async () => {
    const discountCode = `CARTMIX${tag}`;
    const { body: coupon } = await createCode({ code: discountCode, amountOffRial: 3_000_000, productIds: [productId] }).expect(201);
    const buyer = await login(randomPhone());
    const productIds = [productId, otherProductId];

    const quote = await request(app.getHttpServer()).post("/checkout/cart/quote").set("Cookie", buyer)
      .send({ productIds, discountCode }).expect(201);
    expect(quote.body).toEqual({
      code: discountCode,
      subtotalRial: 3_500_000,
      discountRial: 2_500_000,
      totalRial: 1_000_000,
      items: [
        { productId, title: "Discounted course", subtotalRial: 2_500_000, discountRial: 2_500_000, totalRial: 0, discountEligible: true },
        { productId: otherProductId, title: "Another product", subtotalRial: 1_000_000, discountRial: 0, totalRial: 1_000_000, discountEligible: false },
      ],
    });
    expect(await prisma.order.count({ where: { discountCodeId: coupon.id } })).toBe(0);

    const checkout = { productIds, discountCode, expectedTotalRial: quote.body.totalRial, checkoutKey: randomUUID() };
    const { body: order } = await request(app.getHttpServer()).post("/checkout/cart").set("Cookie", buyer)
      .send(checkout).expect(201);
    expect(order).toMatchObject({ status: "PENDING", totalAmountRial: 1_000_000, discountRial: 2_500_000, discountCodeId: coupon.id });
    expect(order.items).toEqual(expect.arrayContaining([
      expect.objectContaining({ productId, quantity: 1, amountRial: 2_500_000, discountRial: 2_500_000 }),
      expect.objectContaining({ productId: otherProductId, quantity: 1, amountRial: 1_000_000, discountRial: 0 }),
    ]));
    expect(order.items).toHaveLength(2);
    expect(order.payments).toEqual([expect.objectContaining({ provider: "card-transfer", status: "PENDING", amountRial: 1_000_000 })]);
    const paymentId = order.payments[0].id;

    expect(await prisma.entitlement.count({ where: { userId: order.userId } })).toBe(0);
    await purchaseConfirm(app, { buyerCookie: buyer, adminCookie, orderId: order.id, paymentId });
    await request(app.getHttpServer()).post(`/admin/payments/${paymentId}/confirm`).set("Cookie", adminCookie).expect(400);

    const { body: paid } = await request(app.getHttpServer()).get(`/me/orders/${order.id}`).set("Cookie", buyer).expect(200);
    expect(paid.status).toBe("PAID");
    expect(paid.items.map((item: { product: { title: string } }) => item.product.title).sort())
      .toEqual(["Another product", "Discounted course"]);
    expect(await prisma.entitlement.findMany({ where: { userId: order.userId }, select: { productId: true } }))
      .toEqual(expect.arrayContaining(productIds.map((id) => ({ productId: id }))));
    expect(await prisma.entitlement.count({ where: { userId: order.userId } })).toBe(2);
    expect(await prisma.enrollment.count({ where: { userId: order.userId, courseId: { in: [courseId, otherCourseId] } } })).toBe(2);
    expect(await prisma.order.count({ where: { discountCodeId: coupon.id } })).toBe(1);
  });

  it("takes an unrestricted fixed discount once and allocates its amount exactly", async () => {
    const discountCode = `CARTFIX${tag}`;
    await createCode({ code: discountCode, amountOffRial: 110_000 }).expect(201);
    const buyer = await login(randomPhone());
    const productIds = [productId, otherProductId];
    const quote = () => request(app.getHttpServer()).post("/checkout/cart/quote").set("Cookie", buyer);
    const { body: first } = await quote().send({ productIds, discountCode }).expect(201);
    const { body: second } = await quote().send({ productIds: [...productIds].reverse(), discountCode }).expect(201);
    expect(first.discountRial).toBe(110_000);
    expect(first.totalRial).toBe(3_390_000);
    expect(first.items).toEqual([...second.items].reverse());
    expect(first.items.every((item: { discountRial: number }) => item.discountRial > 0)).toBe(true);
    expect(first.items.reduce((sum: number, item: { discountRial: number }) => sum + item.discountRial, 0)).toBe(110_000);
  });

  it("fulfills a free cart exactly once even when identical submissions arrive together", async () => {
    const discountCode = `CARTFREE${tag}`;
    const { body: coupon } = await createCode({ code: discountCode, percentOff: 100, maxRedemptions: 1 }).expect(201);
    const [firstBuyer, secondBuyer] = [await login(randomPhone()), await login(randomPhone())];
    const smallPrice = await prisma.product.create({
      data: {
        slug: `cart-rial-${suffix}`,
        title: "Product priced in rials",
        description: "d",
        kind: "COURSE",
        prices: { create: { amountRial: 100_009 } },
      },
    });
    const productIds = [productId, otherProductId, smallPrice.id];
    const payload = { productIds, discountCode, expectedTotalRial: 0, checkoutKey: randomUUID() };
    const submit = (cookie: string) => request(app.getHttpServer()).post("/checkout/cart").set("Cookie", cookie);
    const [paid, retry] = await Promise.all([
      submit(firstBuyer).send(payload).expect(201),
      submit(firstBuyer).send(payload).expect(201),
    ]);
    expect(retry.body.id).toBe(paid.body.id);
    await submit(secondBuyer).send(payload).expect(400);

    const { body: replay } = await submit(firstBuyer).send(payload).expect(201);
    expect(replay.id).toBe(paid.body.id);
    expect(replay.status).toBe("PAID");
    expect(replay.payments).toEqual([expect.objectContaining({ provider: "discount", status: "SUCCEEDED", amountRial: 0 })]);
    expect(await prisma.entitlement.count({ where: { userId: replay.userId, productId: { in: productIds } } })).toBe(3);
    expect(replay.items).toEqual(expect.arrayContaining([
      expect.objectContaining({ productId: smallPrice.id, discountRial: 100_009 }),
    ]));
    expect(await prisma.enrollment.count({ where: { userId: replay.userId, courseId: { in: [courseId, otherCourseId] } } })).toBe(2);
    expect(await prisma.order.count({ where: { discountCodeId: coupon.id } })).toBe(1);
    const conflict = await submit(firstBuyer).send({ ...payload, productIds: [productId] }).expect(409);
    expect(conflict.body.code).toBe("CART_CHECKOUT_KEY_REUSED");
  });

  it("grants access immediately for a cart priced at zero without a discount code", async () => {
    const product = await prisma.product.create({
      data: {
        slug: `cart-zero-${suffix}`,
        title: "Free cart product",
        description: "d",
        kind: "COURSE",
        prices: { create: { amountRial: 0 } },
      },
    });
    const buyer = await login(randomPhone());
    const { body: order } = await request(app.getHttpServer()).post("/checkout/cart").set("Cookie", buyer)
      .send({ productIds: [product.id], expectedTotalRial: 0, checkoutKey: randomUUID() }).expect(201);
    expect(order).toMatchObject({ status: "PAID", totalAmountRial: 0, discountRial: 0, discountCodeId: null });
    expect(order.payments).toEqual([expect.objectContaining({ provider: "free", status: "SUCCEEDED", bankAccountId: null })]);
    expect(await prisma.entitlement.count({ where: { userId: order.userId, productId: product.id } })).toBe(1);
  });

  it("validates the cart and requires approval of the current total", async () => {
    const buyer = await login(randomPhone());
    const productIds = [productId, otherProductId];
    const cartQuote = () => request(app.getHttpServer()).post("/checkout/cart/quote").set("Cookie", buyer);
    const unknown = randomUUID();
    await request(app.getHttpServer()).post("/checkout/cart/quote").send({ productIds }).expect(401);
    await cartQuote().send({ productIds: [] }).expect(400);
    await cartQuote().send({ productIds: [productId, productId] }).expect(400);
    const unavailable = await cartQuote().send({ productIds: [productId, unknown] }).expect(404);
    expect(unavailable.body).toMatchObject({ code: "CART_PRODUCT_UNAVAILABLE", productId: unknown });

    const quote = await cartQuote().send({ productIds }).expect(201);
    expect(quote.body).toMatchObject({ code: null, subtotalRial: 3_500_000, discountRial: 0, totalRial: 3_500_000 });
    const checkoutKey = randomUUID();
    const stale = await request(app.getHttpServer()).post("/checkout/cart").set("Cookie", buyer)
      .send({ productIds, checkoutKey, expectedTotalRial: 3_499_990 }).expect(409);
    expect(stale.body).toMatchObject({ code: "CART_TOTAL_CHANGED", totalRial: 3_500_000 });
    expect(await prisma.order.count({ where: { checkoutKey } })).toBe(0);
  });

  it("deletes a code nobody used", async () => {
    const created = await createCode({ code: `GONE${tag}`, percentOff: 15 }).expect(201);
    await request(app.getHttpServer()).delete(`/admin/discount-codes/${created.body.id}`).set("Cookie", adminCookie).expect(200);
    expect(await prisma.discountCode.count({ where: { id: created.body.id } })).toBe(0);
  });

  it("keeps the price before discount above the price", async () => {
    await request(app.getHttpServer())
      .post(`/admin/products/${otherProductId}/prices`)
      .set("Cookie", adminCookie)
      .send({ amountRial: 1_000_000, compareAtRial: 900_000 })
      .expect(400);
    const res = await request(app.getHttpServer())
      .post(`/admin/products/${otherProductId}/prices`)
      .set("Cookie", adminCookie)
      .send({ amountRial: 1_000_000, compareAtRial: 1_500_000 })
      .expect(201);
    expect(res.body.compareAtRial).toBe(1_500_000);
  });
});
