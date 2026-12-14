import "server-only";

/** Gửi tin qua bot Telegram (nếu đã cấu hình). */
export async function notifyTelegram(text: string, tag = "notify") {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.info(`[${tag}] Chưa cấu hình Telegram — nội dung:\n` + text);
    return;
  }
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
    });
  } catch (e) {
    console.error(`[${tag}] Gửi Telegram lỗi:`, e);
  }
}

/** Thông báo đơn hàng mới. */
export const notifyNewOrder = (text: string) => notifyTelegram(text, "order");
