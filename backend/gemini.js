// gemini.js - Gọi Gemini API: thử model dự phòng, giảm thời gian "suy nghĩ", nhớ model chạy tốt
const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta";
const MODELS = [
  "gemini-2.5-flash",
  "gemini-flash-latest",
  "gemini-flash-lite-latest",
  "gemini-2.5-flash-lite",
];
const ATTEMPT_MS = 45_000; // tối đa cho mỗi lần gọi một model
const DEADLINE_MS = 100_000; // tổng thời gian tối đa cho một yêu cầu
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Gemini mặc định "suy nghĩ" rất lâu. Mỗi model chấp nhận một kiểu cấu hình giảm suy nghĩ khác nhau,
// nên thử lần lượt và nhớ kiểu nào dùng được.
const THINK_VARIANTS = [
  { thinkingConfig: { thinkingLevel: "low" } },
  { thinkingConfig: { thinkingBudget: 0 } },
  {},
];
const thinkOk = {}; // model -> chỉ số kiểu cấu hình đã dùng được
let lastGood = ""; // model chạy tốt gần nhất, được thử đầu tiên

export class GeminiError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.status = status;
  }
}

async function callModel(model, baseBody, apiKey, timeoutMs) {
  const key = apiKey || process.env.GEMINI_API_KEY;
  if (!key) throw new GeminiError("Server chưa cấu hình GEMINI_API_KEY", 500);

  for (let idx = thinkOk[model] || 0; idx < THINK_VARIANTS.length; idx++) {
    const body = {
      ...baseBody,
      generationConfig: {
        ...(baseBody.generationConfig || {}),
        ...THINK_VARIANTS[idx],
      },
    };
    const r = await fetch(`${GEMINI_BASE}/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      const msg = j?.error?.message || `Gemini lỗi ${r.status}`;
      if (
        r.status === 400 &&
        /thinking/i.test(msg) &&
        idx < THINK_VARIANTS.length - 1
      )
        continue; // thử kiểu kế tiếp
      throw new GeminiError(msg, r.status);
    }
    thinkOk[model] = idx;

    const parts = j?.candidates?.[0]?.content?.parts || [];
    const text = parts
      .filter((p) => !p.thought)
      .map((p) => p.text || "")
      .join("");
    if (!text.trim()) {
      const reason = j?.promptFeedback?.blockReason;
      if (reason) throw new GeminiError(`Yêu cầu bị chặn: ${reason}`, 422);
      throw new GeminiError("AI không trả về nội dung, hãy thử lại", 502);
    }
    return text;
  }
}

// contents: mảng [{ role: "user" | "model", parts: [{ text }] }]
export async function generate({
  contents,
  systemInstruction,
  responseMimeType,
  model,
  apiKey,
}) {
  const baseBody = { contents };
  if (systemInstruction)
    baseBody.systemInstruction = { parts: [{ text: systemInstruction }] };
  if (responseMimeType) baseBody.generationConfig = { responseMimeType };

  let list = model ? [model] : [...MODELS];
  if (!model && lastGood && list.includes(lastGood))
    list = [lastGood, ...list.filter((m) => m !== lastGood)];

  const deadline = Date.now() + DEADLINE_MS;
  let lastErr;
  // Tối đa 2 vòng: nếu mọi model đều bận thì nghỉ 3 giây rồi thử lại cả danh sách
  for (let round = 0; round < 2; round++) {
    for (const m of list) {
      const left = deadline - Date.now();
      if (left < 3000) break;
      try {
        const text = await callModel(
          m,
          baseBody,
          apiKey,
          Math.min(ATTEMPT_MS, left),
        );
        if (!model) lastGood = m;
        return { text, model: m };
      } catch (e) {
        lastErr = e;
        const st = e.status || 0;
        if (e.name === "TimeoutError" || [404, 500, 502, 504].includes(st))
          continue; // thử model khác
        if (st === 503 || st === 429) {
          console.warn(`[gemini] ${m} đang quá tải (${st}), thử model khác...`);
          await sleep(1500);
          continue;
        }
        throw e; // lỗi key, sai tham số, bị chặn nội dung... thì báo luôn
      }
    }
    if (round === 0 && deadline - Date.now() > 6000) await sleep(3000);
  }
  const st = lastErr?.status || 0;
  if (st === 503 || st === 429)
    throw new GeminiError("AI đang quá tải, vui lòng thử lại sau ít phút", 503);
  if (lastErr?.name === "TimeoutError")
    throw new GeminiError("AI phản hồi quá lâu, hãy thử lại", 504);
  throw lastErr || new GeminiError("Không gọi được AI", 502);
}

// ---------- STREAMING: gửi chữ về ngay khi Gemini sinh ra tới đâu ----------
const FIRST_CHUNK_MS = 45_000; // chờ tối đa cho phần chữ đầu tiên
const IDLE_MS = 30_000; // sau đó, tối đa im lặng giữa hai đoạn chữ

// Trả về văn bản (không gồm phần "suy nghĩ") của một sự kiện SSE
function textOfEvent(j) {
  const parts = j?.candidates?.[0]?.content?.parts || [];
  return parts
    .filter((p) => !p.thought)
    .map((p) => p.text || "")
    .join("");
}

async function streamModel(model, baseBody, apiKey, onText, clientSignal) {
  const key = apiKey || process.env.GEMINI_API_KEY;
  if (!key) throw new GeminiError("Server chưa cấu hình GEMINI_API_KEY", 500);

  for (let idx = thinkOk[model] || 0; idx < THINK_VARIANTS.length; idx++) {
    const body = {
      ...baseBody,
      generationConfig: {
        ...(baseBody.generationConfig || {}),
        ...THINK_VARIANTS[idx],
      },
    };
    const ac = new AbortController();
    let timedOut = false;
    let timer = setTimeout(() => {
      timedOut = true;
      ac.abort();
    }, FIRST_CHUNK_MS);
    const rearm = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        timedOut = true;
        ac.abort();
      }, IDLE_MS);
    };
    const onClientAbort = () => ac.abort();
    if (clientSignal) {
      if (clientSignal.aborted) ac.abort();
      else
        clientSignal.addEventListener("abort", onClientAbort, { once: true });
    }
    try {
      const r = await fetch(
        `${GEMINI_BASE}/models/${model}:streamGenerateContent?alt=sse`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": key,
          },
          body: JSON.stringify(body),
          signal: ac.signal,
        },
      );
      if (!r.ok) {
        const j = await r.json().catch(() => ({}));
        const msg = j?.error?.message || `Gemini lỗi ${r.status}`;
        if (
          r.status === 400 &&
          /thinking/i.test(msg) &&
          idx < THINK_VARIANTS.length - 1
        )
          continue; // thử kiểu cấu hình kế tiếp
        throw new GeminiError(msg, r.status);
      }
      thinkOk[model] = idx;

      let full = "";
      let buf = "";
      let blocked = "";
      const dec = new TextDecoder();
      const handle = (ev) => {
        const data = ev
          .split("\n")
          .filter((l) => l.startsWith("data:"))
          .map((l) => l.slice(5).trim())
          .join("");
        if (!data) return;
        let j;
        try {
          j = JSON.parse(data);
        } catch {
          return;
        }
        if (j?.promptFeedback?.blockReason)
          blocked = j.promptFeedback.blockReason;
        const t = textOfEvent(j);
        if (t) {
          full += t;
          onText(t);
        }
      };
      for await (const chunk of r.body) {
        rearm();
        buf += dec.decode(chunk, { stream: true }).replace(/\r\n/g, "\n");
        let i;
        while ((i = buf.indexOf("\n\n")) >= 0) {
          handle(buf.slice(0, i));
          buf = buf.slice(i + 2);
        }
      }
      if (buf.trim()) handle(buf);
      if (!full.trim()) {
        if (blocked) throw new GeminiError(`Yêu cầu bị chặn: ${blocked}`, 422);
        throw new GeminiError("AI không trả về nội dung, hãy thử lại", 502);
      }
      return full;
    } catch (e) {
      if (e.name === "AbortError") {
        if (timedOut)
          throw new GeminiError("AI phản hồi quá lâu, hãy thử lại", 504);
        throw e; // người dùng đóng kết nối
      }
      throw e;
    } finally {
      clearTimeout(timer);
      if (clientSignal)
        clientSignal.removeEventListener("abort", onClientAbort);
    }
  }
}

// Giống generate() nhưng gọi onText(đoạn_chữ_mới) liên tục. Nếu một model lỗi TRƯỚC khi có chữ
// thì tự chuyển model khác; lỗi giữa chừng thì ném lỗi (phía trình duyệt sẽ tự gọi lại kiểu thường).
export async function generateStream(
  { contents, systemInstruction, responseMimeType, model, apiKey, signal },
  onText,
) {
  const baseBody = { contents };
  if (systemInstruction)
    baseBody.systemInstruction = { parts: [{ text: systemInstruction }] };
  if (responseMimeType) baseBody.generationConfig = { responseMimeType };

  let list = model ? [model] : [...MODELS];
  if (!model && lastGood && list.includes(lastGood))
    list = [lastGood, ...list.filter((m) => m !== lastGood)];

  const deadline = Date.now() + DEADLINE_MS;
  let lastErr;
  for (let round = 0; round < 2; round++) {
    for (const m of list) {
      if (signal?.aborted) throw new GeminiError("Đã hủy", 499);
      if (deadline - Date.now() < 3000) break;
      let started = false;
      try {
        const text = await streamModel(
          m,
          baseBody,
          apiKey,
          (t) => {
            started = true;
            onText(t);
          },
          signal,
        );
        if (!model) lastGood = m;
        return { text, model: m };
      } catch (e) {
        if (e.name === "AbortError") throw new GeminiError("Đã hủy", 499);
        lastErr = e;
        if (started) throw e; // đã gửi chữ đi rồi, không đổi model giữa chừng
        const st = e.status || 0;
        if ([404, 500, 502, 504].includes(st)) continue;
        if (st === 503 || st === 429) {
          console.warn(`[gemini] ${m} đang quá tải (${st}), thử model khác...`);
          await sleep(1500);
          continue;
        }
        throw e;
      }
    }
    if (round === 0 && deadline - Date.now() > 6000) await sleep(3000);
  }
  const st = lastErr?.status || 0;
  if (st === 503 || st === 429)
    throw new GeminiError("AI đang quá tải, vui lòng thử lại sau ít phút", 503);
  throw lastErr || new GeminiError("Không gọi được AI", 502);
}
