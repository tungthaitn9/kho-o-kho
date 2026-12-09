import "server-only";

/** Gửi thông báo đơn hàng mới qua bot Telegram (nếu đã cấu hình). */
export async function notifyNewOrder(text: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) {
    console.info("[order] Chưa cấu hình Telegram — nội dung đơn:\n" + text);
    return;
  }
  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text }),
    });
  } catch (e) {
    console.error("[order] Gửi Telegram lỗi:", e);
  }
}
