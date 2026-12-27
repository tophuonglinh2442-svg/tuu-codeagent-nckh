// Cầu nối: nhận yêu cầu theo kiểu Judge0 từ extension, gọi OnlineCompiler.io, trả về theo kiểu Judge0.
import { randomUUID } from "node:crypto";

const OC_URL = "https://api.onlinecompiler.io/api/run-code-sync/";

// id kiểu Judge0 -> tên trình biên dịch của OnlineCompiler.io
const LANGS = {
  54: { name: "C++ (GCC 15)", compiler: "g++-15", compiled: true },
  71: { name: "Python (3.14)", compiler: "python-3.14", compiled: false },
  62: { name: "Java (OpenJDK 25)", compiler: "openjdk-25", compiled: true },
  63: {
    name: "JavaScript (Node.js 24)",
    compiler: "nodejs-24",
    compiled: false,
  },
};

const results = new Map(); // token -> kết quả (để hỏi lại theo token)

const dec = (s, b64) =>
  b64
    ? Buffer.from(String(s || ""), "base64").toString("utf8")
    : String(s || "");
const enc = (s, b64) =>
  b64
    ? Buffer.from(String(s || ""), "utf8").toString("base64")
    : String(s || "");

// Lỗi biên dịch của g++ / javac có dạng  "file:dòng: error:"
const COMPILE_ERR = /:\d+(:\d+)?: (fatal )?error:|error: /i;

// Bỏ cảnh báo (warning) của trình biên dịch g++/javac, giữ lại phần stderr do chương trình tự in
function stripWarnings(text) {
  const lines = String(text || "").split("\n");
  const keep = [];
  let skipping = false;
  for (const ln of lines) {
    if (
      /^\S+:\d+(:\d+)?: (warning|note):/.test(ln) ||
      /^\S+: In (member )?function/.test(ln)
    ) {
      skipping = true;
      continue;
    }
    if (skipping && (/^\s*\d*\s*\|/.test(ln) || ln.trim() === "")) continue;
    skipping = false;
    keep.push(ln);
  }
  return keep.join("\n").trim();
}

function toJudge0(r, lang, b64) {
  const out = r.output || "";
  const err = r.error || "";
  const code = Number(r.exit_code ?? 0);
  let id = 3,
    desc = "Accepted",
    compile = "",
    stderr = "";
  if (code === 0) {
    stderr = lang.compiled ? stripWarnings(err) : err;
  } else if (
    lang.compiled &&
    !out &&
    COMPILE_ERR.test(err) &&
    !/Exception in thread/.test(err)
  ) {
    id = 6;
    desc = "Compilation Error";
    compile = err;
  } else if (
    /time limit|timed out|timeout/i.test(err) ||
    (r.signal === "SIGKILL" && Number(r.time) >= 29)
  ) {
    id = 5;
    desc = "Time Limit Exceeded";
    stderr = err;
  } else {
    id = 11;
    desc = "Runtime Error (NZEC)";
    stderr = err;
  }
  return {
    token: "",
    status: { id, description: desc },
    stdout: enc(out, b64),
    stderr: enc(stderr, b64),
    compile_output: enc(compile, b64),
    message: enc("", b64),
    time: r.time ?? null,
    memory: r.memory ?? null,
    exit_code: code,
  };
}

export function onlineCompilerHandler() {
  return async (req, res) => {
    const key = process.env.ONLINECOMPILER_KEY;
    const path = req.path;
    const b64 = String(req.query.base64_encoded) === "true";

    if (req.method === "GET" && path === "/languages") {
      return res.json(
        Object.entries(LANGS).map(([id, l]) => ({
          id: Number(id),
          name: l.name,
        })),
      );
    }

    if (req.method === "GET" && path.startsWith("/submissions/")) {
      const r = results.get(path.split("/")[2]);
      return r
        ? res.json(r)
        : res.status(404).json({ error: "Không tìm thấy token" });
    }

    if (req.method === "POST" && path === "/submissions") {
      if (!key)
        return res
          .status(500)
          .json({
            error: { message: "Thiếu ONLINECOMPILER_KEY trong file .env" },
          });
      const lang = LANGS[Number(req.body?.language_id)];
      if (!lang)
        return res
          .status(400)
          .json({ error: { message: "Ngôn ngữ chưa được hỗ trợ" } });
      try {
        const r = await fetch(OC_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: key },
          body: JSON.stringify({
            compiler: lang.compiler,
            code: dec(req.body.source_code, b64),
            input: dec(req.body.stdin, b64),
          }),
          signal: AbortSignal.timeout(50_000),
        });
        const data = await r.json().catch(() => ({}));
        if (!r.ok)
          return res.status(r.status).json({
            error: {
              message:
                `OnlineCompiler ${r.status}: ${data.error || data.detail || ""}`.trim(),
            },
          });
        const out = toJudge0(data, lang, b64);
        out.token = randomUUID();
        results.set(out.token, out);
        if (results.size > 200) results.delete(results.keys().next().value);
        return res.status(201).json(out);
      } catch (e) {
        return res
          .status(502)
          .json({ error: { message: "Lỗi máy chủ phía sau: " + e.message } });
      }
    }
    res.status(404).json({ error: { message: "Đường dẫn không hỗ trợ" } });
  };
}
