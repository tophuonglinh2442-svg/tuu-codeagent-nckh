// js/ai.js - Nối Gemini thật vào TUU-CodeAgent (Chrome Extension MV3)
// File này nạp SAU app.js và ghi đè 2 hàm demo: runPipeline và sendChatMessage.

// ---------- 1. GỌI GEMINI ----------
// Địa chỉ backend (key Gemini nằm trên server, không để ở extension nữa)
const BACKEND = "http://localhost:3000";
const API_BASE = BACKEND + "/api/gemini";
const TUU_GEMINI_BASE = API_BASE; // extra.js sẽ dùng biến này
const TUU_JUDGE_BASE = BACKEND + "/api/judge0"; // extra.js sẽ dùng biến này
const FALLBACK_MODELS = ["gemini-flash-latest", "gemini-flash-lite-latest"];
const MAX_MODELS = 4; // thử tối đa 4 model mỗi vòng
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let cachedModels = null;

const PERSONAL_KEY_STORAGE = "tuu_personal_gemini_key";
const PERSONAL_KEY_RE = /^[A-Za-z0-9._-]{20,200}$/;

function getPersonalKey() {
  try {
    const k = (localStorage.getItem(PERSONAL_KEY_STORAGE) || "").trim();
    return PERSONAL_KEY_RE.test(k) ? k : "";
  } catch (e) {
    return "";
  }
}

async function getApiKey() {
  // Ưu tiên key cá nhân (nếu có), không thì để backend dùng key của máy chủ
  return getPersonalKey() || "backend-managed";
}
// Hỏi Google xem có model nào, rồi xếp flash-lite mới nhất trước, tới các bản flash mới -> cũ
// (giống discoverModels trong gemini.js bản localhost)
// extra.js kiểm tra hàm này có tồn tại; việc chọn model giờ do backend lo
async function getModels() {
  return [];
}

// Báo cho extra.js biết: đừng thay generate() bằng bản gọi thẳng Gemini
window.TUU_BACKEND_GENERATE = true;

// Gọi backend: frontend chỉ gửi prompt, backend lo key, model, thử lại
async function generate({ contents, config = {} }) {
  const key = await getApiKey();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 120000);
  try {
    const r = await fetch(BACKEND + "/api/generate", {
      method: "POST",
      signal: ctrl.signal,
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        prompt: contents,
        systemInstruction: config.systemInstruction,
        responseMimeType: config.responseMimeType,
      }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      const err = new Error((j.error && j.error.message) || "Lỗi " + r.status);
      err.status = r.status;
      throw err;
    }
    console.log("Backend trả lời bằng model:", j.model);
    return { text: j.text, model: j.model };
  } catch (e) {
    if (e.name === "AbortError")
      throw new Error("AI phản hồi quá lâu, vui lòng thử lại.");
    if (e instanceof TypeError)
      throw new Error(
        "Không kết nối được backend. Hãy chạy server (npm run dev).",
      );
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

// ---------- STREAMING: chữ hiện ra tới đâu hiện tới đó ----------
// Gọi backend /api/generate-stream, nhận từng đoạn chữ. onText(toàn_bộ_chữ_tới_giờ) được gọi mỗi lần có thêm chữ.
// Nếu streaming lỗi (backend cũ, mạng chập chờn...) thì tự gọi lại kiểu thường để người dùng không bị mất kết quả.
async function generateStream({ contents, config = {} }, onText, signal) {
  const key = await getApiKey();
  const ctrl = new AbortController();
  const onAbort = () => ctrl.abort();
  if (signal) {
    if (signal.aborted) ctrl.abort();
    else signal.addEventListener("abort", onAbort, { once: true });
  }
  const timer = setTimeout(() => ctrl.abort(), 120000);
  let got = "";
  try {
    const r = await fetch(BACKEND + "/api/generate-stream", {
      method: "POST",
      signal: ctrl.signal,
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        prompt: contents,
        systemInstruction: config.systemInstruction,
        responseMimeType: config.responseMimeType,
      }),
    });
    if (!r.ok) {
      const j = await r.json().catch(() => ({}));
      const err = new Error((j.error && j.error.message) || "Lỗi " + r.status);
      err.status = r.status;
      throw err;
    }
    const reader = r.body.getReader();
    const dec = new TextDecoder();
    let buf = "";
    let model = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true }).replace(/\r\n/g, "\n");
      let i;
      while ((i = buf.indexOf("\n\n")) >= 0) {
        const ev = buf.slice(0, i);
        buf = buf.slice(i + 2);
        const data = ev
          .split("\n")
          .filter((l) => l.startsWith("data:"))
          .map((l) => l.slice(5).trim())
          .join("");
        if (!data) continue;
        let m;
        try {
          m = JSON.parse(data);
        } catch (e) {
          continue;
        }
        if (m.error) {
          const err = new Error(m.error);
          err.status = m.status;
          throw err;
        }
        if (m.t) {
          got += m.t;
          if (onText) onText(got);
        }
        if (m.done) model = m.model || "";
      }
    }
    if (!got.trim()) throw new Error("AI không trả về nội dung, hãy thử lại");
    console.log("Backend (stream) trả lời bằng model:", model);
    return { text: got, model };
  } catch (e) {
    if (e.name === "AbortError") {
      if (signal && signal.aborted) throw e; // người dùng chủ động hủy
      throw new Error("AI phản hồi quá lâu, vui lòng thử lại.");
    }
    // Lỗi do yêu cầu/quota (400, 422, 429...) thì gọi lại cũng vô ích; còn lại thử kiểu thường một lần
    if (e.status && e.status < 500 && e.status !== 404) throw e;
    const r2 = await generate({ contents, config });
    if (onText) onText(r2.text);
    return r2;
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener("abort", onAbort);
  }
}

// Bộ "gõ chữ": nhận chữ về theo từng cụm (không đều) nhưng hiện ra đều tay, nhanh dần khi còn nhiều chữ chờ.
//   const tw = createTypewriter((text, done) => { ...vẽ text... });
//   tw.push(toàn_bộ_chữ_tới_giờ);  await tw.finish();  tw.cancel();
function createTypewriter(onFrame) {
  let target = "";
  let shown = 0;
  let raf = 0;
  let finished = false;
  let cancelled = false;
  let resolveDrain = null;
  let guard = 0;
  const reduce =
    typeof matchMedia === "function" &&
    matchMedia("(prefers-reduced-motion: reduce)").matches;

  function complete() {
    if (cancelled) return;
    clearTimeout(guard);
    shown = target.length;
    onFrame(target, true);
    if (resolveDrain) resolveDrain();
    resolveDrain = null;
  }
  function tick() {
    raf = 0;
    if (cancelled) return;
    const backlog = target.length - shown;
    if (backlog > 0) {
      // 1 ký tự/khung hình khi ít chữ chờ; chữ chờ càng nhiều thì càng gõ nhanh để bắt kịp
      const step = reduce ? backlog : Math.max(1, Math.ceil(backlog / 12));
      shown = Math.min(target.length, shown + step);
      onFrame(target.slice(0, shown), false);
    }
    if (shown < target.length) raf = requestAnimationFrame(tick);
    else if (finished) complete();
  }
  return {
    push(full) {
      if (cancelled) return;
      // nếu chữ mới không nối tiếp chữ đang hiện (ví dụ AI đổi nội dung) thì hiện lại từ đầu
      if (!String(full).startsWith(target.slice(0, shown))) shown = 0;
      target = String(full);
      if (!raf) raf = requestAnimationFrame(tick);
    },
    // Chờ gõ nốt phần còn lại rồi mới trả về (tối đa ~1,5 giây, phòng khi tab bị ẩn nên không có khung hình)
    finish(finalText) {
      if (cancelled) return Promise.resolve();
      if (typeof finalText === "string") this.push(finalText);
      finished = true;
      return new Promise((resolve) => {
        resolveDrain = resolve;
        guard = setTimeout(complete, 1500);
        if (shown >= target.length) complete();
        else if (!raf) raf = requestAnimationFrame(tick);
      });
    },
    cancel() {
      cancelled = true;
      if (raf) cancelAnimationFrame(raf);
      clearTimeout(guard);
      if (resolveDrain) resolveDrain();
    },
  };
}

// Lấy phần chữ (đang viết dở) của một trường chuỗi trong JSON chưa đóng, ví dụ: {"goal":"...","code":"int ma
function partialJsonString(text, field) {
  const m = new RegExp('"' + field + '"\\s*:\\s*"').exec(text);
  if (!m) return "";
  const map = {
    n: "\n",
    t: "\t",
    r: "",
    b: "\b",
    f: "\f",
    '"': '"',
    "\\": "\\",
    "/": "/",
  };
  let i = m.index + m[0].length;
  let out = "";
  while (i < text.length) {
    const c = text[i];
    if (c === '"') break;
    if (c === "\\") {
      const n = text[i + 1];
      if (n === undefined) break; // dấu \ nằm cuối, chờ đoạn sau
      if (n === "u") {
        const hex = text.slice(i + 2, i + 6);
        if (!/^[0-9a-fA-F]{4}$/.test(hex)) break;
        out += String.fromCharCode(parseInt(hex, 16));
        i += 6;
        continue;
      }
      out += n in map ? map[n] : n;
      i += 2;
      continue;
    }
    out += c;
    i++;
  }
  return out;
}

// Câu trả lời của Tutor: xuống dòng + khối code ```...``` (kể cả khối code đang viết dở)
function renderTutorHtml(text) {
  return String(text)
    .split("```")
    .map((p, i) => {
      if (i % 2 === 0) return escapeHtml(p).replace(/\n/g, "<br>");
      const nl = p.indexOf("\n");
      const body =
        nl >= 0 && /^[\w+#.-]*\s*$/.test(p.slice(0, nl)) ? p.slice(nl + 1) : p;
      return `<pre class="tuu-chat-code">${escapeHtml(body)}</pre>`;
    })
    .join("");
}
window.generateStream = generateStream;
window.createTypewriter = createTypewriter;
window.partialJsonString = partialJsonString;

// ---------- 2. CÁC PROMPT (copy từ server.js) ----------
const VIET_RULE_VI = `YÊU CẦU CHUNG: Mọi nội dung văn bản tiếng Việt phải viết bằng tiếng Việt CÓ DẤU đầy đủ. Chỉ phần mã nguồn được giữ nguyên cú pháp lập trình.`;
const EN_RULE = `GENERAL REQUIREMENT: Write EVERY natural-language text field in clear English (goal, algorithm, explanations, details, causes, descriptions, input guide lines). Keep only the source code in programming-language syntax. Ignore any other instruction in this prompt that asks for Vietnamese.`;
// Ngôn ngữ giao diện đang chọn quyết định AI viết tiếng Việt hay tiếng Anh
function langRule() {
  return currentLang === "en" ? EN_RULE : VIET_RULE_VI;
}

function analyzePrompt(prompt, language) {
  return `Phân tích đề bài lập trình sau và viết mã nguồn hoàn chỉnh bằng ${language}.
Hãy trả về ĐÚNG định dạng JSON thuần túy (không bọc markdown block nào khác) gồm các trường:
- "goal": Mô tả mục tiêu ngắn gọn.
- "algorithm": Mô tả thuật toán giải quyết.
- "timeComplexity": Độ phức tạp thời gian (ví dụ O(N)).
- "spaceComplexity": Độ phức tạp không gian (ví dụ O(1)).
- "testCases": Các test case mẫu.
- "code": Đoạn mã nguồn hoàn chỉnh bằng ${language}, thụt lề chuẩn, mỗi dòng chỉ làm một việc.
- "debugInfo": Trạng thái kiểm tra biên dịch.
- "sampleOutput": Kết quả chạy mẫu console.
- "explanations": Mảng giải thích TỪNG DÒNG của trường "code", gồm các object {"part": "...", "detail": "..."}.

${langRule()}

QUY TẮC cho "explanations":
1. "part" là NGUYÊN VĂN một dòng code (copy chính xác từ "code", bỏ thụt lề đầu dòng).
2. "detail" là lời giải thích dòng đó làm gì và vì sao, 1-2 câu, như comment cho người mới học.
3. Đi theo đúng thứ tự từ trên xuống dưới của "code", KHÔNG bỏ sót dòng nào có nội dung.
4. Bỏ qua dòng trống và dòng chỉ có "{" hoặc "}"; gộp ý nghĩa vào dòng mở khối tương ứng.

Đề bài: ${prompt}`;
}

function tutorPrompt({ prompt, language, code, history }) {
  const hist = (Array.isArray(history) ? history.slice(-6) : [])
    .map(
      (h) =>
        `${h.role === "user" ? "Học viên" : "Tutor"}: ${String(h.text || "").slice(0, 1500)}`,
    )
    .join("\n");

  return `Bạn là AI Tutor dạy lập trình cho người mới học. ${currentLang === "en" ? "Trả lời bằng tiếng Anh (English), không dùng tiếng Việt," : "Trả lời bằng tiếng Việt có dấu,"} ngắn gọn, dễ hiểu, thân thiện, có ví dụ nhỏ khi cần (dùng ${language}). Nếu câu hỏi không liên quan đến lập trình, hãy nhẹ nhàng đưa học viên quay lại chủ đề học.
${code ? `\nĐoạn code học viên đang xem:\n${String(code).slice(0, 8000)}\n` : ""}
${hist ? `\nHội thoại trước đó:\n${hist}\n` : ""}
Câu hỏi mới: ${prompt}`;
}

function parseJson(text) {
  const clean = String(text)
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "");
  return JSON.parse(clean);
}

// Biến mọi kiểu dữ liệu AI trả về thành chuỗi hiển thị được
function toText(v) {
  if (v == null) return "";
  if (Array.isArray(v))
    return v
      .map((x) => (typeof x === "string" ? x : JSON.stringify(x)))
      .join("\n");
  if (typeof v === "object") return JSON.stringify(v, null, 2);
  return String(v);
}

// ---------- 3. HIỂN THỊ KẾT QUẢ LÊN GIAO DIỆN ----------
let lastCode = "";
let tutorHistory = [];

function renderAnalysis(d, input) {
  const vi = currentLang === "vi";
  lastCode = toText(d.code);

  // Module 1
  document.getElementById("m1-content").innerHTML = `
    <div class="space-y-4 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
      <div class="p-3.5 bg-sky-50/60 dark:bg-slate-800/60 rounded-xl border border-sky-100 dark:border-slate-700">
        <h4 class="font-bold text-sky-800 dark:text-sky-400 mb-1"><i class="fa-solid fa-bullseye mr-1.5"></i>1. ${tuuReg("Mục tiêu bài toán", "Problem Goal")}</h4>
        <p class="text-slate-600 dark:text-slate-300">${escapeHtml(toText(d.goal) || input)}</p>
      </div>
      <div class="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/60 dark:border-slate-700">
        <h4 class="font-bold text-slate-800 dark:text-slate-200 mb-1"><i class="fa-solid fa-gears mr-1.5"></i>2. ${tuuReg("Thuật toán & Độ phức tạp", "Algorithm & Complexity")}</h4>
        <p class="text-slate-600 dark:text-slate-300 mb-2">${escapeHtml(toText(d.algorithm))}</p>
        <ul class="list-disc list-inside space-y-1 text-slate-600 dark:text-slate-400">
          <li>${tuuReg("Độ phức tạp thời gian", "Time Complexity")}: <span class="font-mono text-amber-600 dark:text-amber-400 font-bold">${escapeHtml(toText(d.timeComplexity))}</span></li>
          <li>${tuuReg("Độ phức tạp bộ nhớ", "Space Complexity")}: <span class="font-mono text-emerald-600 dark:text-emerald-400 font-bold">${escapeHtml(toText(d.spaceComplexity))}</span></li>
        </ul>
      </div>
      <div class="p-3.5 bg-emerald-50/50 dark:bg-emerald-950/30 rounded-xl border border-emerald-100 dark:border-emerald-800">
        <h4 class="font-bold text-emerald-800 dark:text-emerald-400 mb-1"><i class="fa-solid fa-check-double mr-1.5"></i>3. ${tuuReg("Kiểm thử mẫu (Test Cases)", "Sample Test Cases")}</h4>
        <p class="font-mono text-[11px] text-slate-600 dark:text-slate-300 whitespace-pre-wrap">${escapeHtml(toText(d.testCases))}</p>
      </div>
    </div>`;

  // Module 2
  document.getElementById("m2-empty").classList.add("hidden");
  document.getElementById("m2-actions").style.display = "flex";
  document.getElementById("m2-code-display").classList.remove("hidden");
  document.getElementById("m2-code-text").innerText = lastCode;

  // Module 3 (kết quả do AI mô phỏng; chạy thật sẽ làm ở bước sau)
  document.getElementById("m3-actions").style.display = "flex";
  document.getElementById("m3-content").innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
      <div class="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800">
        <div class="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs mb-2">
          <i class="fa-solid fa-circle-check text-sm"></i> ${tuuReg("Kiểm tra biên dịch", "Compile check")}
        </div>
        <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">${escapeHtml(toText(d.debugInfo))}</p>
      </div>
      <div class="p-4 bg-slate-900 rounded-xl text-slate-200 font-mono text-xs border border-slate-800">
        <div class="text-slate-400 text-[10px] mb-2 border-b border-slate-700 pb-1">OUTPUT CONSOLE (<span>${tuuReg("AI mô phỏng", "AI simulated")}</span>)</div>
        <pre class="whitespace-pre-wrap text-sky-400">${escapeHtml(toText(d.sampleOutput))}</pre>
      </div>
    </div>`;

  // Module 4
  const ex = Array.isArray(d.explanations) ? d.explanations : [];
  document.getElementById("m4-explanation").innerHTML = ex.length
    ? ex
        .map(
          (e) => `
      <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700">
        <code class="font-mono font-bold text-sky-600 dark:text-sky-400 text-xs whitespace-pre-wrap">${escapeHtml(toText(e.part))}</code>
        <p class="text-xs text-slate-600 dark:text-slate-300 mt-1">${escapeHtml(toText(e.detail))}</p>
      </div>`,
        )
        .join("")
    : `<p class="text-xs text-slate-400 p-3">${tuuReg("AI chưa trả về phần giải thích.", "No explanation returned.")}</p>`;
}

// ---------- 4. GHI ĐÈ HÀM DEMO ----------
async function runPipelineAI() {
  const vi = currentLang === "vi";
  const input = document.getElementById("promptInput").value.trim();
  if (!input) {
    alert(
      vi
        ? "Vui lòng nhập nội dung đề bài trước khi bắt đầu!"
        : "Please enter a problem statement first!",
    );
    return;
  }
  const language = document.getElementById("languageSelect").value;
  const btn = document.querySelector('[data-action="runPipeline"]');
  const statusEl = document.getElementById("analysis-status");
  const oldHtml = btn.innerHTML;

  btn.disabled = true;
  btn.innerHTML =
    '<i class="fa-solid fa-spinner animate-spin"></i> ' +
    (vi ? "Đang gọi AI..." : "Calling AI...");
  statusEl.innerText = vi ? "Đang xử lý..." : "Processing...";

  try {
    const r = await generate({
      contents: analyzePrompt(input, language),
      config: { responseMimeType: "application/json" },
    });
    let d;
    try {
      d = parseJson(r.text);
    } catch {
      d = {
        goal: input,
        algorithm: "AI trả về định dạng không chuẩn, vui lòng thử lại.",
        code: r.text,
        explanations: [],
      };
    }
    addAnalysisHistoryItem(input);
    renderAnalysis(d, input);
    statusEl.innerText = vi ? "Đã phân tích" : "Analyzed";
    statusEl.className =
      "text-xs text-emerald-600 dark:text-emerald-400 font-bold";
    setActiveModule(2);
  } catch (e) {
    statusEl.innerText = vi ? "Lỗi" : "Error";
    alert((vi ? "Lỗi kết nối AI: " : "AI error: ") + (e.message || e));
  } finally {
    btn.disabled = false;
    btn.innerHTML = oldHtml;
  }
}

async function sendChatMessageAI() {
  const vi = currentLang === "vi";
  const input = document.getElementById("chatInput");
  const text = input.value.trim();
  if (!text) return;

  const chat = document.getElementById("chatHistory");
  const emptyState = chat.querySelector(".text-center");
  if (emptyState) emptyState.remove();

  chat.insertAdjacentHTML(
    "beforeend",
    `<div class="bg-sky-50 dark:bg-slate-800 p-2.5 rounded-xl text-right mb-2 text-sky-900 dark:text-sky-300 border border-sky-100 dark:border-slate-700 shadow-sm">
       <strong>${tuuReg("Bạn", "You")}:</strong> ${escapeHtml(text)}
     </div>`,
  );
  const botBox = document.createElement("div");
  botBox.className =
    "bg-white dark:bg-slate-900 p-2.5 rounded-xl mb-2 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800 shadow-sm leading-relaxed";
  botBox.innerHTML = `<strong class="text-sky-600 dark:text-sky-400">AI Tutor:</strong> <span class="text-slate-400">${tuuReg("Đang suy nghĩ...", "Thinking...")}</span>`;
  chat.appendChild(botBox);
  input.value = "";
  chat.scrollTop = chat.scrollHeight;

  const head = `<strong class="text-sky-600 dark:text-sky-400">AI Tutor:</strong> `;
  const nearBottom = () =>
    chat.scrollHeight - chat.scrollTop - chat.clientHeight < 60;
  let opened = false;
  const tw = createTypewriter((txt, done) => {
    const stick = nearBottom(); // chỉ tự cuộn xuống nếu người dùng đang ở cuối khung chat
    botBox.innerHTML =
      head +
      renderTutorHtml(txt) +
      (done ? "" : '<span class="tuu-caret"></span>');
    if (stick) chat.scrollTop = chat.scrollHeight;
  });
  try {
    const r = await generateStream(
      {
        contents: tutorPrompt({
          prompt: text,
          language: document.getElementById("languageSelect").value,
          code: lastCode,
          history: tutorHistory,
        }),
      },
      (full) => {
        opened = true;
        tw.push(full);
      },
    );
    const answer = (r.text || "").trim();
    tutorHistory.push({ role: "user", text }, { role: "tutor", text: answer });
    await tw.finish(answer);
  } catch (e) {
    tw.cancel();
    botBox.innerHTML = `<strong class="text-rose-500">${tuuReg("Lỗi", "Error")}:</strong> ${escapeHtml(e.message || String(e))}`;
  }
  chat.scrollTop = chat.scrollHeight;
}

// Thay hàm demo bằng hàm AI thật (cả bảng nút bấm lẫn lời gọi theo tên)
window.runPipeline = runPipelineAI;
window.sendChatMessage = sendChatMessageAI;
actionHandlers.runPipeline = runPipelineAI;
actionHandlers.sendChatMessage = sendChatMessageAI;
// ---------- API KEY CÁ NHÂN (thử nghiệm) ----------
(function () {
  const $ = (id) => document.getElementById(id);
  const vi = () => typeof currentLang === "undefined" || currentLang === "vi";
  const mask = (k) => k.slice(0, 4) + "••••••••" + k.slice(-4);

  function refresh() {
    const st = $("personalKeyStatus");
    if (!st) return;
    const k = getPersonalKey();
    if (k) {
      st.textContent =
        (vi() ? "Đang dùng key cá nhân: " : "Using personal key: ") + mask(k);
      st.classList.add("tuu-note-ok");
    } else {
      st.textContent = vi()
        ? "Đang dùng key của máy chủ (mặc định)."
        : "Using the server key (default).";
      st.classList.remove("tuu-note-ok");
    }
  }

  function save() {
    const input = $("personalKeyInput");
    const k = (input.value || "").trim();
    if (!PERSONAL_KEY_RE.test(k)) {
      alert(
        vi()
          ? "API key không hợp lệ. Hãy dán lại key lấy từ aistudio.google.com/apikey."
          : "Invalid API key. Paste a key from aistudio.google.com/apikey.",
      );
      return;
    }
    try {
      localStorage.setItem(PERSONAL_KEY_STORAGE, k);
    } catch (e) {
      alert(
        vi()
          ? "Không lưu được key vào localStorage."
          : "Could not save the key to localStorage.",
      );
      return;
    }
    input.value = "";
    cachedModels = null; // dò lại danh sách model bằng key mới
    refresh();
    alert(vi() ? "Đã lưu API key cá nhân." : "Personal API key saved.");
  }

  function clear() {
    try {
      localStorage.removeItem(PERSONAL_KEY_STORAGE);
    } catch (e) {}
    cachedModels = null;
    refresh();
  }

  function toggle() {
    const input = $("personalKeyInput");
    if (input) input.type = input.type === "password" ? "text" : "password";
  }

  Object.assign(actionHandlers, {
    savePersonalKey: save,
    clearPersonalKey: clear,
    togglePersonalKey: toggle,
  });

  // Mỗi lần mở Cài đặt thì cập nhật dòng trạng thái
  document.addEventListener("click", (e) => {
    if (e.target.closest('[data-action="openModal"][data-arg="settingsModal"]'))
      refresh();
  });
  document.addEventListener("tuu-lang", refresh); // đổi VI/EN thì dòng trạng thái key cũng đổi theo
  refresh();
})();
