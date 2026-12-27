// rateLimit.js - Giới hạn tốc độ request, chống spam
import rateLimit from "express-rate-limit";

const num = (name, def) => {
  const n = Number(process.env[name]);
  return Number.isFinite(n) && n > 0 ? n : def;
};

// Người dùng tự gửi key cá nhân (khác key trong .env) => dùng hạn mức của chính họ
const KEY_RE = /^[A-Za-z0-9._-]{20,200}$/;
const hasPersonalKey = (req) => {
  const k = String(req.get("x-goog-api-key") || "").trim();
  return KEY_RE.test(k) && k !== process.env.GEMINI_API_KEY;
};

function make({ windowMs, limit, message, skip }) {
  return rateLimit({
    windowMs,
    limit,
    skip,
    standardHeaders: "draft-7", // gửi header RateLimit cho client biết còn bao nhiêu lượt
    legacyHeaders: false,
    handler: (req, res) => {
      const reset = req.rateLimit?.resetTime;
      const retryAfter = Math.max(1, reset ? Math.ceil((reset - Date.now()) / 1000) : Math.ceil(windowMs / 1000));
      res.set("Retry-After", String(retryAfter));
      // Cùng dạng { error: { message } } với các lỗi khác để frontend hiển thị được ngay
      res.status(429).json({
        error: { message: `${message} Vui lòng thử lại sau ${retryAfter} giây.`, retryAfter },
      });
    },
  });
}

// 1. Giới hạn chung cho toàn bộ API
export const globalLimiter = make({
  windowMs: 60_000,
  limit: num("RATE_GLOBAL_PER_MIN", 300),
  message: "Bạn gửi quá nhiều yêu cầu.",
  skip: (req) => req.path === "/health" || req.method === "OPTIONS",
});

// 2. Gọi AI: giới hạn theo phút (chỉ đếm POST)
export const aiMinuteLimiter = make({
  windowMs: 60_000,
  limit: (req) =>
    hasPersonalKey(req) ? num("RATE_AI_PER_MIN_PERSONAL", 60) : num("RATE_AI_PER_MIN", 20),
  message: "Bạn gọi AI quá nhanh.",
  skip: (req) => req.method !== "POST",
});

// 3. Gọi AI: giới hạn theo ngày (chỉ áp dụng khi dùng key của máy chủ)
export const aiDayLimiter = make({
  windowMs: 24 * 60 * 60_000,
  limit: num("RATE_AI_PER_DAY", 300),
  message: "Bạn đã dùng hết lượt AI của hôm nay.",
  skip: (req) => req.method !== "POST" || hasPersonalKey(req),
});

// 4. Chạy code (Judge0): extension hỏi kết quả liên tục nên cho nhiều hơn
export const judgeLimiter = make({
  windowMs: 60_000,
  limit: num("RATE_JUDGE_PER_MIN", 120),
  message: "Bạn chạy code quá nhiều.",
});