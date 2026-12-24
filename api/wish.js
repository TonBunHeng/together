/**
 * POST /api/wish — sends a guest's wish to the couple's Telegram.
 *
 * Runs on the server so the bot token never reaches the page. It needs two
 * environment variables: TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID (see README).
 */
import { readWish } from "../src/utils/wish.js";

// Slows down spam. Kept generous: guests on one Wi-Fi or mobile network share an address.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 100;
const recent = new Map();

function isTooMany(ip) {
  const now = Date.now();
  for (const [key, times] of recent) {
    if (now - times.at(-1) > WINDOW_MS) recent.delete(key);
  }
  const times = (recent.get(ip) || []).filter((time) => now - time < WINDOW_MS);
  if (times.length >= MAX_PER_WINDOW) return true;
  recent.set(ip, [...times, now]);
  return false;
}

const MAX_WAIT_SECONDS = 10;

async function sendToTelegram(token, message, triesLeft = 3) {
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(message),
    signal: AbortSignal.timeout(8000)
  });
  const { ok, description, parameters } = await res.json();
  if (ok) return;
  // Many guests writing at once: Telegram says how long to wait
  if (parameters?.retry_after <= MAX_WAIT_SECONDS && triesLeft > 0) {
    await new Promise((resolve) => setTimeout(resolve, parameters.retry_after * 1000 + Math.random() * 500));
    return sendToTelegram(token, message, triesLeft - 1);
  }
  throw new Error(description);
}

const reply = (status, body) => Response.json(body, { status });

export async function POST(request) {
  let input;
  try {
    input = await request.json();
  } catch {
    return reply(400, { error: "invalid" });
  }

  // Hidden field that only bots fill in
  if (input?.website) return reply(200, { ok: true });

  const { wish, invalid } = readWish(input);
  if (invalid) return reply(400, { error: invalid });

  const { TELEGRAM_BOT_TOKEN: token, TELEGRAM_CHAT_ID: chatId } = process.env;
  if (!token || !chatId) {
    console.error("Wish not sent: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is not set");
    return reply(503, { error: "failed" });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
  if (isTooMany(ip)) return reply(429, { error: "failed" });

  // Plain text on purpose: nothing a guest types can break the formatting
  const text = [
    "💌 ពាក្យជូនពរថ្មី",
    "",
    `👤 ឈ្មោះ៖ ${wish.name}`,
    "",
    wish.message
  ].join("\n");

  try {
    await sendToTelegram(token, { chat_id: chatId, text, link_preview_options: { is_disabled: true } });
    return reply(200, { ok: true });
  } catch (err) {
    console.error("Telegram did not accept the wish:", err.message);
    return reply(502, { error: "failed" });
  }
}
