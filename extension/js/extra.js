// js/extra.js - Bổ sung cho TUU-CodeAgent (Chrome Extension MV3). Nạp SAU app.js và ai.js.
//  1) Module 3: kiểm tra & sửa lỗi thật (gọi Gemini, kèm lỗi biên dịch thật từ Judge0).
//  2) Cửa sổ console chạy thử: chạy code trên máy chủ Judge0 (tiện ích Chrome không chạy được chương trình trên máy),
//     cho gõ dữ liệu vào như console Dev-C++.
//
// Cách console "tương tác" hoạt động: Judge0 chỉ nhận toàn bộ dữ liệu nhập một lần, nên mỗi lần bạn nhấn Enter,
// chương trình được chạy lại với tất cả các dòng đã nhập. Phần chương trình in ra trước khi nó đòi dòng tiếp theo
// được ghép đúng vị trí, nhìn như một console thật.
(function () {
  "use strict";

  const JUDGE_BASE = "https://ce.judge0.com";
  const FALLBACK_IDS = { cpp: 54, python: 71, java: 62, js: 63 }; // dùng khi không lấy được danh sách ngôn ngữ
  const MARK_NEED = "[[TUU:NEED_INPUT]]";
  const MARK_BAD = "[[TUU:BAD_INPUT]]";
  const MAX_LINES = 200;

  const $ = (id) => document.getElementById(id);
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const isEn = () => typeof currentLang !== "undefined" && currentLang === "en";
  // T() cũng đăng ký cặp (vi, en) với app.js để tự dịch lại chữ đang hiện khi người dùng đổi ngôn ngữ
  const T = (vi, en) =>
    typeof tuuReg === "function" ? tuuReg(vi, en) : isEn() ? en : vi;
  const judgeBase = () =>
    (typeof TUU_JUDGE_BASE !== "undefined" && TUU_JUDGE_BASE) || JUDGE_BASE;

  const txt = (v) => {
    if (v == null) return "";
    if (Array.isArray(v))
      return v
        .map((x) => (typeof x === "string" ? x : JSON.stringify(x)))
        .join("\n");
    if (typeof v === "object") return JSON.stringify(v, null, 2);
    return String(v);
  };
  const esc = (v) =>
    txt(v).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );

  // Đọc chữ trong một phần tử và khôi phục dấu xuống dòng từ thẻ <br>
  // (gán innerText đổi "\n" thành <br>; khi phần tử đang bị ẩn, đọc innerText lại trả về chữ DÍNH LIỀN, mất xuống dòng)
  function readText(node) {
    if (!node.childNodes) return node.innerText || "";
    let out = "";
    node.childNodes.forEach((n) => {
      if (n.nodeType === 3) out += n.nodeValue;
      else if (n.nodeName === "BR") out += "\n";
      else out += readText(n);
    });
    return out;
  }

  // Code hiện tại của Module 2. Ưu tiên biến lastCode của ai.js (nguyên vẹn), nếu không có thì đọc từ khung code.
  function currentCode() {
    if (typeof lastCode === "string" && lastCode.trim()) return lastCode;
    const el = $("m2-code-text");
    return el ? readText(el) : "";
  }

  // ============================================================
  // 1. MÃ HÓA BASE64 (Judge0 dùng base64 để gửi/nhận nội dung có ký tự đặc biệt, tiếng Việt)
  // ============================================================
  function b64enc(s) {
    const bytes = new TextEncoder().encode(s);
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000)
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  function b64dec(s) {
    if (!s) return "";
    const bin = atob(String(s));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  // ============================================================
  // 2. JUDGE0: chọn ngôn ngữ, gửi code, đợi kết quả
  // ============================================================
  // Giá trị ô chọn ngôn ngữ của bạn: "C++ (GCC 11)", "Python 3.10", "Java 17", "JavaScript (Node)"
  function languageKey(value) {
    const v = String(value || "");
    if (/^JavaScript/i.test(v)) return "js";
    if (/^C\+\+/i.test(v)) return "cpp";
    if (/^Python/i.test(v)) return "python";
    if (/^Java/i.test(v)) return "java";
    return "";
  }

  const NAME_PATTERNS = {
    cpp: /^C\+\+ \(GCC/i,
    python: /^Python \(3/i,
    java: /^Java \(OpenJDK/i,
    js: /^JavaScript \(Node/i,
  };

  function versionOf(name) {
    const inner = (String(name).match(/\(([^)]*)\)/) || [])[1] || "";
    const m = inner.match(/(\d+(?:\.\d+)*)/);
    return m ? m[1].split(".").map(Number) : [0];
  }
  function cmpVersion(a, b) {
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      const d = (a[i] || 0) - (b[i] || 0);
      if (d) return d;
    }
    return 0;
  }
  // Chọn bản mới nhất của từng ngôn ngữ (riêng Java ưu tiên bản 17 như tên trên giao diện)
  function pickLanguageId(list, key) {
    const re = NAME_PATTERNS[key];
    let cands = (Array.isArray(list) ? list : []).filter(
      (l) => re && re.test(String(l.name || "")),
    );
    if (!cands.length) return FALLBACK_IDS[key];
    if (key === "java") {
      const j17 = cands.filter((l) => versionOf(l.name)[0] === 17);
      if (j17.length) cands = j17;
    }
    cands.sort((a, b) => cmpVersion(versionOf(b.name), versionOf(a.name)));
    return cands[0].id;
  }

  let languagesPromise = null;
  async function languageId(key) {
    if (!languagesPromise) {
      languagesPromise = judgeFetch("/languages").catch(() => {
        languagesPromise = null;
        return [];
      });
    }
    return pickLanguageId(await languagesPromise, key) || FALLBACK_IDS[key];
  }

  async function judgeFetch(path, init) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 30000);
    let attempt = 0;
    try {
      for (;;) {
        let res;
        try {
          res = await fetch(judgeBase() + path, {
            ...(init || {}),
            signal: ctrl.signal,
          });
        } catch (e) {
          if (e && e.name === "AbortError")
            throw new Error(
              T(
                "Máy chủ chạy code phản hồi quá lâu.",
                "The code runner took too long.",
              ),
            );
          throw new Error(
            T(
              "Không kết nối được máy chủ chạy code (Judge0). Kiểm tra mạng rồi thử lại.",
              "Cannot reach the code runner (Judge0). Check your connection.",
            ),
          );
        }
        // Máy chủ công cộng hay giới hạn tốc độ: chờ rồi thử lại tối đa 2 lần
        if (
          (res.status === 429 || res.status === 502 || res.status === 503) &&
          attempt < 2
        ) {
          attempt++;
          await sleep(2000 * attempt);
          continue;
        }
        const raw = await res.text();
        let data = null;
        try {
          data = raw ? JSON.parse(raw) : null;
        } catch (e) {
          /* không phải JSON */
        }
        if (!res.ok) {
          const err = new Error(
            (data && (data.error || data.message)) || `Judge0 ${res.status}`,
          );
          err.status = res.status;
          if (res.status === 429)
            err.message = T(
              "Judge0 đang giới hạn tốc độ, hãy thử lại sau vài giây.",
              "Judge0 is rate limiting, try again in a few seconds.",
            );
          throw err;
        }
        return data;
      }
    } finally {
      clearTimeout(timer);
    }
  }

  function normalizeResult(r) {
    r = r || {};
    return {
      statusId: r.status ? r.status.id : 0,
      statusDescription: r.status ? r.status.description : "",
      stdout: b64dec(r.stdout),
      stderr: b64dec(r.stderr),
      compile: b64dec(r.compile_output),
      message: b64dec(r.message),
      time: r.time,
    };
  }

  // Gửi code tới Judge0 và đợi kết quả. Ưu tiên wait=true; nếu máy chủ không cho thì gửi rồi hỏi kết quả theo token.
  async function runJudge0(key, source, stdin) {
    const body = JSON.stringify({
      source_code: b64enc(source),
      language_id: await languageId(key),
      stdin: b64enc(stdin || ""),
    });
    const headers = { "Content-Type": "application/json" };
    let created = null;

    try {
      created = await judgeFetch("/submissions?base64_encoded=true&wait=true", {
        method: "POST",
        headers,
        body,
      });
    } catch (e) {
      if (!(e.status === 400 && /wait/i.test(e.message))) throw e;
    }
    if (!created || !created.token) {
      created = await judgeFetch(
        "/submissions?base64_encoded=true&wait=false",
        { method: "POST", headers, body },
      );
    }
    if (created && created.status && created.status.id >= 3)
      return normalizeResult(created);

    const token = created && created.token;
    if (!token)
      throw new Error(
        T("Judge0 không trả về kết quả.", "Judge0 returned no result."),
      );
    for (let i = 1; i <= 60; i++) {
      await sleep(Math.min(400 + 100 * i, 1500));
      const r = await judgeFetch(`/submissions/${token}?base64_encoded=true`);
      if (r && r.status && r.status.id >= 3) return normalizeResult(r);
    }
    throw new Error(
      T(
        "Chạy quá lâu, đã dừng chờ kết quả.",
        "Timed out waiting for the result.",
      ),
    );
  }

  // ============================================================
  // 3. CHUẨN BỊ MÃ NGUỒN: báo cho console biết khi chương trình "đòi nhập thêm dữ liệu"
  // ============================================================
  // C++: bắt lỗi đọc hết dữ liệu (cin/scanf) và in dấu hiệu. #line 1 giữ nguyên số dòng khi báo lỗi biên dịch.
  const CPP_PRELUDE = [
    "#include <iostream>",
    "#include <cstdio>",
    "#include <cstdlib>",
    "#include <cstdarg>",
    "#include <exception>",
    "static void tuu_term_handler() {",
    "  std::cout.flush(); std::fflush(stdout);",
    '  std::cerr << (std::cin.eof() ? "\\n' +
      MARK_NEED +
      '" : "\\n' +
      MARK_BAD +
      '") << std::endl;',
    "  std::_Exit(7);",
    "}",
    "static int tuu_scanf(const char* f, ...) {",
    "  va_list a; va_start(a, f); int r = ::vscanf(f, a); va_end(a);",
    '  if (r == EOF) { std::fflush(stdout); std::fprintf(stderr, "\\n' +
      MARK_NEED +
      '"); std::fflush(stderr); std::_Exit(7); }',
    "  return r;",
    "}",
    "namespace std { using ::tuu_scanf; }",
    "#define scanf tuu_scanf",
    "namespace { struct TuuInit { TuuInit() {",
    "  std::cin.exceptions(std::ios::failbit | std::ios::badbit);",
    "  std::set_terminate(tuu_term_handler);",
    "} } tuu_init_obj; }",
    "#line 1",
  ].join("\n");

  // JavaScript (Node). Viết trên MỘT dòng để không lệch số dòng khi báo lỗi.
  //  - prompt-sync và prompt() (hay gặp trong code AI viết) được giả lập, đọc từng dòng từ dữ liệu nhập
  //  - chế độ "probe": báo cho console biết chương trình đang chờ nhập (readline.question) hoặc chờ hết dữ liệu
  //    (on('line'), readFileSync(0), stdin 'end'...), giống Node thật chờ đến khi bấm Ctrl+D
  const JS_BODY = [
    "var fs=require('fs');",
    "var S={q:false,eof:false,uc:false};",
    "var written=0,atEof=0;",
    "var ow=process.stdout.write;",
    "process.stdout.write=function(c){if(!S.eof){written+=String(c).length}return ow.apply(process.stdout,arguments)};",
    "function markEof(){if(!S.eof){S.eof=true;atEof=written}}",
    "var buf='',ended=false;",
    "function fill(){var b=Buffer.alloc(4096),n=0;for(;;){try{n=fs.readSync(0,b,0,4096,null);break}catch(e){if(e.code==='EAGAIN')continue;if(e.code==='EOF'){n=0;break}throw e}}if(n<=0){ended=true;return}buf+=b.toString('utf8',0,n)}",
    "function readLine(){for(;;){var i=buf.indexOf('\\n');if(i>=0){var l=buf.slice(0,i);buf=buf.slice(i+1);return l.replace(/\\r$/,'')}if(ended){if(buf){var r=buf;buf='';return r}return null}fill()}}",
    "function ask(m){if(m!==undefined&&m!==null){process.stdout.write(String(m))}var l=readLine();if(l===null&&PROBE){process.stderr.write('\\n" +
      MARK_NEED +
      "');process.exit(7)}return l}",
    "var Mod=require('module'),load=Mod._load;",
    "Mod._load=function(request){if(request==='prompt-sync'){return function(){var p=function(m){return ask(m)};p.hide=p;p.history={save:function(){}};return p}}return load.apply(this,arguments)};",
    "if(typeof global.prompt!=='function'){global.prompt=ask}",
    "if(PROBE){",
    "try{var R=require('readline');var q=R.Interface.prototype.question;R.Interface.prototype.question=function(a,b,c){S.q=true;var cb=typeof b==='function'?b:c;var w=function(x){S.q=false;if(cb)cb(x)};return typeof b==='function'?q.call(this,a,w):q.call(this,a,b,w)};var cl=R.Interface.prototype.close;R.Interface.prototype.close=function(){if(!S.eof){S.uc=true}return cl.apply(this,arguments)}}catch(e){}",
    "var rfs=fs.readFileSync;fs.readFileSync=function(p){if(p===0||p==='/dev/stdin'){markEof()}return rfs.apply(this,arguments)};",
    "process.stdin.on('end',markEof);",
    "process.on('exit',function(){if(S.q){process.stderr.write('\\n" +
      MARK_NEED +
      "');process.exitCode=7}else if(S.eof&&!S.uc){process.stderr.write('\\n[[TUU:NEED_EOF:'+atEof+']]');process.exitCode=7}});",
    "}",
  ].join("");
  const jsPrelude = (probe) =>
    "(function(){var PROBE=" +
    (probe ? "true" : "false") +
    ";" +
    JS_BODY +
    "})();";
  const JS_PROBE = jsPrelude(true);
  const JS_RAW = jsPrelude(false);

  // Judge0 luôn lưu file Java là Main.java và chạy "java Main" nên lớp chứa main() phải tên Main.
  // Chỉ đổi tên lớp THỰC SỰ bao quanh main(), không đổi nhầm lớp lồng nhau như Edge, Node...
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
        let depth = 0;
        let end = -1;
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
    if (!name || name === "Main") return code;
    return code.replace(new RegExp("\\b" + name + "\\b", "g"), "Main");
  }

  // Sửa lỗi C++ thường gặp của mô hình: thiếu chữ "include" (#iostream) và dòng code dính nhau (ký tự \n nguyên văn)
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
          .match(
            /^#\s*(?:include\s*)?<?([a-z_]+|bits\/stdc\+\+\.h)>?[>#]*\s*$/,
          );
        return m && (CPP_HEADERS.includes(m[1]) || m[1].startsWith("bits/"))
          ? `#include <${m[1]}>`
          : line;
      })
      .join("\n");
  }

  // Java: bọc System.in để khi chương trình đọc HẾT dữ liệu thì in dấu hiệu "cần nhập thêm" rồi dừng,
  // giống C++ và Python. Cần cho các chương trình kiểm tra hasNextInt()/readLine()==null rồi thoát êm.
  const JAVA_STDIN_HOOK =
    "\nclass TuuStdin {\n" +
    "  static final java.io.InputStream IN = new java.io.InputStream() {\n" +
    "    private final java.io.InputStream real = System.in;\n" +
    '    private void need() { System.out.flush(); System.err.print("\\n' +
    MARK_NEED +
    '"); System.err.flush(); Runtime.getRuntime().halt(7); }\n' +
    "    public int read() throws java.io.IOException { int b = real.read(); if (b < 0) need(); return b; }\n" +
    "    public int read(byte[] buf, int off, int len) throws java.io.IOException { if (len == 0) return 0; int n = real.read(buf, off, len); if (n < 0) need(); return n; }\n" +
    "    public int available() throws java.io.IOException { return real.available(); }\n" +
    "  };\n" +
    "}\n";
  function javaProbeSource(code) {
    return (
      normalizeJava(code).replace(/\bSystem\.in\b/g, "TuuStdin.IN") +
      JAVA_STDIN_HOOK
    );
  }

  function probeSource(key, code) {
    if (key === "cpp") return CPP_PRELUDE + "\n" + repairCpp(code);
    if (key === "js") return JS_PROBE + code;
    if (key === "java") return javaProbeSource(code);
    return code;
  }
  function rawSource(key, code) {
    if (key === "js") return JS_RAW + code;
    if (key === "cpp") return repairCpp(code);
    return key === "java" ? normalizeJava(code) : code;
  }

  // Bỏ các dấu hiệu nội bộ và đoạn chuẩn bị JavaScript khỏi thông báo lỗi hiển thị cho người dùng
  function cleanErr(s) {
    return String(s || "")
      .split(JS_PROBE)
      .join("")
      .split(JS_RAW)
      .join("")
      .split(MARK_NEED)
      .join("")
      .split(MARK_BAD)
      .join("")
      .replace(/\[\[TUU:NEED_EOF:\d+\]\]/g, "")
      .trim();
  }

  // Phân loại kết quả một lần chạy
  function classify(key, res, mode) {
    const id = res.statusId;
    const err = res.stderr || "";
    if (id === 6)
      return {
        kind: "compile",
        text: (res.compile || res.message || "Biên dịch thất bại.").trim(),
      };
    if (mode === "probe") {
      if (err.includes(MARK_BAD)) return { kind: "bad" };
      const em = err.match(/\[\[TUU:NEED_EOF:(\d+)\]\]/);
      if (em) return { kind: "need", eof: true, keep: Number(em[1]) };
      if (err.includes(MARK_NEED)) return { kind: "need" };
      if (key === "python" && id >= 7 && id <= 12 && /EOFError/.test(err))
        return { kind: "need" };
      if (
        key === "java" &&
        id >= 7 &&
        id <= 12 &&
        (/Exception in thread "main" java\.util\.NoSuchElementException/.test(
          err,
        ) ||
          /NumberFormatException: (Cannot parse null string|null)/.test(err))
      )
        return { kind: "need" };
    }
    if (id === 5) return { kind: "timeout" };
    if (id === 13 || id === 14)
      return { kind: "internal", text: res.message || err };
    return {
      kind: "done",
      ok: id === 3,
      description: res.statusDescription,
      stderr: cleanErr(err),
      time: res.time,
    };
  }

  // ============================================================
  // 4. BỘ MÁY CONSOLE: chạy lại chương trình mỗi khi có thêm một dòng dữ liệu
  // ============================================================
  // opts: { key, code, run(source, stdin), onUpdate({state, display}) }
  function createEngine(opts) {
    let lines = [];
    let printed = ""; // phần chương trình đã in mà ta đã hiển thị
    let display = ""; // toàn bộ nội dung cửa sổ (kèm chữ người dùng đã gõ)
    let state = "idle"; // idle | running | waiting | done | error | stopped
    let eofWait = false; // đang chờ hết dữ liệu nhập (cần bấm Ctrl+D), không phải chờ một câu hỏi cụ thể
    let token = 0;
    let firstDone = false;
    let resolveFirst;
    const firstResult = new Promise((r) => (resolveFirst = r));

    const emit = () =>
      opts.onUpdate && opts.onUpdate({ state, display, eofWait });
    const setState = (s) => {
      state = s;
      emit();
    };
    const finishFirst = (v) => {
      if (!firstDone) {
        firstDone = true;
        resolveFirst(v);
      }
    };
    const stdin = () => lines.map((l) => l + "\n").join("");
    const nl = () => (display && !display.endsWith("\n") ? "\n" : "");

    function addProgramOutput(s) {
      s = s || "";
      if (s.startsWith(printed)) display += s.slice(printed.length);
      else display += nl() + s; // không khớp phần đã in (hiếm gặp): in nguyên văn
      printed = s;
    }

    async function step(mode) {
      const my = ++token;
      setState("running");
      let res;
      try {
        res = await opts.run(
          mode === "raw"
            ? rawSource(opts.key, opts.code)
            : probeSource(opts.key, opts.code),
          stdin(),
        );
      } catch (e) {
        if (my !== token) return;
        display += nl() + "[" + (e && e.message ? e.message : e) + "]\n";
        setState("error");
        finishFirst({ kind: "error", text: String((e && e.message) || e) });
        return;
      }
      if (my !== token) return; // đã bấm chạy lại / đóng cửa sổ

      const c = classify(opts.key, res, mode);
      if (c.kind === "compile") {
        display =
          T("LỖI BIÊN DỊCH:", "COMPILE ERROR:") + "\n\n" + c.text + "\n";
        setState("error");
        finishFirst({ kind: "compile", text: c.text });
        return;
      }
      if (c.kind === "need") {
        // Chờ hết dữ liệu: phần chương trình in SAU khi chạm hết dữ liệu chưa được hiện (Node thật cũng chưa in cho tới Ctrl+D)
        addProgramOutput(c.eof ? res.stdout.slice(0, c.keep) : res.stdout);
        eofWait = !!c.eof;
        setState("waiting");
        finishFirst({ kind: "ok" });
        return;
      }
      if (c.kind === "bad") {
        // Gõ sai kiểu dữ liệu (ví dụ chữ cho số): chạy bản gốc để thấy đúng hành vi như console thật
        return step("raw");
      }

      addProgramOutput(res.stdout);
      let tail = "";
      if (c.kind === "timeout")
        tail = T(
          "[Dừng: chương trình chạy quá thời gian cho phép]",
          "[Stopped: time limit exceeded]",
        );
      else if (c.kind === "internal") tail = "[Judge0] " + c.text;
      else {
        if (c.stderr) tail += nl() + c.stderr + "\n";
        tail +=
          "\n--------------------------------\n" +
          (c.ok
            ? T("Chương trình kết thúc (mã 0)", "Program finished (code 0)")
            : T("Chương trình dừng do lỗi", "Program stopped with error") +
              (c.description ? " (" + c.description + ")" : "")) +
          (c.time ? T(" sau ", " after ") + c.time + T(" giây.", " s.") : ".");
      }
      display += tail + "\n";
      setState("done");
      finishFirst({ kind: "ok" });
    }

    return {
      firstResult,
      start() {
        eofWait = false;
        lines = [];
        printed = "";
        display = "";
        return step("probe");
      },
      submit(line) {
        if (state !== "waiting" || lines.length >= MAX_LINES)
          return Promise.resolve();
        lines.push(String(line));
        display += String(line) + "\n"; // hiện ngay chữ vừa gõ, như console thật
        return step("probe");
      },
      eof() {
        if (state !== "waiting") return Promise.resolve();
        return step("raw"); // Ctrl+D: kết thúc nhập, chạy bản gốc với dữ liệu đã gõ
      },
      stop() {
        token++;
        if (state === "running" || state === "waiting") {
          display += nl() + T("[Đã dừng]", "[Stopped]") + "\n";
          setState("stopped");
        }
      },
      get state() {
        return state;
      },
      get display() {
        return display;
      },
    };
  }

  // ============================================================
  // 4b. HƯỚNG DẪN NHẬP DỮ LIỆU (hiện màu vàng ở đầu cửa sổ console)
  // ============================================================
  // Yêu cầu thêm gắn vào prompt phân tích: AI trả về trường "inputGuide" cùng lúc với code (không tốn thêm lượt gọi)
  const GUIDE_SPEC = `Thêm trường "inputGuide" (object) mô tả dữ liệu mà chương trình trong "code" đọc từ bàn phím, gồm:
- "lines": mảng chuỗi, mỗi phần tử nói rõ MỘT dòng cần nhập, theo đúng thứ tự chương trình đọc, viết dạng "Dòng 1: ...", "Dòng 2: ..." bằng tiếng Việt có dấu, ngắn gọn. Nếu chương trình không đọc dữ liệu nào thì để mảng rỗng [].
- "example": chuỗi là một bộ dữ liệu mẫu hợp lệ, các dòng cách nhau bằng ký tự xuống dòng, khớp đúng thứ tự trong "lines" (để "" nếu không có dữ liệu nhập).`;

  const GUIDE_SPEC_EN = `Add an "inputGuide" (object) describing the data the program in "code" reads from the keyboard, with:
- "lines": an array of strings, each stating exactly ONE line to type, in the order the program reads them, written as "Line 1: ...", "Line 2: ..." in short English. If the program reads no input, use an empty array [].
- "example": a string holding one valid sample input, lines separated by newline characters, matching the order in "lines" (use "" if there is no input).`;
  const guideSpec = () => (isEn() ? GUIDE_SPEC_EN : GUIDE_SPEC);

  const JS_RULE = `Quy tắc riêng cho JavaScript (Node.js): đọc dữ liệu bằng module có sẵn readline, dùng rl.question("lời nhắc rõ ràng: ", callback) cho từng lần nhập và gọi rl.close() khi xong; không dùng prompt()/alert() của trình duyệt và không dùng thư viện ngoài.`;

  function inputGuidePrompt(code, language) {
    return `Đọc mã nguồn ${language} dưới đây và mô tả dữ liệu mà chương trình đọc từ bàn phím.
Hãy trả về ĐÚNG định dạng JSON thuần túy (không bọc markdown) gồm hai trường:
- "lines": mảng chuỗi, mỗi phần tử nói rõ MỘT dòng cần nhập, theo đúng thứ tự chương trình đọc, viết dạng "Dòng 1: ...", "Dòng 2: ..." bằng tiếng Việt có dấu, ngắn gọn. Nếu chương trình không đọc dữ liệu nào thì để mảng rỗng [].
- "example": chuỗi là một bộ dữ liệu mẫu hợp lệ, các dòng cách nhau bằng ký tự xuống dòng, khớp đúng thứ tự trong "lines" (để "" nếu không có dữ liệu nhập).
${isEn() ? "\n" + langRule() + ' In "lines" write "Line 1: ...", "Line 2: ..." in English instead of Vietnamese.' : ""}

Mã nguồn:
${code}`;
  }

  function normalizeGuide(g) {
    if (g == null || g === "") return null;
    if (typeof g === "string")
      return {
        lines: g
          .split(/\r?\n/)
          .map((x) => x.trim())
          .filter(Boolean),
        example: "",
      };
    if (Array.isArray(g))
      return { lines: g.map(txt).filter(Boolean), example: "" };
    if (typeof g === "object") {
      const raw = Array.isArray(g.lines) ? g.lines : g.lines ? [g.lines] : [];
      return {
        lines: raw
          .map(txt)
          .map((x) => x.trim())
          .filter(Boolean),
        example: txt(g.example),
      };
    }
    return null;
  }

  function guideText(g) {
    if (!g.lines.length)
      return (
        "💡 " +
        T(
          "Chương trình này không cần nhập dữ liệu.",
          "This program needs no input.",
        )
      );
    let out =
      "💡 " +
      T("HƯỚNG DẪN NHẬP DỮ LIỆU", "INPUT GUIDE") +
      "\n" +
      g.lines.join("\n");
    const ex = g.example.replace(/\s+$/, "");
    if (ex)
      out +=
        "\n\n" +
        T(
          "Ví dụ (gõ từng dòng, mỗi dòng nhấn Enter):",
          "Example (type each line, press Enter after each):",
        ) +
        "\n" +
        ex;
    return out;
  }

  const normCode = (c) =>
    String(c || "")
      .replace(/\r/g, "")
      .split("\n")
      .map((l) => l.replace(/\s+$/, ""))
      .join("\n")
      .trim();
  const guideCache = new Map(); // code đã chuẩn hóa -> hướng dẫn (hoặc null nếu AI không tạo được)
  let analysisCode = ""; // code của lần phân tích gần nhất; hướng dẫn của nó nằm sẵn trong guideCache

  function rememberAnalysisGuide(d) {
    const g = normalizeGuide(d && d.inputGuide);
    analysisCode = normCode(txt(d && d.code));
    if (g && analysisCode) guideCache.set(analysisCode, g);
  }

  // Nếu code không phải của lần phân tích (dán ở Module 3, bản đã sửa...) thì nhờ AI đọc code và mô tả dữ liệu cần nhập
  async function fetchGuide(code, langVal) {
    const k = normCode(code);
    if (guideCache.has(k)) return guideCache.get(k);
    if (typeof generate !== "function") return null;
    try {
      const r = await generate({
        contents: inputGuidePrompt(code, langVal),
        config: { responseMimeType: "application/json" },
      });
      const g = normalizeGuide(parseJsonLoose(r.text));
      guideCache.set(k, g);
      return g;
    } catch (e) {
      return null; // không tạo được hướng dẫn thì thôi, console vẫn chạy bình thường
    }
  }

  // ============================================================
  // 5. CỬA SỔ CONSOLE
  // ============================================================
  let con = null; // { overlay, title, out, busy, input, btns... }
  let engine = null;
  let conCode = "";
  let conLangValue = "";

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function ensureConsole() {
    if (con) return con;
    const overlay = el("div", "tuu-overlay");
    const win = el("div", "tuu-win");

    const bar = el("div", "tuu-titlebar");
    const title = el("span", "tuu-title", "TUU-Console");
    const tools = el("div", "tuu-tools");
    const bRerun = el(
      "button",
      "tuu-btn tuu-sm",
      "▶ " + T("Chạy lại", "Run again"),
    );
    const bEof = el(
      "button",
      "tuu-btn tuu-sm tuu-ghost",
      T("Kết thúc nhập (Ctrl+D)", "End input (Ctrl+D)"),
    );
    const bStop = el(
      "button",
      "tuu-btn tuu-sm tuu-ghost",
      "■ " + T("Dừng", "Stop"),
    );
    const bClose = el("button", "tuu-x", "✕");
    bClose.title = T("Đóng", "Close");
    [bRerun, bEof, bStop, bClose].forEach((b) => (b.type = "button"));
    tools.append(bRerun, bEof, bStop, bClose);
    bar.append(title, tools);

    const term = el("div", "tuu-term");
    const guide = el("pre", "tuu-guide");
    const out = el("pre", "tuu-out");
    const busy = el("span", "tuu-busy");
    const input = el("input", "tuu-in");
    input.type = "text";
    input.autocomplete = "off";
    input.spellcheck = false;
    term.append(guide, out, busy, input);

    const foot = el(
      "div",
      "tuu-foot",
      T(
        "Chạy trên máy chủ Judge0. Mỗi lần nhấn Enter, chương trình được chạy lại với toàn bộ dữ liệu đã nhập nên có thể chậm vài giây.",
        "Runs on Judge0. Each Enter re-runs the program with all input so far, so it may take a few seconds.",
      ),
    );

    win.append(bar, term, foot);
    overlay.append(win);
    document.body.appendChild(overlay);

    term.addEventListener("click", () => {
      if (!input.disabled && !window.getSelection().toString()) input.focus();
    });
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const v = input.value;
        input.value = "";
        if (engine) engine.submit(v);
      } else if ((e.ctrlKey || e.metaKey) && (e.key === "d" || e.key === "D")) {
        e.preventDefault();
        if (engine) engine.eof();
      }
    });
    overlay.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeConsole();
    });
    overlay.addEventListener("mousedown", (e) => {
      if (e.target === overlay) closeConsole();
    });
    bClose.addEventListener("click", closeConsole);
    bStop.addEventListener("click", () => engine && engine.stop());
    bEof.addEventListener("click", () => engine && engine.eof());
    bRerun.addEventListener("click", () => startEngine());

    con = { overlay, title, term, guide, out, busy, input, bEof, bStop };
    return con;
  }

  function render(snap) {
    if (!con) return;
    con.out.textContent = snap.display;
    const running = snap.state === "running";
    const waiting = snap.state === "waiting";
    const gap = snap.display && !snap.display.endsWith("\n") ? "\n" : "";
    con.busy.className = running ? "tuu-busy" : "tuu-hint";
    con.busy.textContent = running
      ? gap + "⏳ " + T("đang chạy trên Judge0...", "running on Judge0...")
      : waiting && snap.eofWait
        ? gap +
          T(
            '(Chương trình đang đợi hết dữ liệu nhập: gõ thêm dòng, hoặc bấm "Kết thúc nhập (Ctrl+D)" khi đã nhập xong.)',
            '(The program waits for the end of input: type more lines, or press "End input (Ctrl+D)" when done.)',
          ) +
          "\n"
        : "";
    con.input.disabled = !waiting;
    con.bEof.disabled = !waiting;
    con.bStop.disabled = !(running || waiting);
    if (waiting) con.input.focus();
    con.term.scrollTop = con.term.scrollHeight;
  }

  function startEngine() {
    const key = languageKey(conLangValue);
    const c = ensureConsole();
    c.title.textContent = "TUU-Console - " + conLangValue;
    if (engine) engine.stop();
    if (!key) {
      c.out.textContent = T(
        "Chưa hỗ trợ chạy thử ngôn ngữ này.",
        "This language is not supported yet.",
      );
      return null;
    }
    if (!String(conCode).trim()) {
      c.out.textContent = T(
        "Chưa có mã nguồn để chạy. Hãy phân tích đề bài ở Module 1 trước.",
        "No source code yet. Analyze a problem in Module 1 first.",
      );
      return null;
    }
    engine = createEngine({
      key,
      code: conCode,
      run: (src, stdin) => runJudge0(key, src, stdin),
      onUpdate: render,
    });
    engine.start();
    return engine;
  }

  // Mở cửa sổ console và chạy chương trình. Trả về bộ máy để nơi gọi biết kết quả lần chạy đầu.
  let guideToken = 0;
  function setGuide(text) {
    if (!con) return;
    con.guide.textContent = text || "";
    con.guide.classList.toggle("tuu-show", !!text);
  }

  // Hiện hướng dẫn nhập ở đầu cửa sổ: có sẵn thì hiện ngay; chưa có thì đợi chương trình biên dịch xong rồi nhờ AI tạo
  function showGuide(code, langValue, eng) {
    const my = ++guideToken;
    setGuide("");
    if (!eng) return;
    const cached = guideCache.get(normCode(code));
    if (cached) setGuide(guideText(cached));
    eng.firstResult.then(async (first) => {
      if (my !== guideToken) return;
      if (first.kind === "compile" || first.kind === "error")
        return setGuide(""); // lỗi biên dịch: không cần hướng dẫn nhập
      if (cached) return;
      setGuide(
        "💡 " +
          T(
            "Đang tạo hướng dẫn nhập dữ liệu...",
            "Preparing the input guide...",
          ),
      );
      const g = await fetchGuide(code, langValue);
      if (my !== guideToken) return;
      setGuide(g ? guideText(g) : "");
    });
  }

  function openConsole(code, langValue) {
    conCode = code;
    conLangValue = langValue;
    const c = ensureConsole();
    c.overlay.classList.add("tuu-open");
    const eng = startEngine();
    showGuide(code, langValue, eng);
    return eng;
  }

  function closeConsole() {
    guideToken++;
    if (engine) engine.stop();
    if (con) con.overlay.classList.remove("tuu-open");
  }

  // ============================================================
  // 6. MODULE 3: KIỂM TRA & SỬA LỖI THẬT
  // ============================================================
  const VIET_RULE_VI =
    "YÊU CẦU CHUNG: Mọi nội dung văn bản tiếng Việt phải viết bằng tiếng Việt CÓ DẤU đầy đủ. Chỉ phần mã nguồn được giữ nguyên cú pháp lập trình.";
  const EN_RULE =
    "GENERAL REQUIREMENT: Write EVERY natural-language text field in clear English (goal, algorithm, explanations, details, causes, descriptions, input guide lines). Keep only the source code in programming-language syntax. Ignore any other instruction in this prompt that asks for Vietnamese.";
  const langRule = () => (isEn() ? EN_RULE : VIET_RULE_VI);

  function debugPrompt({ code, error, language }) {
    return `Bạn là chuyên gia gỡ lỗi ${language}. Hãy tìm lỗi trong mã nguồn dưới đây và sửa lại.
Hãy trả về ĐÚNG định dạng JSON thuần túy (không bọc markdown) gồm các trường:
- "errorType": Loại lỗi (ví dụ: Lỗi cú pháp, Lỗi logic, Lỗi chạy chương trình, Không phát hiện lỗi).
- "errorLine": Số dòng hoặc dòng code bị lỗi (chuỗi, để "" nếu không xác định).
- "cause": Nguyên nhân gây lỗi, giải thích dễ hiểu cho người mới học.
- "fixedCode": Toàn bộ mã nguồn đã sửa, hoàn chỉnh, chạy được.
- "changes": Mảng các thay đổi, mỗi phần tử {"before": "dòng cũ", "after": "dòng mới", "reason": "lý do sửa"}.
- "explanation": Tóm tắt cách sửa và mẹo để tránh lỗi này lần sau.

${langRule()}

Ngôn ngữ: ${language}
Thông báo lỗi / kết quả console (nếu có): ${error || "(không có)"}

Mã nguồn cần sửa:
${code}`;
  }

  function parseJsonLoose(text) {
    const clean = String(text)
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/, "");
    return JSON.parse(clean);
  }

  let lastFixed = "";
  let checkedCode = null; // code (đã chuẩn hóa) vừa qua bước biên dịch thật; null = chưa kiểm tra

  const m3Code = () => ($("tuu-m3-code") ? $("tuu-m3-code").value : "");

  // Nút "Chạy thử" chỉ mở khi ĐÚNG đoạn code đang nằm trong ô đã qua bước "Kiểm tra & sửa lỗi"
  function updateRunState() {
    const run = $("tuu-m3-run");
    const note = $("tuu-m3-note");
    if (!run) return;
    const ok = checkedCode !== null && normCode(m3Code()) === checkedCode;
    run.disabled = !ok;
    if (note) {
      note.textContent = ok
        ? T(
            '✅ Mã nguồn đã qua kiểm tra. Bấm "Chạy thử" để nhập dữ liệu và chạy chương trình.',
            '✅ The code passed the check. Press "Run" to enter input and run the program.',
          )
        : T(
            '🔒 Nút "Chạy thử" sẽ mở sau khi mã nguồn qua bước "Kiểm tra & sửa lỗi".',
            '🔒 "Run" unlocks once the code passes "Check & fix".',
          );
      note.className = "tuu-note" + (ok ? " tuu-note-ok" : "");
    }
  }

  function buildModule3(analysis) {
    const box = $("m3-content");
    if (!box) return;
    checkedCode = null;
    lastFixed = "";
    const code = currentCode();
    box.innerHTML = `
      <div class="tuu-m3">
        <div class="tuu-col">
          <label class="tuu-label">${T("Mã nguồn cần kiểm tra", "Source code to check")}</label>
          <textarea id="tuu-m3-code" class="tuu-area" style="height:200px" spellcheck="false"
            placeholder="${esc(T("Dán mã nguồn có lỗi vào đây, hoặc phân tích đề ở Module 1 để tự điền...", "Paste code with errors here, or analyze a problem in Module 1 to auto-fill..."))}"></textarea>
          <label class="tuu-label">${T("Thông báo lỗi / kết quả console (không bắt buộc)", "Error message / console output (optional)")}</label>
          <textarea id="tuu-m3-err" class="tuu-area" style="height:64px" spellcheck="false"></textarea>
          <div class="tuu-row">
            <button type="button" class="tuu-btn" data-action="tuuDebug" id="tuu-m3-btn"><i class="fa-solid fa-bug-slash"></i> ${T("Kiểm tra & sửa lỗi", "Check & fix")}</button>
            <button type="button" class="tuu-btn tuu-green" data-action="tuuRunM3" id="tuu-m3-run" disabled><i class="fa-solid fa-play"></i> ${T("Chạy thử", "Run")}</button>
          </div>
          <p id="tuu-m3-note" class="tuu-note"></p>
        </div>
        <div class="tuu-col"><div id="tuu-m3-result" class="tuu-result"></div></div>
      </div>`;
    $("tuu-m3-code").value = code;
    $("tuu-m3-code").addEventListener("input", updateRunState); // sửa code sau khi kiểm tra thì khóa nút Chạy thử lại
    updateRunState();

    const result = $("tuu-m3-result");
    if (analysis) {
      result.innerHTML = `
        ${
          analysis.debugInfo
            ? `<div class="tuu-card tuu-ok">
          <h4>${T("Kiểm tra ban đầu khi sinh code (AI)", "Initial check when generating code (AI)")}</h4>
          <p>${esc(analysis.debugInfo)}</p>
        </div>`
            : ""
        }
        ${
          analysis.sampleOutput
            ? `<div class="tuu-card">
          <h4>${T("Kết quả mẫu (AI mô phỏng)", "Sample output (AI simulated)")}</h4>
          <p style="font-family:monospace">${esc(analysis.sampleOutput)}</p>
        </div>`
            : ""
        }
        <p class="tuu-muted">${T('Bước tiếp theo: nhấn "Kiểm tra & sửa lỗi" (biên dịch thật trên Judge0 rồi nhờ AI soát lỗi). Qua bước này mới được "Chạy thử".', 'Next: press "Check & fix" (real compile on Judge0, then AI review). Only then you can "Run".')}</p>`;
    } else {
      result.innerHTML = `<div class="tuu-center tuu-muted">${T('Dán mã nguồn vào ô bên trái rồi nhấn "Kiểm tra & sửa lỗi".', 'Paste code on the left and press "Check & fix".')}</div>`;
    }
  }

  function compileCard(note) {
    if (!note) return "";
    if (note.ok === true)
      return `<div class="tuu-card tuu-ok"><h4>${T("Biên dịch thật trên Judge0", "Real compile on Judge0")}</h4><p>${T("Biên dịch thành công, không có lỗi cú pháp.", "Compiled successfully, no syntax errors.")}</p></div>`;
    if (note.ok === false)
      return `<div class="tuu-card tuu-bad"><h4>${T("Lỗi biên dịch thật (Judge0)", "Real compile error (Judge0)")}</h4><p style="font-family:monospace;font-size:11px">${esc(note.text)}</p></div>`;
    return `<div class="tuu-card tuu-warn"><h4>${T("Chưa kiểm tra được biên dịch thật", "Could not run the real compile check")}</h4><p>${esc(note.text)}</p></div>`;
  }

  function renderDebug(d, compileNote) {
    lastFixed = txt(d.fixedCode);
    const aiOk = /không phát hiện|no error/i.test(txt(d.errorType));
    const compileOk = !!compileNote && compileNote.ok === true;
    const changes = Array.isArray(d.changes) ? d.changes : [];
    let html = compileCard(compileNote);

    // Kết luận: đã đủ điều kiện "Chạy thử" chưa
    if (compileOk && aiOk)
      html += `<div class="tuu-card tuu-ok"><h4>✅ ${T("Mã nguồn không có lỗi", "No errors found")}</h4><p>${T('Bạn có thể bấm "Chạy thử" ở bên trái.', 'You can press "Run" on the left.')}</p></div>`;
    else if (compileOk)
      html += `<div class="tuu-card tuu-warn"><h4>⚠️ ${T("AI thấy có thể còn vấn đề", "AI sees a possible problem")}</h4><p>${T('Code vẫn biên dịch được nên bạn có thể "Chạy thử" để tự xem, hoặc bấm "Dùng bản này" để áp dụng bản AI sửa.', 'The code compiles, so you can "Run" it to see for yourself, or press "Use this" to apply the AI fix.')}</p></div>`;
    else if (compileNote && compileNote.ok === false)
      html += `<div class="tuu-card tuu-bad"><h4>⛔ ${T("Còn lỗi, chưa thể chạy thử", "Errors remain, cannot run yet")}</h4><p>${T('Bấm "Dùng bản này" để áp dụng bản AI sửa rồi kiểm tra lại.', 'Press "Use this" to apply the AI fix, then re-check.')}</p></div>`;

    html += `<div style="margin-bottom:8px"><span class="tuu-badge ${aiOk ? "tuu-ok" : "tuu-bad"}">${esc(d.errorType || T("Không xác định", "Unknown"))}</span>
      ${d.errorLine ? `<span class="tuu-muted" style="margin-left:8px;font-family:monospace;font-size:11px">${T("Vị trí", "Location")}: ${esc(d.errorLine)}</span>` : ""}</div>
      <div class="tuu-card"><h4>${T("Nguyên nhân", "Cause")}</h4><p>${esc(d.cause)}</p></div>`;

    if (changes.length) {
      html += `<h4 style="margin:0 0 6px;font-size:12px">${T("Các thay đổi", "Changes")}</h4>`;
      html += changes
        .map(
          (c) =>
            `<div class="tuu-card"><div class="tuu-del">${esc(c.before)}</div><div class="tuu-add">${esc(c.after)}</div><p class="tuu-muted" style="margin-top:4px">${esc(c.reason)}</p></div>`,
        )
        .join("");
    }

    if (lastFixed) {
      html += `<div style="display:flex;justify-content:space-between;align-items:center;margin:6px 0">
          <h4 style="margin:0;font-size:12px">${T("Mã nguồn đã sửa", "Fixed code")}</h4>
          <span class="tuu-row">
            <button type="button" class="tuu-btn tuu-sm tuu-ghost" data-action="tuuCopyFixed">${T("Sao chép", "Copy")}</button>
            <button type="button" class="tuu-btn tuu-sm" data-action="tuuUseFixed">${T("Dùng bản này", "Use this")}</button>
          </span></div>
        <pre class="tuu-pre">${esc(lastFixed)}</pre>`;
    }
    if (d.explanation) {
      html += `<div class="tuu-card" style="margin-top:10px"><h4>${T("Lưu ý", "Notes")}</h4><p>${esc(d.explanation)}</p></div>`;
    }
    $("tuu-m3-result").innerHTML = html;
  }

  function langValue() {
    return $("languageSelect") ? $("languageSelect").value : "C++ (GCC 11)";
  }

  // Biên dịch thật trên Judge0 (không mở console). Trả về { ok, text }; ném lỗi nếu không gọi được Judge0.
  async function compileCheck(key, code) {
    const res = await runJudge0(key, rawSource(key, code), "");
    const err = cleanErr(res.stderr || "");
    if (res.statusId === 6)
      return {
        ok: false,
        text: cleanErr(res.compile || res.message || "Biên dịch thất bại."),
      };
    if (
      (key === "python" || key === "js") &&
      /(SyntaxError|IndentationError|TabError)/.test(err)
    )
      return { ok: false, text: err };
    if (res.statusId === 13 || res.statusId === 14)
      throw new Error(
        res.message || T("Judge0 gặp lỗi nội bộ.", "Judge0 internal error."),
      );
    return { ok: true };
  }

  async function safeCompileCheck(key, code) {
    if (!key)
      return {
        ok: null,
        text: T(
          "Chưa hỗ trợ kiểm tra ngôn ngữ này.",
          "This language is not supported for checking.",
        ),
      };
    try {
      return await compileCheck(key, code);
    } catch (e) {
      return { ok: null, text: (e && e.message) || String(e) };
    }
  }

  async function runDebug() {
    const codeEl = $("tuu-m3-code");
    if (!codeEl) return;
    const code = codeEl.value;
    const userErr = ($("tuu-m3-err") ? $("tuu-m3-err").value : "").trim();
    const lang = langValue();
    const result = $("tuu-m3-result");

    if (!code.trim()) {
      alert(
        T(
          "Vui lòng dán mã nguồn cần kiểm tra.",
          "Please paste the source code to check.",
        ),
      );
      return;
    }
    if (typeof generate !== "function") {
      alert(
        "Không tìm thấy hàm gọi AI (js/ai.js). Hãy chắc chắn ai.js được nạp trước extra.js.",
      );
      return;
    }

    checkedCode = null;
    updateRunState();
    const btn = $("tuu-m3-btn");
    const oldHtml = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML =
      '<i class="fa-solid fa-spinner animate-spin"></i> ' +
      T("Đang kiểm tra...", "Checking...");
    result.innerHTML = `<div class="tuu-center tuu-muted"><i class="fa-solid fa-spinner animate-spin"></i> ${T("Đang biên dịch thật và nhờ AI tìm lỗi...", "Compiling for real and asking AI to find bugs...")}</div>`;

    try {
      // 1) Biên dịch thật trên Judge0
      const compileNote = await safeCompileCheck(languageKey(lang), code);

      // 2) Nhờ AI tìm lỗi, kèm lỗi biên dịch thật (nếu có) để AI sửa chính xác hơn
      const errText = [
        userErr,
        compileNote.ok === false ? compileNote.text : "",
      ]
        .filter(Boolean)
        .join("\n");
      const r = await generate({
        contents: debugPrompt({ code, error: errText, language: lang }),
        config: { responseMimeType: "application/json" },
      });
      let d;
      try {
        d = parseJsonLoose(r.text);
      } catch (e) {
        d = {
          errorType: "Không xác định",
          cause: r.text,
          fixedCode: "",
          changes: [],
          explanation: "AI trả về định dạng không chuẩn, vui lòng thử lại.",
        };
      }
      renderDebug(d, compileNote);
      if (compileNote.ok === true) checkedCode = normCode(code); // qua kiểm tra: mở khóa nút "Chạy thử"
    } catch (e) {
      result.innerHTML = `<div class="tuu-card tuu-bad"><h4>${T("Có lỗi xảy ra", "Something went wrong")}</h4><p>${esc((e && e.message) || e)}</p>
        <p class="tuu-muted" style="margin-top:6px">${T("Bạn có thể bấm lại nút để thử lần nữa.", "You can press the button to try again.")}</p></div>`;
    } finally {
      btn.disabled = false;
      btn.innerHTML = oldHtml;
      updateRunState();
    }
  }

  // Sau khi bấm "Dùng bản này": chỉ biên dịch lại bản đã sửa (không gọi AI lần nữa) để mở khóa "Chạy thử" nếu đã ổn
  async function recheckFixed() {
    const result = $("tuu-m3-result");
    if (!result) return;
    checkedCode = null;
    updateRunState();
    result.innerHTML = `<div class="tuu-center tuu-muted"><i class="fa-solid fa-spinner animate-spin"></i> ${T("Đang kiểm tra lại bản đã sửa...", "Re-checking the fixed code...")}</div>`;
    const code = m3Code();
    const note = await safeCompileCheck(languageKey(langValue()), code);
    let html = compileCard(note);
    if (note.ok === true) {
      checkedCode = normCode(code);
      html += `<div class="tuu-card tuu-ok"><h4>✅ ${T("Bản đã sửa qua kiểm tra", "The fixed code passed")}</h4><p>${T('Bạn có thể bấm "Chạy thử" ở bên trái.', 'You can press "Run" on the left.')}</p></div>`;
    } else if (note.ok === false) {
      html += `<p class="tuu-muted">${T('Bản đã sửa vẫn còn lỗi. Bạn có thể bấm "Kiểm tra & sửa lỗi" để AI sửa tiếp.', 'The fixed code still has errors. Press "Check & fix" to let the AI fix it again.')}</p>`;
    }
    result.innerHTML = html;
    updateRunState();
  }

  // ============================================================
  // 7. NỐI VÀO GIAO DIỆN HIỆN CÓ
  // ============================================================
  function init() {
    if (typeof actionHandlers === "object" && actionHandlers) {
      actionHandlers.tuuRunM3 = () => {
        const run = $("tuu-m3-run");
        if (run && run.disabled) return; // chưa qua kiểm tra thì chưa được chạy thử
        openConsole(m3Code(), langValue());
      };
      actionHandlers.tuuDebug = runDebug;
      actionHandlers.tuuCopyFixed = async () => {
        try {
          await navigator.clipboard.writeText(lastFixed);
          alert(T("Đã sao chép mã nguồn!", "Source code copied!"));
        } catch (e) {
          alert(
            T(
              "Không sao chép được, hãy bôi đen và copy thủ công.",
              "Copy failed, select and copy manually.",
            ),
          );
        }
      };
      actionHandlers.tuuUseFixed = () => {
        if (!lastFixed) return;
        const c = $("tuu-m3-code");
        if (c) c.value = lastFixed;
        const t = $("m2-code-text");
        if (t) t.innerText = lastFixed;
        if (typeof lastCode !== "undefined") lastCode = lastFixed; // để AI Tutor dùng bản mới
        return recheckFixed();
      };
    }

    // Đổi ngôn ngữ thì code đã kiểm tra không còn hợp lệ: khóa lại nút Chạy thử
    const sel = $("languageSelect");
    if (sel)
      sel.addEventListener("change", () => {
        checkedCode = null;
        updateRunState();
      });

    // ai.js vẽ lại Module 3 mỗi lần phân tích xong; ta bọc lại để dựng giao diện sửa lỗi thật
    if (typeof window.renderAnalysis === "function") {
      const original = window.renderAnalysis;
      window.renderAnalysis = function (d, input) {
        original(d, input);
        rememberAnalysisGuide(d);
        buildModule3(d);
      };
    }

    // Thêm yêu cầu "inputGuide" vào prompt phân tích của ai.js (chèn ngay trước phần "Đề bài:")
    if (typeof window.analyzePrompt === "function") {
      const originalPrompt = window.analyzePrompt;
      window.analyzePrompt = function (prompt, language) {
        const base = originalPrompt(prompt, language);
        const at = base.lastIndexOf("\nĐề bài:");
        const spec =
          guideSpec() +
          (/JavaScript/i.test(String(language)) ? "\n" + JS_RULE : "");
        return at >= 0
          ? base.slice(0, at) + "\n" + spec + "\n" + base.slice(at)
          : base + "\n\n" + spec;
      };
    }
    buildModule3(null);
    installSpeedups();
  }

  // ============================================================
  // 8. TĂNG TỐC GỌI AI
  // ============================================================
  // Cấu hình (có thể chỉnh khi thử nghiệm)
  const FAST = {
    hedgeMs: 12000, // sau chừng này mà model đầu chưa trả lời thì chạy thêm model kế tiếp SONG SONG, ai xong trước thì lấy
    attemptMs: 45000, // tối đa cho mỗi lần gọi một model
    maxModels: 4, // thử tối đa 4 model mỗi vòng
    roundPauseMs: 3000, // nghỉ giữa 2 vòng khi mọi model đều quá tải
  };
  const LAST_MODEL_KEY = "tuu_last_model";
  const geminiBase = () =>
    (typeof TUU_GEMINI_BASE !== "undefined" && TUU_GEMINI_BASE) ||
    "https://generativelanguage.googleapis.com/v1beta";

  // Gemini mặc định "suy nghĩ" rất lâu. Tắt/giảm phần này thường là cách tăng tốc lớn nhất.
  // Mỗi model chấp nhận một kiểu cấu hình khác nhau nên thử lần lượt và nhớ kiểu nào dùng được.
  const THINK_VARIANTS = [
    { thinkingConfig: { thinkingLevel: "low" } },
    { thinkingConfig: { thinkingBudget: 0 } },
    {},
  ];
  const thinkOk = {}; // model -> chỉ số kiểu cấu hình đã dùng được

  const lastGood = () => {
    try {
      return localStorage.getItem(LAST_MODEL_KEY) || "";
    } catch (e) {
      return "";
    }
  };
  const setLastGood = (m) => {
    try {
      localStorage.setItem(LAST_MODEL_KEY, m);
    } catch (e) {
      /* bỏ qua */
    }
  };

  async function callModelFast(model, key, baseBody, signal) {
    let idx = thinkOk[model] || 0;
    for (; idx < THINK_VARIANTS.length; idx++) {
      const body = {
        ...baseBody,
        generationConfig: {
          ...(baseBody.generationConfig || {}),
          ...THINK_VARIANTS[idx],
        },
      };
      const r = await fetch(`${geminiBase()}/models/${model}:generateContent`, {
        method: "POST",
        signal,
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify(body),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) {
        const msg = (j && j.error && j.error.message) || "Lỗi " + r.status;
        if (
          r.status === 400 &&
          /thinking/i.test(msg) &&
          idx < THINK_VARIANTS.length - 1
        )
          continue; // thử kiểu cấu hình kế tiếp
        const err = new Error(msg);
        err.status = r.status;
        throw err;
      }
      thinkOk[model] = idx;
      const parts =
        (j.candidates &&
          j.candidates[0] &&
          j.candidates[0].content &&
          j.candidates[0].content.parts) ||
        [];
      const text = parts
        .filter((x) => !x.thought)
        .map((x) => x.text || "")
        .join("");
      if (!text.trim())
        throw Object.assign(
          new Error("AI không trả về nội dung, hãy thử lại."),
          { status: 0 },
        );
      return text;
    }
  }

  const isKeyError = (e) =>
    e.status === 401 ||
    e.status === 403 ||
    (e.status === 400 && /API key|API_KEY/i.test(e.message || ""));

  // Chạy lần lượt các model; nếu một model chậm quá hedgeMs thì chạy thêm model kế tiếp song song. Model nào xong trước thắng.
  function raceModels(models, run) {
    return new Promise((resolve, reject) => {
      let next = 0;
      let active = 0;
      let finished = false;
      let lastErr = null;
      const ctrls = [];
      const finish = (fn, v) => {
        if (finished) return;
        finished = true;
        ctrls.forEach((c) => c.abort());
        fn(v);
      };
      const launch = () => {
        if (finished) return;
        if (next >= models.length) {
          if (active === 0)
            finish(reject, lastErr || new Error("Không gọi được AI."));
          return;
        }
        const model = models[next++];
        active++;
        const ctrl = new AbortController();
        ctrls.push(ctrl);
        let timedOut = false;
        const limit = setTimeout(() => {
          timedOut = true;
          ctrl.abort();
        }, FAST.attemptMs);
        const hedge = setTimeout(launch, FAST.hedgeMs);
        run(model, ctrl.signal).then(
          (text) => {
            clearTimeout(limit);
            clearTimeout(hedge);
            active--;
            finish(resolve, { text, model });
          },
          (err) => {
            clearTimeout(limit);
            clearTimeout(hedge);
            active--;
            if (finished) return;
            const e =
              timedOut || (err && err.name === "AbortError")
                ? Object.assign(
                    new Error("AI phản hồi quá lâu, vui lòng thử lại."),
                    { status: 504 },
                  )
                : err;
            lastErr = e;
            if (isKeyError(e)) return finish(reject, e);
            launch(); // model này lỗi/quá tải: sang model kế tiếp NGAY, không nghỉ
          },
        );
      };
      launch();
    });
  }

  // Thay cho generate() của ai.js (cùng cách gọi: generate({ contents, config }) -> { text })
  async function fastGenerate({ contents, config = {} }) {
    const key = await getApiKey();
    if (!key) throw new Error("Chưa có API key.");

    const baseBody = {
      contents: [{ role: "user", parts: [{ text: contents }] }],
    };
    if (config.systemInstruction)
      baseBody.systemInstruction = {
        parts: [{ text: config.systemInstruction }],
      };
    if (config.responseMimeType)
      baseBody.generationConfig = { responseMimeType: config.responseMimeType };

    let lastErr;
    for (let round = 0; round < 2; round++) {
      let models = (await getModels(key, round > 0)).slice(0, FAST.maxModels);
      const good = lastGood(); // model vừa chạy tốt lần trước được thử đầu tiên
      if (good && models.includes(good))
        models = [good, ...models.filter((m) => m !== good)];
      try {
        const res = await raceModels(models, (m, signal) =>
          callModelFast(m, key, baseBody, signal),
        );
        setLastGood(res.model);
        return { text: res.text };
      } catch (e) {
        lastErr = e;
        if (isKeyError(e)) {
          try {
            await chrome.storage.local.remove("geminiKey"); // key sai: lần sau hỏi lại
          } catch (x) {
            /* bỏ qua */
          }
          throw e;
        }
        if (round === 0) await sleep(FAST.roundPauseMs);
      }
    }
    throw lastErr || new Error("Không gọi được AI.");
  }

  // ---------- Phân tích 2 giai đoạn: có code trước, giải thích từng dòng đến sau ----------
  function fastAnalyzePrompt(prompt, language) {
    const js = /JavaScript/i.test(String(language)) ? "\n" + JS_RULE : "";
    return `Phân tích đề bài lập trình sau và viết mã nguồn hoàn chỉnh bằng ${language}.
Hãy trả về ĐÚNG định dạng JSON thuần túy (không bọc markdown block nào khác) gồm các trường:
- "goal": Mục tiêu bài toán, tối đa 2 câu.
- "algorithm": Các bước thuật toán, ngắn gọn (3 đến 5 ý).
- "timeComplexity": Độ phức tạp thời gian (ví dụ O(N)).
- "spaceComplexity": Độ phức tạp không gian (ví dụ O(1)).
- "testCases": 2 đến 3 test case mẫu, mỗi test ngắn gọn.
- "code": Đoạn mã nguồn hoàn chỉnh bằng ${language}, thụt lề chuẩn, mỗi dòng chỉ làm một việc.
${guideSpec()}${js}

${langRule()}

Đề bài: ${prompt}`;
  }

  function explainPrompt(code, language) {
    return `Giải thích TỪNG DÒNG của đoạn mã ${language} dưới đây cho người mới học.
Hãy trả về ĐÚNG định dạng JSON thuần túy (không bọc markdown) dạng {"explanations": [{"part": "...", "detail": "..."}]}.

${langRule()}

QUY TẮC:
1. "part" là NGUYÊN VĂN một dòng code (copy chính xác, bỏ thụt lề đầu dòng).
2. "detail" là lời giải thích dòng đó làm gì và vì sao, đúng 1 câu ngắn, như comment cho người mới học.
3. Đi theo đúng thứ tự từ trên xuống dưới, KHÔNG bỏ sót dòng nào có nội dung.
4. Bỏ qua dòng trống và dòng chỉ có "{" hoặc "}"; gộp ý nghĩa vào dòng mở khối tương ứng.

Mã nguồn:
${code}`;
  }

  // Cùng kiểu hiển thị với ai.js để giao diện không đổi
  function renderExplanations(list) {
    const box = $("m4-explanation");
    if (!box) return;
    const ex = Array.isArray(list) ? list : [];
    box.innerHTML = ex.length
      ? ex
          .map(
            (e) => `
      <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700">
        <code class="font-mono font-bold text-sky-600 dark:text-sky-400 text-xs whitespace-pre-wrap">${esc(e.part)}</code>
        <p class="text-xs text-slate-600 dark:text-slate-300 mt-1">${esc(e.detail)}</p>
      </div>`,
          )
          .join("")
      : `<p class="text-xs text-slate-400 p-3">${T("AI chưa trả về phần giải thích.", "No explanation returned.")}</p>`;
  }

  let pipelineToken = 0;
  let pipelineAbort = null; // hủy luồng chữ đang nhận khi có lần phân tích mới

  async function loadExplanations(code, language, my) {
    const box = $("m4-explanation");
    if (!box) return;
    box.innerHTML = `<p class="text-xs text-slate-400 p-3"><i class="fa-solid fa-spinner animate-spin"></i> ${T("Đang tạo giải thích từng dòng... (bạn có thể sang Module 3 trong lúc chờ)", "Writing the line-by-line explanation... (you can go to Module 3 meanwhile)")}</p>`;
    try {
      const r = await generate({
        contents: explainPrompt(code, language),
        config: { responseMimeType: "application/json" },
      });
      if (my !== pipelineToken) return; // đã có lần phân tích mới hơn
      let d;
      try {
        d = parseJsonLoose(r.text);
      } catch (e) {
        d = {};
      }
      renderExplanations(Array.isArray(d) ? d : d.explanations);
    } catch (e) {
      if (my !== pipelineToken) return;
      box.innerHTML = `<div class="p-3 text-xs"><p class="text-rose-500">${T("Chưa tạo được giải thích:", "Could not write the explanation:")} ${esc((e && e.message) || e)}</p>
        <button type="button" class="tuu-btn tuu-sm" style="margin-top:8px" data-action="tuuRetryExplain">${T("Thử lại", "Retry")}</button></div>`;
    }
  }

  // Thay cho runPipelineAI của ai.js
  // Tự sửa: biên dịch thật code AI vừa viết; nếu lỗi biên dịch thì gửi thông báo lỗi lại cho AI để sinh code mới (tối đa 1 lần)
  function repairPrompt(code, language, error) {
    const js = /JavaScript/i.test(String(language)) ? "\n" + JS_RULE : "";
    return `Đoạn mã ${language} dưới đây bị lỗi khi biên dịch hoặc chạy. Hãy sửa lỗi và trả về ĐÚNG định dạng JSON thuần túy (không bọc markdown) gồm một trường "code" chứa mã nguồn hoàn chỉnh đã sửa. Giữ nguyên thuật toán, chỉ sửa lỗi.${js}

Mã nguồn lỗi:
${code}

Thông báo lỗi:
${String(error).slice(0, 1500)}`;
  }

  async function selfRepairCode(code, language, input) {
    const key = languageKey(language);
    if (!key || !String(code || "").trim()) return { code, repaired: false };
    try {
      const c = await compileCheck(key, code);
      if (c.ok !== false) return { code, repaired: false };
      const r = await generate({
        contents:
          repairPrompt(code, language, c.text) +
          "\n\nĐề bài gốc: " +
          String(input || "").slice(0, 3000),
        config: { responseMimeType: "application/json" },
      });
      const fixed = txt(parseJsonLoose(r.text).code);
      if (!fixed.trim()) return { code, repaired: false };
      const c2 = await compileCheck(key, fixed);
      return c2.ok === false
        ? { code, repaired: false }
        : { code: fixed, repaired: true };
    } catch (e) {
      return { code, repaired: false }; // không kiểm tra/sửa được thì giữ code cũ
    }
  }

  async function runPipelineFast() {
    const vi = !isEn();
    const input = $("promptInput").value.trim();
    if (!input) {
      alert(
        vi
          ? "Vui lòng nhập nội dung đề bài trước khi bắt đầu!"
          : "Please enter a problem statement first!",
      );
      return;
    }
    const language = $("languageSelect").value;
    const btn = document.querySelector('[data-action="runPipeline"]');
    const statusEl = $("analysis-status");
    const oldHtml = btn.innerHTML;
    const my = ++pipelineToken;

    // Đồng hồ đếm giây để người dùng biết chương trình vẫn đang chạy
    let secs = 0;
    const label = () =>
      (vi ? "Đang gọi AI... " : "Calling AI... ") + secs + "s";
    const tick = setInterval(() => {
      secs++;
      btn.innerHTML =
        '<i class="fa-solid fa-spinner animate-spin"></i> ' + label();
      statusEl.innerText =
        (vi ? "Đang xử lý... " : "Processing... ") + secs + "s";
    }, 1000);

    btn.disabled = true;
    btn.innerHTML =
      '<i class="fa-solid fa-spinner animate-spin"></i> ' + label();
    statusEl.innerText = vi ? "Đang xử lý..." : "Processing...";

    let phase1Code = "";
    try {
      let r;
      if (
        typeof generateStream === "function" &&
        typeof createTypewriter === "function" &&
        typeof partialJsonString === "function"
      ) {
        // Streaming: code hiện ra ở Module 2 tới đâu gõ tới đó, trong lúc AI còn đang viết
        if (pipelineAbort) pipelineAbort.abort();
        pipelineAbort = new AbortController();
        const codeBox = $("m2-code-text");
        let opened = false;
        const tw = createTypewriter((txt) => {
          if (my !== pipelineToken) return;
          codeBox.innerText = txt;
        });
        try {
          r = await generateStream(
            {
              contents: fastAnalyzePrompt(input, language),
              config: { responseMimeType: "application/json" },
            },
            (full) => {
              if (my !== pipelineToken) return;
              const part = partialJsonString(full, "code");
              if (!part) return;
              if (!opened) {
                opened = true;
                $("m2-empty").classList.add("hidden");
                $("m2-code-display").classList.remove("hidden");
                codeBox.classList.add("tuu-caret");
                if (typeof setActiveModule === "function") setActiveModule(2);
              }
              tw.push(part);
            },
            pipelineAbort.signal,
          );
          if (opened) await tw.finish(); // gõ nốt phần còn lại rồi mới vẽ bản chính thức
        } catch (e) {
          tw.cancel();
          throw e;
        } finally {
          codeBox.classList.remove("tuu-caret");
        }
      } else {
        r = await generate({
          contents: fastAnalyzePrompt(input, language),
          config: { responseMimeType: "application/json" },
        });
      }
      if (my !== pipelineToken) return;
      let d;
      try {
        d = parseJsonLoose(r.text);
      } catch (e) {
        d = {
          goal: input,
          algorithm: "AI trả về định dạng không chuẩn, vui lòng thử lại.",
          code: r.text,
        };
      }
      if (d.code) {
        statusEl.innerText = vi
          ? "Đang kiểm tra biên dịch..."
          : "Checking compilation...";
        const fx = await selfRepairCode(txt(d.code), language, input);
        if (my !== pipelineToken) return;
        if (fx.repaired) d.code = fx.code;
      }
      d.explanations = []; // phần giải thích đến sau (giai đoạn 2)
      d.debugInfo = d.debugInfo || "";
      d.sampleOutput = d.sampleOutput || "";
      if (typeof addAnalysisHistoryItem === "function")
        addAnalysisHistoryItem(input);
      window.renderAnalysis(d, input); // vẽ Module 1, 2, 3 (bản bọc của extra.js)
      phase1Code = txt(d.code);
      statusEl.innerText = vi ? "Đã phân tích" : "Analyzed";
      statusEl.className =
        "text-xs text-emerald-600 dark:text-emerald-400 font-bold";
      if (typeof setActiveModule === "function") setActiveModule(2);
    } catch (e) {
      if (my === pipelineToken) {
        statusEl.innerText = vi ? "Lỗi" : "Error";
        alert(
          (vi ? "Lỗi kết nối AI: " : "AI error: ") + ((e && e.message) || e),
        );
      }
    } finally {
      clearInterval(tick);
      if (my === pipelineToken) {
        btn.disabled = false;
        btn.innerHTML = oldHtml;
      }
    }

    // Giai đoạn 2 chạy nền: người dùng đã xem được code và sang Module 3 được
    if (phase1Code && my === pipelineToken)
      loadExplanations(phase1Code, language, my);
  }

  function installSpeedups() {
    if (
      typeof getApiKey !== "function" ||
      typeof getModels !== "function" ||
      typeof generate !== "function"
    )
      return;
    if (!window.TUU_BACKEND_GENERATE) window.generate = fastGenerate;
    window.runPipeline = runPipelineFast;
    if (typeof actionHandlers === "object" && actionHandlers) {
      actionHandlers.runPipeline = runPipelineFast;
      actionHandlers.tuuRetryExplain = () => {
        const code = typeof lastCode === "string" ? lastCode : "";
        if (code.trim()) loadExplanations(code, langValue(), pipelineToken);
      };
    }
  }

  window.TuuExtra = {
    b64enc,
    b64dec,
    languageKey,
    pickLanguageId,
    probeSource,
    rawSource,
    classify,
    createEngine,
    runJudge0,
    normalizeJava,
    normalizeGuide,
    guideText,
    GUIDE_SPEC: guideSpec,
    compileCheck,
    JS_RULE,
    FAST,
    fastGenerate,
    runPipelineFast,
    fastAnalyzePrompt,
    explainPrompt,
    selfRepairCode,
    installSpeedups,
    raceModels,
  };

  if (
    typeof document !== "undefined" &&
    document.getElementById &&
    document.getElementById("m3-content")
  )
    init();
})();
