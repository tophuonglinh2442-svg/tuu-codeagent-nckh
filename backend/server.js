import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import {
  globalLimiter,
  aiMinuteLimiter,
  aiDayLimiter,
  judgeLimiter,
} from "./rateLimit.js";
import { generate, generateStream, GeminiError } from "./gemini.js";
import { onlineCompilerHandler } from "./onlineCompiler.js";
const app = express();
const PORT = process.env.PORT || 3000;
const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta";
const JUDGE_BASE = process.env.JUDGE0_URL || "https://ce.judge0.com";
// ---------- CORS: chỉ cho phép các origin khai báo trong .env ----------
const normalize = (o) =>
  String(o || "")
    .trim()
    .replace(/\/+$/, "");
const allowedOrigins = new Set(
  (process.env.ALLOWED_ORIGINS || "").split(",").map(normalize).filter(Boolean),
);
const allowNoOrigin = process.env.ALLOW_NO_ORIGIN !== "false"; // mặc định cho phép (dev)
// Nếu client gửi key cá nhân (dạng key thật) thì dùng nó, không thì dùng key trong .env
const KEY_RE = /^[A-Za-z0-9._-]{20,200}$/;
const pickKey = (req) => {
  const k = String(req.get("x-goog-api-key") || "").trim();
  return KEY_RE.test(k) ? k : process.env.GEMINI_API_KEY;
};
app.use(helmet());
const deny = (cb, origin) => {
  console.warn("[cors] Chặn origin:", origin);
  const err = new Error("Origin không được phép");
  err.status = 403;
  cb(err);
};

app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin)
        return allowNoOrigin ? cb(null, true) : deny(cb, "(không có origin)");
      if (allowedOrigins.has(normalize(origin))) return cb(null, true);
      deny(cb, origin);
    },
    methods: ["GET", "POST", "OPTIONS"],
    exposedHeaders: ["Retry-After", "RateLimit", "RateLimit-Policy"], // để web đọc được thông tin giới hạn tốc độ
    maxAge: 600, // trình duyệt nhớ kết quả preflight 10 phút, đỡ gọi lặp
  }),
);
// Ghi log mỗi request (không in header/body nên không lộ API key)
app.use("/api", (req, res, next) => {
  if (req.originalUrl.startsWith("/api/judge0") && req.method === "GET")
    return next(); // bỏ qua các lần hỏi kết quả chạy code
  const t = Date.now();
  res.on("finish", () => {
    console.log(
      `${new Date().toLocaleTimeString("vi-VN")}  ${req.method} ${req.originalUrl.split("?")[0]} -> ${res.statusCode} (${Date.now() - t}ms)`,
    );
  });
  next();
});
app.use("/api", globalLimiter);
app.use(express.json({ limit: "2mb" }));

// ---------- Proxy dùng chung (extension hiện tại đang dùng) ----------
function proxy(base, getHeaders = () => ({})) {
  return async (req, res) => {
    try {
      const init = {
        method: req.method,
        headers: { "Content-Type": "application/json", ...getHeaders(req) },
        signal: AbortSignal.timeout(60_000),
      };
      if (!["GET", "HEAD"].includes(req.method))
        init.body = JSON.stringify(req.body ?? {});
      const r = await fetch(base + req.url, init);
      res.status(r.status);
      res.set(
        "Content-Type",
        r.headers.get("content-type") || "application/json",
      );
      res.send(Buffer.from(await r.arrayBuffer()));
    } catch (e) {
      res
        .status(502)
        .json({ error: { message: "Lỗi máy chủ phía sau: " + e.message } });
    }
  };
}

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use(
  "/api/gemini",
  aiMinuteLimiter,
  aiDayLimiter,
  proxy(GEMINI_BASE, (req) => ({ "x-goog-api-key": pickKey(req) })),
);
app.use("/api/judge0", judgeLimiter, onlineCompilerHandler());
// ---------- Endpoint mới: Frontend -> Backend -> Gemini ----------
const fail = (res, status, message) =>
  res.status(status).json({ error: { message } });
const isStr = (v) => typeof v === "string";

// POST /api/generate  { prompt, systemInstruction?, responseMimeType?, model? }
app.post("/api/generate", aiMinuteLimiter, aiDayLimiter, async (req, res) => {
  const { prompt, systemInstruction, responseMimeType, model } = req.body || {};
  if (!isStr(prompt) || !prompt.trim())
    return fail(res, 400, "Thiếu 'prompt' (chuỗi, không rỗng)");
  if (prompt.length > 50000)
    return fail(res, 400, "'prompt' quá dài (tối đa 50000 ký tự)");
  if (systemInstruction !== undefined && !isStr(systemInstruction))
    return fail(res, 400, "'systemInstruction' phải là chuỗi");
  if (
    responseMimeType !== undefined &&
    !["text/plain", "application/json"].includes(responseMimeType)
  )
    return fail(
      res,
      400,
      "'responseMimeType' chỉ nhận text/plain hoặc application/json",
    );

  try {
    const out = await generate({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      systemInstruction,
      responseMimeType,
      model: isStr(model) ? model : undefined,
      apiKey: pickKey(req), // <-- dòng thêm mới
    });
    res.json(out); // { text, model }
  } catch (e) {
    console.error("[/api/generate]", e.message);
    fail(res, e instanceof GeminiError ? e.status : 500, e.message);
  }
});

// POST /api/generate-stream  (cùng tham số với /api/generate) -> Server-Sent Events:
//   data: {"t":"đoạn chữ mới"}  ...  data: {"done":true,"model":"..."}  hoặc  data: {"error":"...","status":429}
app.post(
  "/api/generate-stream",
  aiMinuteLimiter,
  aiDayLimiter,
  async (req, res) => {
    const { prompt, systemInstruction, responseMimeType, model } =
      req.body || {};
    if (!isStr(prompt) || !prompt.trim())
      return fail(res, 400, "Thiếu 'prompt' (chuỗi, không rỗng)");
    if (prompt.length > 50000)
      return fail(res, 400, "'prompt' quá dài (tối đa 50000 ký tự)");
    if (systemInstruction !== undefined && !isStr(systemInstruction))
      return fail(res, 400, "'systemInstruction' phải là chuỗi");
    if (
      responseMimeType !== undefined &&
      !["text/plain", "application/json"].includes(responseMimeType)
    )
      return fail(
        res,
        400,
        "'responseMimeType' chỉ nhận text/plain hoặc application/json",
      );

    res.writeHead(200, {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    });
    res.flushHeaders();
    const send = (obj) => res.write("data: " + JSON.stringify(obj) + "\n\n");

    // Người dùng đóng tab/bấm làm lại giữa chừng -> ngừng gọi Gemini cho đỡ tốn lượt
    const ac = new AbortController();
    res.on("close", () => {
      if (!res.writableEnded) ac.abort();
    });

    try {
      const out = await generateStream(
        {
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          systemInstruction,
          responseMimeType,
          model: isStr(model) ? model : undefined,
          apiKey: pickKey(req),
          signal: ac.signal,
        },
        (t) => send({ t }),
      );
      send({ done: true, model: out.model });
    } catch (e) {
      if (!ac.signal.aborted) {
        console.error("[/api/generate-stream]", e.message);
        send({
          error: e.message,
          status: e instanceof GeminiError ? e.status : 500,
        });
      }
    }
    res.end();
  },
);

// POST /api/chat  { messages: [{ role: "user"|"model", text }], systemInstruction? }
app.post("/api/chat", aiMinuteLimiter, aiDayLimiter, async (req, res) => {
  const { messages, systemInstruction } = req.body || {};
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 50)
    return fail(res, 400, "'messages' phải là mảng từ 1 đến 50 phần tử");
  for (const m of messages) {
    if (
      !m ||
      !["user", "model"].includes(m.role) ||
      !isStr(m.text) ||
      !m.text.trim()
    )
      return fail(
        res,
        400,
        "Mỗi message cần { role: 'user'|'model', text: chuỗi không rỗng }",
      );
  }
  if (messages[messages.length - 1].role !== "user")
    return fail(res, 400, "Message cuối phải là của 'user'");

  try {
    const out = await generate({
      contents: messages.map((m) => ({
        role: m.role,
        parts: [{ text: m.text }],
      })),
      systemInstruction: isStr(systemInstruction)
        ? systemInstruction
        : undefined,
      apiKey: pickKey(req),
    });
    res.json(out);
  } catch (e) {
    console.error("[/api/chat]", e.message);
    fail(res, e instanceof GeminiError ? e.status : 500, e.message);
  }
});

// Bắt lỗi chung (JSON sai cú pháp, CORS...)
app.use((err, _req, res, _next) => fail(res, err.status || 500, err.message));

app.listen(PORT, () =>
  console.log(`Backend chạy tại http://localhost:${PORT}`),
);
