// benchmark.mjs - Đo Compilation Rate & Pass Test Case của TUU-CodeAgent trên C++, Python, Java, JS.
// Chạy: node benchmark.mjs problems.json [--langs cpp,python,java,js] [--concurrency 4] [--limit 5] [--key AIza...]
// Cần Node 18+. Backend phải đang chạy (npm run dev). Không cần cài thêm gói nào.
import fs from "node:fs/promises";
import path from "node:path";

const argv = process.argv.slice(2);
const file = argv[0];
const opt = (n, d) => {
  const i = argv.indexOf("--" + n);
  return i > 0 ? argv[i + 1] : d;
};
if (!file || file.startsWith("--")) {
  console.error(
    "Cách dùng: node benchmark.mjs problems.json [--langs cpp,python,java,js] [--concurrency 4] [--limit N] [--key GEMINI_KEY]",
  );
  process.exit(1);
}

const BACKEND = process.env.BACKEND || "http://localhost:3000";
const KEY = opt("key", process.env.GEMINI_PERSONAL_KEY || ""); // key cá nhân => hạn mức 60 lượt/phút, không giới hạn ngày
const CONC = Number(opt("concurrency", 4));
const LIMIT = Number(opt("limit", 0));
const OUT = opt("out", "out");
const REPAIR = Number(opt("repair", 0)); // số lần cho AI tự sửa khi code lỗi biên dịch (0 = tắt)

const LANGS = {
  cpp: { label: "C++ (GCC 11)", re: /^C\+\+ \(GCC/i, ext: "cpp", fb: 54 },
  python: { label: "Python 3.10", re: /^Python \(3/i, ext: "py", fb: 71 },
  java: { label: "Java 17", re: /^Java \(OpenJDK/i, ext: "java", fb: 62 },
  js: {
    label: "JavaScript (Node)",
    re: /^JavaScript \(Node/i,
    ext: "js",
    fb: 63,
  },
};
const langKeys = opt("langs", "cpp,python,java,js")
  .split(",")
  .map((s) => s.trim())
  .filter((k) => LANGS[k]);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const b64 = (s) => Buffer.from(String(s ?? ""), "utf8").toString("base64");
const unb64 = (s) =>
  s ? Buffer.from(String(s), "base64").toString("utf8") : "";

// ---------- gọi backend (tự chờ theo Retry-After khi bị 429) ----------
async function api(p, init = {}, tries = 6) {
  for (let i = 0; ; i++) {
    const headers = {
      "Content-Type": "application/json",
      ...(init.headers || {}),
    };
    if (KEY && p.startsWith("/api/generate")) headers["x-goog-api-key"] = KEY;
    let res;
    try {
      res = await fetch(BACKEND + p, {
        ...init,
        headers,
        signal: AbortSignal.timeout(130_000),
      });
    } catch (e) {
      if (i < tries) {
        await sleep(2000 * (i + 1));
        continue;
      }
      throw new Error("Không kết nối được backend: " + e.message);
    }
    if ([429, 502, 503, 504].includes(res.status) && i < tries) {
      const ra = Number(res.headers.get("retry-after")) || 3 * (i + 1);
      await sleep(Math.min(ra, 90) * 1000);
      continue;
    }
    const text = await res.text();
    let data = null;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {}
    if (!res.ok)
      throw new Error(
        (data && data.error && (data.error.message || data.error)) ||
          `HTTP ${res.status}`,
      );
    return data;
  }
}

// ---------- ID ngôn ngữ Judge0 (chọn giống extra.js) ----------
const verOf = (n) => {
  const m = ((String(n).match(/\(([^)]*)\)/) || [])[1] || "").match(
    /(\d+(?:\.\d+)*)/,
  );
  return m ? m[1].split(".").map(Number) : [0];
};
const cmpV = (a, b) => {
  for (let i = 0; i < Math.max(a.length, b.length); i++)
    if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) - (b[i] || 0);
  return 0;
};
async function loadLanguageIds() {
  let list = [];
  try {
    list = await api("/api/judge0/languages");
  } catch (e) {
    console.warn(
      "Không lấy được danh sách ngôn ngữ Judge0, dùng ID mặc định:",
      e.message,
    );
  }
  for (const [k, L] of Object.entries(LANGS)) {
    let c = (Array.isArray(list) ? list : []).filter((l) =>
      L.re.test(String(l.name || "")),
    );
    if (k === "java") {
      const j17 = c.filter((l) => verOf(l.name)[0] === 17);
      if (j17.length) c = j17;
    }
    c.sort((a, b) => cmpV(verOf(b.name), verOf(a.name)));
    L.id = c.length ? c[0].id : L.fb;
  }
}

// ---------- prompt: giống fastAnalyzePrompt trong extra.js (bỏ inputGuide), thêm quy ước I/O để chấm tự động ----------
const VIET_RULE =
  "YÊU CẦU CHUNG: Mọi nội dung văn bản tiếng Việt phải viết bằng tiếng Việt CÓ DẤU đầy đủ. Chỉ phần mã nguồn được giữ nguyên cú pháp lập trình.";
const JS_RULE =
  'Quy tắc riêng cho JavaScript (Node.js): đọc dữ liệu bằng module có sẵn readline, dùng rl.question("lời nhắc rõ ràng: ", callback) cho từng lần nhập và gọi rl.close() khi xong; không dùng prompt()/alert() của trình duyệt và không dùng thư viện ngoài.';
const IO_RULE =
  "QUY ƯỚC CHẤM TỰ ĐỘNG: chương trình đọc dữ liệu từ stdin đúng định dạng đề bài, chỉ in ĐÚNG kết quả ra stdout theo định dạng đề bài. KHÔNG in lời nhắc nhập liệu, KHÔNG in chữ thừa.";

function buildPrompt(statement, langLabel) {
  const js = /JavaScript/i.test(langLabel) ? "\n" + JS_RULE : "";
  return `Phân tích đề bài lập trình sau và viết mã nguồn hoàn chỉnh bằng ${langLabel}.
Hãy trả về ĐÚNG định dạng JSON thuần túy (không bọc markdown block nào khác) gồm các trường:
- "goal": Mục tiêu bài toán, tối đa 2 câu.
- "algorithm": Các bước thuật toán, ngắn gọn (3 đến 5 ý).
- "timeComplexity": Độ phức tạp thời gian (ví dụ O(N)).
- "spaceComplexity": Độ phức tạp không gian (ví dụ O(1)).
- "testCases": 2 đến 3 test case mẫu, mỗi test ngắn gọn.
- "code": Đoạn mã nguồn hoàn chỉnh bằng ${langLabel}, thụt lề chuẩn, mỗi dòng chỉ làm một việc.
${js}

${VIET_RULE}
${IO_RULE}

Đề bài: ${statement}`;
}

function parseCode(text) {
  const clean = String(text)
    .trim()
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "");
  try {
    const d = JSON.parse(clean);
    const c = Array.isArray(d.code) ? d.code.join("\n") : String(d.code ?? "");
    if (c.trim()) return { code: c, parsed: true };
  } catch {}
  const m = String(text).match(/```[a-z+]*\n([\s\S]*?)```/i);
  return { code: m ? m[1] : String(text), parsed: false };
}

// Judge0 luôn lưu Java là Main.java nên lớp chứa main() phải tên Main.
// Bản sửa: chỉ đổi tên lớp THỰC SỰ chứa main() (lớp bao ngoài main), không đổi nhầm lớp lồng nhau như Edge, Node...
function javaCodeMask(code) {
  // thay nội dung chuỗi, ký tự và chú thích bằng dấu cách để đếm ngoặc {} không bị nhiễu
  return code.replace(
    /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g,
    (m) => " ".repeat(m.length),
  );
}
function normalizeJava(code) {
  const masked = javaCodeMask(code);
  const main = masked.search(/static\s+void\s+main\s*\(/);
  let name = null;
  if (main >= 0) {
    for (const m of masked
      .slice(0, main)
      .matchAll(/\b(?:class|interface|enum|record)\s+([A-Za-z_]\w*)/g)) {
      const open = masked.indexOf("{", m.index);
      if (open < 0 || open > main) continue;
      let depth = 0,
        end = -1;
      for (let i = open; i < masked.length; i++) {
        if (masked[i] === "{") depth++;
        else if (masked[i] === "}" && --depth === 0) {
          end = i;
          break;
        }
      }
      if (end > main) name = m[1]; // lớp bao main(); lớp khai báo sau (lồng sâu hơn) thắng
    }
  }
  if (!name) {
    const m = code.match(
      /public\s+(?:final\s+|abstract\s+)*class\s+([A-Za-z_]\w*)/,
    );
    if (m) name = m[1];
  }
  return !name || name === "Main"
    ? code
    : code.replace(new RegExp("\\b" + name + "\\b", "g"), "Main");
}

// ---------- sinh code (có cache để chạy lại không tốn lượt AI) ----------
async function getCode(problem, key) {
  const L = LANGS[key];
  const f = path.join(OUT, "code", `${problem.id}.${key}.json`);
  try {
    return JSON.parse(await fs.readFile(f, "utf8"));
  } catch {}
  const t0 = Date.now();
  const r = await api("/api/generate", {
    method: "POST",
    body: JSON.stringify({
      prompt: buildPrompt(problem.statement, L.label),
      responseMimeType: "application/json",
    }),
  });
  const { code, parsed } = parseCode(r.text);
  const rec = { code, parsed, model: r.model, genMs: Date.now() - t0 };
  await fs.mkdir(path.dirname(f), { recursive: true });
  await fs.writeFile(f, JSON.stringify(rec, null, 2));
  await fs.writeFile(
    path.join(OUT, "code", `${problem.id}.${key}.${L.ext}`),
    rec.code,
  );
  return rec;
}

// Sửa lỗi C++ thường gặp của mô hình: thiếu chữ "include" và dòng code dính nhau (ký tự \n nguyên văn)
const CPP_HEADERS =
  "iostream vector algorithm string cmath queue stack map set unordered_map unordered_set cstdio cstdlib cstring climits cctype numeric functional deque bitset sstream iomanip tuple utility array list cstdint limits memory iterator cassert".split(
    " ",
  );
function repairCpp(code) {
  let c = String(code);
  if (!c.includes("\n") || c.split("\n").length < 4)
    c = c.replace(/\\n/g, "\n").replace(/\\t/g, "\t");
  return c
    .split("\n")
    .map((line) => {
      const m = line
        .trim()
        .match(/^#\s*(?:include\s*)?<?([a-z_]+|bits\/stdc\+\+\.h)>?[>#]*\s*$/);
      return m && (CPP_HEADERS.includes(m[1]) || m[1].startsWith("bits/"))
        ? `#include <${m[1]}>`
        : line;
    })
    .join("\n");
}

// ---------- chấm bằng Judge0 theo batch ----------
const FIELDS = "token,status_id,stdout,stderr,compile_output,message,time";
async function judge(key, code, tests) {
  const results = [];
  for (let i = 0; i < tests.length; i += 20) {
    const chunk = tests.slice(i, i + 20);
    const created = await api(
      "/api/judge0/submissions/batch?base64_encoded=true",
      {
        method: "POST",
        body: JSON.stringify({
          submissions: chunk.map((t) => ({
            source_code: b64(
              key === "cpp"
                ? repairCpp(code)
                : key === "java"
                  ? normalizeJava(code)
                  : code,
            ),
            language_id: LANGS[key].id,
            stdin: b64(t.input),
            expected_output: b64(t.output),
            cpu_time_limit: 5,
            wall_time_limit: 15,
          })),
        }),
      },
    );
    const tokens = created.map((x) => x.token);
    const done = {};
    for (let n = 0; n < 90 && Object.keys(done).length < tokens.length; n++) {
      await sleep(Math.min(700 + 150 * n, 2500));
      const r = await api(
        `/api/judge0/submissions/batch?base64_encoded=true&fields=${FIELDS}&tokens=${tokens.join(",")}`,
      );
      for (const s of r.submissions || [])
        if (s && s.status_id >= 3) done[s.token] = s;
    }
    for (const tk of tokens) {
      const s = done[tk];
      results.push(
        s
          ? {
              status: s.status_id,
              stderr: unb64(s.stderr).slice(0, 300),
              compile: unb64(s.compile_output).slice(0, 300),
              out: unb64(s.stdout).slice(0, 200),
              time: s.time,
            }
          : { status: 0, stderr: "timeout chờ Judge0", compile: "", out: "" },
      );
    }
  }
  return results;
}

// ---------- tự sửa: gửi lỗi biên dịch lại cho AI để sinh code mới ----------
async function repairByAI(problem, key, code, error) {
  const L = LANGS[key];
  const js = key === "js" ? "\n" + JS_RULE : "";
  const prompt = `Đoạn mã ${L.label} dưới đây bị lỗi khi biên dịch hoặc chạy. Hãy sửa lỗi và trả về ĐÚNG định dạng JSON thuần túy (không bọc markdown) gồm một trường "code" chứa mã nguồn hoàn chỉnh đã sửa. Giữ nguyên thuật toán, chỉ sửa lỗi.${js}
${IO_RULE}

Đề bài: ${problem.statement}

Mã nguồn lỗi:
${code}

Thông báo lỗi:
${String(error).slice(0, 1500)}`;
  const r = await api("/api/generate", {
    method: "POST",
    body: JSON.stringify({ prompt, responseMimeType: "application/json" }),
  });
  return parseCode(r.text).code;
}

async function evalCode(problem, key, code) {
  const res = await judge(key, code, problem.tests);
  const syntaxErr =
    (key === "python" || key === "js") &&
    res.some((r) => /SyntaxError|IndentationError|TabError/.test(r.stderr));
  const compileFail = res.some((r) => r.status === 6) || syntaxErr;
  const passed = compileFail ? 0 : res.filter((r) => r.status === 3).length;
  const err = compileFail
    ? res.find((r) => r.status === 6)?.compile ||
      res.find((r) => r.stderr)?.stderr ||
      ""
    : "";
  return {
    compiled: !compileFail,
    passed,
    err,
    statuses: res.map((r) => r.status),
  };
}

// ---------- chạy 1 cặp (bài, ngôn ngữ) ----------
async function runJob(problem, key) {
  const base = {
    id: problem.id,
    title: problem.title || "",
    level: problem.level || "?",
    topic: problem.topic || "?",
    lang: key,
    tests: problem.tests.length,
  };
  try {
    const g = await getCode(problem, key);
    let cur = g.code;
    let r = await evalCode(problem, key, cur);
    const firstCompiled = r.compiled;
    let repairs = 0;
    while (!r.compiled && repairs < REPAIR) {
      repairs++;
      cur = await repairByAI(problem, key, cur, r.err);
      await fs.writeFile(
        path.join(
          OUT,
          "code",
          `${problem.id}.${key}.repaired.${LANGS[key].ext}`,
        ),
        cur,
      );
      r = await evalCode(problem, key, cur);
    }
    return {
      ...base,
      compiled: r.compiled,
      firstCompiled,
      repairs,
      passed: r.passed,
      allPass: r.compiled && r.passed === problem.tests.length,
      parsed: g.parsed,
      model: g.model,
      statuses: r.statuses,
      error: r.err,
    };
  } catch (e) {
    return {
      ...base,
      compiled: false,
      firstCompiled: false,
      repairs: 0,
      passed: 0,
      allPass: false,
      infraError: true,
      error: e.message,
      statuses: [],
    };
  }
}

async function pool(items, n, fn) {
  let i = 0,
    done = 0;
  const workers = Array.from({ length: n }, async () => {
    while (i < items.length) {
      const it = items[i++];
      const r = await fn(it);
      done++;
      const tag = r.infraError
        ? "LỖI HẠ TẦNG"
        : r.compiled
          ? `${r.passed}/${r.tests}`
          : "COMPILE FAIL";
      console.log(`[${done}/${items.length}] ${r.id} ${r.lang}: ${tag}`);
    }
  });
  await Promise.all(workers);
}

// ---------- tổng hợp ----------
const pct = (a, b) => (b ? ((100 * a) / b).toFixed(1) : "-");
function summarize(rows, groupBy) {
  const out = [];
  const keys = [...new Set(rows.map((r) => (groupBy ? r[groupBy] : "ALL")))];
  for (const g of keys) {
    for (const lang of langKeys) {
      const rs = rows.filter(
        (r) =>
          r.lang === lang &&
          (groupBy ? r[groupBy] === g : true) &&
          !r.infraError,
      );
      if (!rs.length) continue;
      const tests = rs.reduce((s, r) => s + r.tests, 0);
      out.push({
        group: g,
        lang,
        problems: rs.length,
        compilationRateFirstTry: pct(
          rs.filter((r) => r.firstCompiled).length,
          rs.length,
        ),
        compilationRate: pct(rs.filter((r) => r.compiled).length, rs.length),
        testPassRate: pct(
          rs.reduce((s, r) => s + r.passed, 0),
          tests,
        ),
        problemPassRate: pct(rs.filter((r) => r.allPass).length, rs.length),
      });
    }
  }
  return out;
}

const csv = (rows) => {
  if (!rows.length) return "";
  const cols = Object.keys(rows[0]);
  const q = (v) =>
    `"${String(v ?? "")
      .replace(/"/g, '""')
      .replace(/\r?\n/g, " ")}"`;
  return (
    "\ufeff" +
    [
      cols.join(","),
      ...rows.map((r) => cols.map((c) => q(r[c])).join(",")),
    ].join("\n")
  );
};

(async () => {
  let problems = JSON.parse(await fs.readFile(file, "utf8"));
  if (LIMIT > 0) problems = problems.slice(0, LIMIT);
  const bad = problems.filter(
    (p) => !p.id || !p.statement || !Array.isArray(p.tests) || !p.tests.length,
  );
  if (bad.length) {
    console.error(
      "Bài thiếu id/statement/tests:",
      bad.map((p) => p.id || "(không id)").join(", "),
    );
    process.exit(1);
  }

  await loadLanguageIds();
  console.log(
    `Backend: ${BACKEND} | ${problems.length} bài × ${langKeys.length} ngôn ngữ = ${problems.length * langKeys.length} lượt | song song ${CONC}`,
  );
  console.log(
    "ID Judge0:",
    langKeys.map((k) => `${k}=${LANGS[k].id}`).join(" "),
  );

  const jobs = problems.flatMap((p) => langKeys.map((k) => [p, k]));
  const rows = [];
  await fs.mkdir(OUT, { recursive: true });
  await pool(jobs, CONC, async ([p, k]) => {
    const r = await runJob(p, k);
    rows.push(r);
    return r;
  });
  rows.sort(
    (a, b) =>
      String(a.id).localeCompare(String(b.id), undefined, { numeric: true }) ||
      a.lang.localeCompare(b.lang),
  );

  await fs.writeFile(
    path.join(OUT, "results.json"),
    JSON.stringify(rows, null, 2),
  );
  await fs.writeFile(
    path.join(OUT, "per_problem.csv"),
    csv(rows.map((r) => ({ ...r, statuses: r.statuses.join("|") }))),
  );
  const all = [
    ...summarize(rows),
    ...summarize(rows, "level"),
    ...summarize(rows, "topic"),
  ];
  await fs.writeFile(path.join(OUT, "summary.csv"), csv(all));

  console.log("\n=== TỔNG HỢP ===");
  console.table(summarize(rows));
  console.log("Theo mức độ:");
  console.table(summarize(rows, "level"));
  const infra = rows.filter((r) => r.infraError).length;
  if (infra)
    console.warn(
      `⚠ ${infra} lượt lỗi hạ tầng (mạng/rate limit), không tính vào tỉ lệ. Chạy lại lệnh cũ để chỉ chạy phần còn thiếu của AI (code đã cache).`,
    );
  console.log(
    `Đã ghi: ${OUT}/summary.csv, per_problem.csv, results.json, code/`,
  );
})();
