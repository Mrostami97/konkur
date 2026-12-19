import { Injectable, Logger } from "@nestjs/common";
import { Role } from "@prisma/client";
import { PrismaService } from "../../prisma/prisma.service";

/** Best-effort private owner notifications for commerce events. */
@Injectable()
export class TelegramNotificationsService {
  private readonly logger = new Logger(TelegramNotificationsService.name);

  constructor(private readonly prisma: PrismaService) {}

  private get botToken() { return process.env.TELEGRAM_BOT_TOKEN?.trim() ?? ""; }
  private get adminChatId() { return process.env.TELEGRAM_ADMIN_CHAT_ID?.trim() ?? ""; }
  private get configured() { return Boolean(this.botToken); }

  async notifyOrderOpened(orderId: string) { await this.notifyOrder(orderId, "new"); }
  async notifyReceiptSubmitted(orderId: string) { await this.notifyOrder(orderId, "receipt"); }
  async notifyPaymentConfirmed(orderId: string) { await this.notifyOrder(orderId, "confirmed"); }

  private async notifyOrder(orderId: string, event: "new" | "receipt" | "confirmed") {
    if (!this.configured) return;
    try {
      const [order, recipients] = await Promise.all([
        this.prisma.order.findUnique({
        where: { id: orderId },
        select: {
          id: true,
          status: true,
          totalAmountRial: true,
          createdAt: true,
          user: {
            select: {
              phone: true,
              profile: { select: { displayName: true, firstName: true, lastName: true } },
              telegramAccount: { select: { telegramId: true, username: true, firstName: true } },
            },
          },
          items: { select: { product: { select: { title: true } } } },
          payments: {
            select: { referenceCode: true, receiptTrackingCode: true },
            orderBy: { createdAt: "desc" },
            take: 1,
          },
        },
        }),
        this.prisma.user.findMany({
          where: {
            roles: { some: { role: { in: [Role.ADMIN, Role.FINANCE] } } },
            telegramAccount: { isNot: null },
          },
          select: { telegramAccount: { select: { telegramId: true } } },
        }),
      ]);
      if (!order) return;

      const chatIds = new Set<string>(this.adminChatId ? [this.adminChatId] : []);
      for (const recipient of recipients) {
        if (recipient.telegramAccount?.telegramId) chatIds.add(recipient.telegramAccount.telegramId);
      }
      if (chatIds.size === 0) return;

      const buyerName = order.user.profile?.displayName ||
        [order.user.profile?.firstName, order.user.profile?.lastName].filter(Boolean).join(" ") ||
        order.user.telegramAccount?.firstName || "بدون نام";
      const telegram = order.user.telegramAccount;
      const products = order.items.map((item) => item.product.title).join("، ") || "بدون عنوان";
      const payment = order.payments[0];
      const eventTitle = event === "new" ? "سفارش جدید" : event === "receipt" ? "رسید پرداخت جدید" : "پرداخت تأیید شد";
      const lines = [
        `<b>${eventTitle}</b>`,
        `شناسه سفارش: <code>${this.escape(order.id)}</code>`,
        `خریدار: ${this.escape(buyerName)}`,
        `تلفن: <code>${this.escape(order.user.phone)}</code>`,
        `شناسه تلگرام خریدار: <code>${this.escape(telegram?.telegramId ?? "متصل نیست")}</code>`,
        telegram?.username ? `نام کاربری تلگرام: @${this.escape(telegram.username)}` : "نام کاربری تلگرام ثبت نشده است",
        `محصول: ${this.escape(products)}`,
        `مبلغ: ${order.totalAmountRial.toLocaleString("fa-IR")} ریال`,
        `وضعیت سفارش: ${this.escape(order.status)}`,
        payment?.referenceCode ? `کد پیگیری سفارش: <code>${this.escape(payment.referenceCode)}</code>` : "",
        payment?.receiptTrackingCode ? `کد رهگیری واریز: <code>${this.escape(payment.receiptTrackingCode)}</code>` : "",
        `زمان: ${order.createdAt.toLocaleString("fa-IR")}`,
      ].filter(Boolean);
      const message = lines.join("\n");
      const results = await Promise.allSettled([...chatIds].map((chatId) => this.sendMessage(chatId, message)));
      const failed = results.filter((result) => result.status === "rejected");
      if (failed.length === results.length) throw new Error("Telegram API rejected every recipient");
    } catch (error) {
      this.logger.warn(`Telegram commerce notification failed for order ${orderId}: ${this.errorMessage(error)}`);
    }
  }

  private async sendMessage(chatId: string, text: string) {
    const response = await fetch(`https://api.telegram.org/bot${encodeURIComponent(this.botToken)}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true }),
      signal: AbortSignal.timeout(8_000),
    });
    if (!response.ok) throw new Error(`Telegram API returned HTTP ${response.status}`);
  }

  private escape(value: string) {
    return value.replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character] ?? character));
  }

  private errorMessage(error: unknown) { return error instanceof Error ? error.message : String(error); }
}
