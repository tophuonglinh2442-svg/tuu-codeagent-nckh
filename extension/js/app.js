// TUU-CodeAgent - Chrome Extension (Manifest V3)
// Logic giữ nguyên như bản HTML gốc; chỉ thay inline handler bằng addEventListener.

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// MULTI-LANGUAGE DICTIONARY (VI / EN)
const i18n = {
  vi: {
    current_module: "Module hiện tại",
    nav_req_analysis: "Phân tích yêu cầu",
    nav_options: "Tùy chọn",
    nav_history: "Lịch sử phân tích",
    nav_settings: "Cài đặt",
    nav_about: "Về chúng tôi",
    sidebar_banner: "Cùng AI kiến tạo tương lai ✨",
    status_ready: "Sẵn sàng",
    btn_home: "Trang chủ",
    btn_support: "Hỗ trợ",
    notif_title: "Thông báo hệ thống",
    notif_clear: "Xóa tất cả",
    notif_welcome: "Chào mừng đến với TUU-CodeAgent",
    notif_welcome_desc:
      "Nhập bài toán tại Module 1 để bắt đầu quy trình tự động.",
    btn_login: "Đăng nhập",
    btn_register: "Đăng ký",
    m1_name: "Module 1: Phân tích yêu cầu",
    m2_name: "Module 2: Sinh code",
    m3_name: "Module 3: Sửa lỗi",
    m4_name: "Module 4: Giải thích code",
    prog_lang: "Ngôn ngữ:",
    input_label: "Nhập đề bài hoặc yêu cầu bài toán",
    btn_sample: "Thử đề mẫu",
    btn_clear: "Xóa",
    btn_start_analysis: "BẤT ĐẦU PHÂN TÍCH",
    report_title: "Báo cáo phân tích bài toán",
    status_waiting: "Chờ nhập đề bài",
    no_data_title: "Chưa có dữ liệu phân tích",
    no_data_desc: 'Hãy nhập đề bài vào ô bên trái và nhấn "BẤT ĐẦU PHÂN TÍCH".',
    m2_generated_title: "Mã nguồn sinh tự động",
    btn_copy: "Sao chép",
    btn_to_debug: "Sửa lỗi",
    m2_empty_title: "Chưa có mã nguồn",
    m2_empty_desc:
      "Vui lòng nhập đề bài ở Module 1 và thực hiện phân tích để sinh mã nguồn.",
    m3_title: "Kiểm tra & Trình sửa lỗi code",
    btn_to_explain: "Chuyển sang giải thích code",
    m3_empty_title: "Chưa có dữ liệu kiểm tra lỗi",
    m3_empty_desc:
      "Dữ liệu sửa lỗi sẽ xuất hiện sau khi mã nguồn được sinh thành công.",
    m4_title: "Giải thích chi tiết từng dòng mã nguồn",
    m4_empty_title: "Chưa có nội dung giải thích",
    m4_empty_desc:
      "Sau khi chạy phân tích, hệ thống sẽ giải thích từng dòng code chi tiết tại đây.",
    tutor_title: "Hỏi đáp AI Tutor",
    tutor_placeholder: "Đặt thắc mắc bất kỳ cho AI Tutor...",
    m1_sub: "Phân tích yêu cầu",
    m2_sub: "Sinh code tự động",
    m3_sub: "Sửa lỗi mã nguồn",
    m4_sub: "Giải thích chi tiết",
    opt_level: "Mức độ giải thích mã nguồn",
    opt_detailed: "Chi tiết từng dòng (Cho người mới học)",
    opt_summary: "Tóm tắt thuật toán (Nâng cao)",
    opt_memory: "Tự động đề xuất tối ưu bộ nhớ",
    btn_save: "Lưu thay đổi",
    hist_empty: "Chưa có lịch sử phân tích",
    hist_empty_desc:
      "Nhập đề bài và thực hiện phân tích để lưu lịch sử tại đây.",
    hist_tip: "Nhấp vào bài trong lịch sử để xem lại",
    btn_close: "Đóng",
    set_theme: "Giao diện Editor",
    doc_title: "TUU-CodeAgent - Trợ Lý Lập Trình Thông Minh",
    theme_btn_title: "Chuyển chế độ Sáng / Tối",
    set_theme_light: "Chế độ Sáng",
    set_theme_dark: "Chế độ Tối",
    char_unit: "kí tự",
    key_label: "API Key Gemini cá nhân (thử nghiệm)",
    key_note:
      "Để trống thì dùng key của máy chủ. Key được lưu trong localStorage của trình duyệt này.",
    key_toggle: "Hiện/Ẩn",
    key_save: "Lưu key",
    key_clear: "Xóa key",
    about_d1:
      "Tiếp nhận mô tả tự nhiên, bóc tách cấu trúc dữ liệu, thuật toán & Testcase.",
    about_d2:
      "Tự động phát sinh mã nguồn đa ngôn ngữ (C++, Python, Java, JS) chuẩn hóa.",
    about_d3:
      "Rà soát cú pháp, mô phỏng Output Console và đưa ra các khuyến nghị vá lỗi.",
    about_d4: "Phân tích từng dòng lệnh và tương tác hỏi đáp trực tiếp.",
    ph_prompt:
      "Nhập yêu cầu bài toán tại đây... (Ví dụ: Viết chương trình C++ nhập vào dãy số nguyên, tính tổng và tìm phần tử lớn nhất)...",
    ph_chat: "Nhập câu hỏi...",
    ph_support:
      "Ví dụ: Khi nhấn sinh code C++ bài toán sắp xếp mảng, chương trình báo lỗi cú pháp ở dòng 12...",
    ph_login_email: "nhap.email@cua.ban",
    ph_name: "Nguyễn Văn A",
    ph_pass: "Tối thiểu 6 ký tự",
    ph_pass2: "Nhập lại mật khẩu",
    about_subtitle: "Hệ Thống Hỗ Trợ Lập Trình Thông Minh Dựa Trên AI",
    about_sec1_title: "Giới thiệu & Sứ mệnh",
    about_sec1_desc:
      "TUU-CodeAgent là nền tảng trợ lý lập trình thế hệ mới, được thiết kế nhằm tối ưu hóa quy trình tự học, giảng dạy và phát triển phần mềm. Hệ thống đồng hành cùng học viên và lập trình viên từ bước hình thành tư duy đến sản phẩm hoàn chỉnh.",
    about_sec2_title: "Quy trình 4 Module khép kín",
    about_m1: "Module 1 - Phân tích:",
    about_m2: "Module 2 - Sinh code:",
    about_m3: "Module 3 - Sửa lỗi:",
    about_m4: "Module 4 - Giải thích & AI Tutor:",
    about_sec3_title: "Công nghệ cốt lõi",
    about_sec3_desc:
      "Ứng dụng mô hình ngôn ngữ lớn (LLM), giao diện Single-Page kiến trúc micro-interactive linh hoạt, hỗ trợ chế độ tối/sáng và đa ngôn ngữ tức thì.",
    sup_title: "Phản ánh sự cố & Hỗ trợ kỹ thuật",
    sup_desc:
      "Nếu bạn gặp vấn đề về code bị lỗi, tính năng hoạt động không đúng hoặc cần hỗ trợ từ đội ngũ kỹ thuật, vui lòng gửi phản hồi bên dưới:",
    sup_type_label: "Loại sự cố / Loại lỗi",
    sup_opt1: "Lỗi mã nguồn (Code sinh ra bị sai / lỗi biên dịch)",
    sup_opt2: "Lỗi phân tích bài toán (Module 1)",
    sup_opt3: "Lỗi giao diện / Không bấm được nút",
    sup_opt4: "Vấn đề kỹ thuật khác",
    sup_email_label: "Email liên hệ phản hồi",
    sup_msg_label: "Mô tả chi tiết sự cố / Đoạn code bị lỗi",
    btn_cancel: "Hủy",
    btn_send_report: "Gửi phản ánh",
    auth_reg_title: "Đăng ký tài khoản",
    auth_user_label: "Email / Tên tài khoản",
    auth_pass_label: "Mật khẩu",
    auth_remember: "Ghi nhớ đăng nhập",
    auth_forgot: "Quên mật khẩu?",
    auth_name_label: "Họ và tên",
    auth_reg_email_label: "Email học tập",
    auth_new_pass_label: "Mật khẩu mới",
    auth_confirm_pass_label: "Xác nhận mật khẩu",
    auth_create_account: "Tạo tài khoản mới",
  },
  en: {
    current_module: "Current Module",
    nav_req_analysis: "Requirements Analysis",
    nav_options: "Options",
    nav_history: "Analysis History",
    nav_settings: "Settings",
    nav_about: "About Us",
    sidebar_banner: "Crafting the Future with AI ✨",
    status_ready: "Ready",
    btn_home: "Home",
    btn_support: "Support",
    notif_title: "System Notifications",
    notif_clear: "Clear All",
    notif_welcome: "Welcome to TUU-CodeAgent",
    notif_welcome_desc: "Enter your problem statement in Module 1 to begin.",
    btn_login: "Login",
    btn_register: "Register",
    m1_name: "Module 1: Requirements Analysis",
    m2_name: "Module 2: Code Generation",
    m3_name: "Module 3: Code Repair",
    m4_name: "Module 4: Code Explanation",
    prog_lang: "Language:",
    input_label: "Enter problem statement or requirements",
    btn_sample: "Try Sample",
    btn_clear: "Clear",
    btn_start_analysis: "START ANALYSIS",
    report_title: "Problem Analysis Report",
    status_waiting: "Waiting for input",
    no_data_title: "No Analysis Data Yet",
    no_data_desc:
      'Enter a problem statement on the left and click "START ANALYSIS".',
    m2_generated_title: "Auto-Generated Source Code",
    btn_copy: "Copy",
    btn_to_debug: "Debug Code",
    m2_empty_title: "No Source Code Yet",
    m2_empty_desc:
      "Please enter a problem in Module 1 and run analysis to generate code.",
    m3_title: "Code Inspector & Error Fixer",
    btn_to_explain: "Proceed to Explanation",
    m3_empty_title: "No Error Inspection Data",
    m3_empty_desc:
      "Debugging details will appear after source code is generated.",
    m4_title: "Line-by-Line Code Explanation",
    m4_empty_title: "No Explanation Available",
    m4_empty_desc:
      "After running analysis, detailed code explanations will be shown here.",
    tutor_title: "AI Tutor Q&A",
    tutor_placeholder: "Ask AI Tutor any question...",
    m1_sub: "Requirements Analysis",
    m2_sub: "Auto Code Gen",
    m3_sub: "Source Code Repair",
    m4_sub: "Line-by-Line Explain",
    opt_level: "Explanation Detail Level",
    opt_detailed: "Line-by-Line (For Beginners)",
    opt_summary: "Algorithm Summary (Advanced)",
    opt_memory: "Auto memory optimization suggestions",
    btn_save: "Save Changes",
    hist_empty: "No Analysis History",
    hist_empty_desc: "Analyze problems to save history entries here.",
    hist_tip: "Click an entry in history to reload",
    btn_close: "Close",
    set_theme: "Editor Theme",
    doc_title: "TUU-CodeAgent - Smart Programming Assistant",
    theme_btn_title: "Switch Light / Dark mode",
    set_theme_light: "Light Mode",
    set_theme_dark: "Dark Mode",
    char_unit: "characters",
    key_label: "Personal Gemini API Key (experimental)",
    key_note:
      "Leave empty to use the server key. The key is stored in this browser's localStorage.",
    key_toggle: "Show/Hide",
    key_save: "Save key",
    key_clear: "Delete key",
    about_d1:
      "Takes natural-language descriptions and extracts data structures, algorithms and test cases.",
    about_d2:
      "Automatically generates standardized source code in several languages (C++, Python, Java, JS).",
    about_d3:
      "Reviews syntax, simulates the output console and suggests fixes.",
    about_d4: "Explains code line by line and answers questions interactively.",
    ph_prompt:
      "Enter your problem here... (Example: Write a C++ program that reads an array of integers, then computes the sum and finds the largest element)...",
    ph_chat: "Type your question...",
    ph_support:
      "Example: When I generate C++ code for an array sorting problem, the program reports a syntax error on line 12...",
    ph_login_email: "your.email@example.com",
    ph_name: "John Smith",
    ph_pass: "At least 6 characters",
    ph_pass2: "Re-enter password",
    about_subtitle: "AI-Powered Smart Programming Assistant",
    about_sec1_title: "Overview & Mission",
    about_sec1_desc:
      "TUU-CodeAgent is a next-generation programming assistant platform designed to streamline self-learning, teaching, and software engineering. It guides learners and developers seamlessly from problem formulation to clean code.",
    about_sec2_title: "4-Module Closed Loop Process",
    about_m1: "Module 1 - Analysis:",
    about_m2: "Module 2 - Code Gen:",
    about_m3: "Module 3 - Bug Repair:",
    about_m4: "Module 4 - Explanation & AI Tutor:",
    about_sec3_title: "Core Technology",
    about_sec3_desc:
      "Powered by Large Language Models (LLM), flexible Single-Page interactive architecture, with instant light/dark mode and bilingual support.",
    sup_title: "Incident Report & Technical Support",
    sup_desc:
      "If you encounter bug issues, unexpected behavior, or need assistance, please submit feedback below:",
    sup_type_label: "Issue Category",
    sup_opt1: "Source Code Error (Compilation/Logic Bug)",
    sup_opt2: "Analysis Failure (Module 1)",
    sup_opt3: "UI / Button Unresponsive Bug",
    sup_opt4: "Other Technical Question",
    sup_email_label: "Contact Email",
    sup_msg_label: "Detailed Bug Description / Code Snippet",
    btn_cancel: "Cancel",
    btn_send_report: "Send Report",
    auth_reg_title: "Create Account",
    auth_user_label: "Email / Username",
    auth_pass_label: "Password",
    auth_remember: "Remember login",
    auth_forgot: "Forgot password?",
    auth_name_label: "Full Name",
    auth_reg_email_label: "Academic Email",
    auth_new_pass_label: "New Password",
    auth_confirm_pass_label: "Confirm Password",
    auth_create_account: "Create New Account",
  },
};

let currentLang = "vi";

// Module Titles Mapping for Requirements 3
const moduleHeaderTitles = {
  1: {
    vi: "MODULE 1: TỰ ĐỘNG TIẾP NHẬN & PHÂN TÍCH YÊU CẦU",
    en: "MODULE 1: AUTOMATED REQUIREMENTS ANALYSIS",
  },
  2: {
    vi: "MODULE 2: SINH CODE TỰ ĐỘNG",
    en: "MODULE 2: AUTOMATED CODE GENERATION",
  },
  3: {
    vi: "MODULE 3: SỬA LỖI MÃ NGUỒN",
    en: "MODULE 3: CODE DEBUGGING & REPAIR",
  },
  4: {
    vi: "MODULE 4: GIẢI THÍCH CODE CHI TIẾT",
    en: "MODULE 4: DETAILED CODE EXPLANATION",
  },
};

const moduleSidebarNames = {
  1: { vi: "1. Phân tích yêu cầu", en: "1. Requirements Analysis" },
  2: { vi: "2. Sinh code tự động", en: "2. Code Generation" },
  3: { vi: "3. Kiểm tra & Sửa lỗi", en: "3. Debug & Repair" },
  4: { vi: "4. Giải thích code", en: "4. Code Explanation" },
};

let currentModule = 1;
let analysisHistory = [];

// ---------- Bảng chữ hai ngôn ngữ cho nội dung tạo động (ai.js / extra.js đăng ký qua tuuReg) ----------
const TUU_PAIRS = new Map(); // chữ tiếng Việt -> chữ tiếng Anh
// Trả về chữ đúng ngôn ngữ hiện tại và ghi nhớ cặp (vi, en) để tự dịch lại khi người dùng đổi ngôn ngữ
function tuuReg(vi, en) {
  if (vi && en && vi !== en && String(vi).trim().length >= 3)
    TUU_PAIRS.set(String(vi).trim(), String(en).trim());
  return currentLang === "vi" ? vi : en;
}
window.tuuReg = tuuReg;
[
  ["Mục tiêu bài toán", "Problem Goal"],
  ["Thuật toán & Độ phức tạp", "Algorithm & Complexity"],
  ["Cấu trúc dữ liệu & Thuật toán", "Data Structure & Algorithm"],
  ["Cấu trúc dữ liệu", "Data Structure"],
  ["Độ phức tạp thời gian", "Time Complexity"],
  ["Độ phức tạp bộ nhớ", "Space Complexity"],
  ["Kiểm thử mẫu (Test Cases)", "Sample Test Cases"],
  ["Kiểm tra biên dịch", "Compile check"],
  ["AI mô phỏng", "AI simulated"],
  ["Đã phân tích", "Analyzed"],
  ["Đang xử lý...", "Processing..."],
  ["Đang suy nghĩ...", "Thinking..."],
  ["Bạn", "You"],
  ["Lỗi", "Error"],
  ["Không có thông báo mới", "No new notifications"],
  ["AI chưa trả về phần giải thích.", "No explanation returned."],
].forEach(([vi, en]) => TUU_PAIRS.set(vi, en));

// Dịch lại các chữ tạo động đang hiện trên màn hình (chỉ khớp NGUYÊN câu, không đụng vào nội dung do AI viết)
function relabelDom(root) {
  const map = new Map();
  TUU_PAIRS.forEach((en, vi) => {
    if (currentLang === "en") map.set(vi, en);
    else map.set(en, vi);
  });
  const skip = "script,style,textarea,pre,code,.tuu-term,.tuu-pre";
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(n) {
      const p = n.parentElement;
      return p && n.nodeValue.trim() && !p.closest(skip)
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT;
    },
  });
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) {
    const v = n.nodeValue;
    const t = v.trim();
    let from = t;
    let to = map.get(t);
    if (to === undefined) {
      // bỏ ký hiệu đầu/cuối (số thứ tự "1. ", emoji, dấu ":") rồi thử lại
      const core = t.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "");
      if (core && map.has(core)) {
        from = core;
        to = map.get(core);
      }
    }
    if (to !== undefined) n.nodeValue = v.replace(from, () => to);
  }
  root.querySelectorAll("[placeholder],[title]").forEach((el) => {
    ["placeholder", "title"].forEach((a) => {
      const val = el.getAttribute(a);
      if (val && map.has(val.trim())) el.setAttribute(a, map.get(val.trim()));
    });
  });
}

// Đặt chữ cho phần tử có data-i18n mà KHÔNG làm mất biểu tượng <i> bên trong
function setI18nText(el, text) {
  if (!el.children.length) {
    el.innerText = text;
    return;
  }
  const nodes = [...el.childNodes].filter(
    (n) => n.nodeType === 3 && n.nodeValue.trim(),
  );
  if (nodes.length) {
    nodes[0].nodeValue = nodes[0].nodeValue.replace(
      /\S[\s\S]*\S|\S/,
      () => text,
    );
    nodes.slice(1).forEach((n) => n.remove());
  } else {
    el.appendChild(document.createTextNode(" " + text));
  }
}

const LANG_KEY = "tuu_lang";
const THEME_KEY = "tuu_theme";
const safeGet = (k) => {
  try {
    return localStorage.getItem(k);
  } catch (e) {
    return null;
  }
};
const safeSet = (k, v) => {
  try {
    localStorage.setItem(k, v);
  } catch (e) {
    /* bỏ qua */
  }
};

// LANGUAGE TOGGLE FUNCTION
function toggleAppLanguage() {
  currentLang = currentLang === "vi" ? "en" : "vi";
  safeSet(LANG_KEY, currentLang);
  applyTranslations();
}

function applyTranslations() {
  const dict = i18n[currentLang];
  document.documentElement.lang = currentLang;
  document.getElementById("ui-lang-label").innerText =
    currentLang === "vi" ? "VI" : "EN";
  if (dict.doc_title) document.title = dict.doc_title;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) setI18nText(el, dict[key]);
  });
  document.querySelectorAll("[data-i18n-ph]").forEach((el) => {
    const v = dict[el.getAttribute("data-i18n-ph")];
    if (v) el.setAttribute("placeholder", v);
  });
  document.querySelectorAll("[data-i18n-title]").forEach((el) => {
    const v = dict[el.getAttribute("data-i18n-title")];
    if (v) el.setAttribute("title", v);
  });

  // Re-update current header and sidebar titles
  document.getElementById("header-title").innerText =
    moduleHeaderTitles[currentModule][currentLang];
  document.getElementById("sidebar-active-module-name").innerText =
    moduleSidebarNames[currentModule][currentLang];
  updateCharCount();
  relabelDom(document.body); // nội dung tạo động (kết quả phân tích, Module 3, chat...)
  document.dispatchEvent(new CustomEvent("tuu-lang", { detail: currentLang }));
}

// DARK MODE / LIGHT MODE
function applyTheme(mode, persist) {
  const isDark = mode === "dark";
  document.documentElement.classList.toggle("dark", isDark);
  document.documentElement.style.colorScheme = isDark ? "dark" : "light"; // ô nhập, thanh cuộn của trình duyệt cũng đổi theo
  const icon = document.getElementById("theme-icon");
  if (icon)
    icon.className = isDark
      ? "fa-solid fa-sun text-amber-400 text-sm"
      : "fa-solid fa-moon text-sm";
  const themeSelect = document.getElementById("themeSelect");
  if (themeSelect) themeSelect.value = isDark ? "dark" : "light";
  if (persist) safeSet(THEME_KEY, isDark ? "dark" : "light");
}

function toggleTheme() {
  applyTheme(
    document.documentElement.classList.contains("dark") ? "light" : "dark",
    true,
  );
}

function changeThemeFromSelect(val) {
  applyTheme(val === "dark" ? "dark" : "light", true);
}

// Lần đầu mở: theo cài đặt Sáng/Tối của hệ điều hành; sau đó nhớ lựa chọn của người dùng
function initTheme() {
  const saved = safeGet(THEME_KEY);
  const mq = window.matchMedia
    ? window.matchMedia("(prefers-color-scheme: dark)")
    : null;
  applyTheme(
    saved === "dark" || saved === "light"
      ? saved
      : mq && mq.matches
        ? "dark"
        : "light",
    false,
  );
  if (mq && mq.addEventListener)
    mq.addEventListener("change", (e) => {
      if (!safeGet(THEME_KEY)) applyTheme(e.matches ? "dark" : "light", false);
    });
}

// SYNCHRONIZED MODULE SWITCHING
function setActiveModule(modId) {
  currentModule = modId;

  // Update Top Header Title & Sidebar Indicator
  document.getElementById("header-title").innerText =
    moduleHeaderTitles[modId][currentLang];
  document.getElementById("sidebar-active-module-name").innerText =
    moduleSidebarNames[modId][currentLang];

  // Hide all view containers
  for (let i = 1; i <= 4; i++) {
    const view = document.getElementById(`module-view-${i}`);
    view.classList.add("hidden");
    view.classList.remove("flex");

    // Reset Top Tab styles
    const tab = document.getElementById(`tab-module-${i}`);
    tab.className =
      "px-4 py-2 rounded-xl font-semibold text-xs transition-all duration-200 flex items-center gap-2 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800 flex-shrink-0";

    // Reset Bottom Card styles
    const card = document.getElementById(`card-m${i}`);
    card.className =
      "p-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all text-left";
  }

  // Show current view
  const activeView = document.getElementById(`module-view-${modId}`);
  activeView.classList.remove("hidden");
  activeView.classList.add("flex");

  // Highlight Active Top Tab
  const activeTab = document.getElementById(`tab-module-${modId}`);
  activeTab.className =
    "px-4 py-2 rounded-xl font-semibold text-xs transition-all duration-200 flex items-center gap-2 bg-sky-500 text-white shadow-md shadow-sky-500/20 flex-shrink-0";

  // Highlight Active Bottom Card
  const activeCard = document.getElementById(`card-m${modId}`);
  activeCard.className =
    "p-3 rounded-xl border border-sky-300 dark:border-sky-800 bg-sky-50/60 dark:bg-slate-800 transition-all text-left";
}

function updateCharCount() {
  const text = document.getElementById("promptInput").value;
  document.getElementById("char-counter").innerText =
    `${text.length} / 2000 ${i18n[currentLang].char_unit}`;
}

function fillSamplePrompt() {
  document.getElementById("promptInput").value =
    currentLang === "vi"
      ? "Viết chương trình C++ nhập vào mảng n số nguyên, tính tổng mảng và tìm giá trị lớn nhất."
      : "Write a C++ program that inputs an array of n integers, calculates the sum, and finds the maximum value.";
  updateCharCount();
}

function clearPrompt() {
  document.getElementById("promptInput").value = "";
  updateCharCount();
}

function updateLangTag() {
  const lang = document.getElementById("languageSelect").value;
  document.getElementById("m2-lang-tag").innerText = lang;
}

// PIPELINE EXECUTION ON BUTTON CLICK
function runPipeline() {
  const input = document.getElementById("promptInput").value.trim();
  if (!input) {
    alert(
      currentLang === "vi"
        ? "Vui lòng nhập nội dung đề bài trước khi bắt đầu!"
        : "Please enter a problem statement first!",
    );
    return;
  }

  // Save to Analysis History when completed
  addAnalysisHistoryItem(input);

  const statusEl = document.getElementById("analysis-status");
  statusEl.innerText = currentLang === "vi" ? "Đã phân tích" : "Analyzed";
  statusEl.className =
    "text-xs text-emerald-600 dark:text-emerald-400 font-bold";

  // Fill Module 1 Content
  document.getElementById("m1-content").innerHTML = `
                <div class="space-y-4 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    <div class="p-3.5 bg-sky-50/60 dark:bg-slate-800/60 rounded-xl border border-sky-100 dark:border-slate-700">
                        <h4 class="font-bold text-sky-800 dark:text-sky-400 mb-1"><i class="fa-solid fa-bullseye mr-1.5"></i>1. ${currentLang === "vi" ? "Mục tiêu bài toán" : "Problem Goal"}</h4>
                        <p class="text-slate-600 dark:text-slate-300">${escapeHtml(input)}</p>
                    </div>

                    <div class="p-3.5 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200/60 dark:border-slate-700">
                        <h4 class="font-bold text-slate-800 dark:text-slate-200 mb-1"><i class="fa-solid fa-gears mr-1.5"></i>2. ${currentLang === "vi" ? "Cấu trúc dữ liệu & Thuật toán" : "Data Structure & Algorithm"}</h4>
                        <ul class="list-disc list-inside space-y-1 text-slate-600 dark:text-slate-400">
                            <li>${currentLang === "vi" ? "Cấu trúc dữ liệu" : "Data Structure"}: <code class="bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 px-1 py-0.5 rounded font-mono">1D Array</code></li>
                            <li>${currentLang === "vi" ? "Độ phức tạp thời gian" : "Time Complexity"}: <span class="font-mono text-amber-600 dark:text-amber-400 font-bold">O(N)</span></li>
                            <li>${currentLang === "vi" ? "Độ phức tạp bộ nhớ" : "Space Complexity"}: <span class="font-mono text-emerald-600 dark:text-emerald-400 font-bold">O(1)</span></li>
                        </ul>
                    </div>

                    <div class="p-3.5 bg-emerald-50/50 dark:bg-emerald-950/30 rounded-xl border border-emerald-100 dark:border-emerald-800">
                        <h4 class="font-bold text-emerald-800 dark:text-emerald-400 mb-1"><i class="fa-solid fa-check-double mr-1.5"></i>3. ${currentLang === "vi" ? "Kiểm thử mẫu (Test Cases)" : "Sample Test Cases"}</h4>
                        <p class="font-mono text-[11px] text-slate-600 dark:text-slate-300">Input: N=5, [3, 8, 1, 9, 2] ➔ Output: Sum=23, Max=9</p>
                    </div>
                </div>
            `;

  // Fill Module 2 Code
  document.getElementById("m2-empty").classList.add("hidden");
  document.getElementById("m2-actions").style.display = "flex";
  const codeDisplay = document.getElementById("m2-code-display");
  codeDisplay.classList.remove("hidden");

  const sampleCode = `#include <iostream>
using namespace std;

int main() {
    int n;
    cout << "Nhap so luong phan tu n: ";
    cin >> n;
    
    int a[n];
    long long sum = 0;
    
    cout << "Nhap cac phan tu: ";
    for (int i = 0; i < n; i++) {
        cin >> a[i];
        sum += a[i];
    }
    
    int maxVal = a[0];
    for (int i = 1; i < n; i++) {
        if (a[i] > maxVal) {
            maxVal = a[i];
        }
    }
    
    cout << "Tong mang: " << sum << endl;
    cout << "Gia tri lon nhat: " << maxVal << endl;
    
    return 0;
}`;
  document.getElementById("m2-code-text").innerText = sampleCode;

  // Fill Module 3 Debug
  document.getElementById("m3-actions").style.display = "flex";
  document.getElementById("m3-content").innerHTML = `
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 h-full">
                    <div class="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-200 dark:border-emerald-800 flex flex-col justify-between">
                        <div>
                            <div class="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs mb-2">
                                <i class="fa-solid fa-circle-check text-sm"></i>
                                ${currentLang === "vi" ? "Cú pháp chuẩn xác (Passed)" : "Syntax Verified (Passed)"}
                            </div>
                            <p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                                ${currentLang === "vi" ? "Không có lỗi cú pháp hoặc tràn bộ nhớ trong quá trình kiểm tra tự động." : "No syntax errors or memory overflow detected during automated verification."}
                            </p>
                        </div>
                        <span class="text-[11px] text-emerald-600 dark:text-emerald-400 font-mono font-bold mt-4">0 Errors / 0 Warnings</span>
                    </div>

                    <div class="p-4 bg-slate-900 rounded-xl text-slate-200 font-mono text-xs flex flex-col justify-between border border-slate-800">
                        <div>
                            <div class="text-slate-400 text-[10px] mb-2 border-b border-slate-700 pb-1">OUTPUT CONSOLE</div>
                            <p class="text-emerald-400">> Compilation completed successfully.</p>
                            <p class="text-slate-300">Nhap so luong phan tu n: 5</p>
                            <p class="text-slate-300">Nhap cac phan tu: 3 8 1 9 2</p>
                            <p class="text-sky-400">Tong mang: 23</p>
                            <p class="text-sky-400">Gia tri lon nhat: 9</p>
                        </div>
                    </div>
                </div>
            `;

  // Fill Module 4 Explanation
  document.getElementById("m4-explanation").innerHTML = `
                <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700">
                    <span class="font-mono font-bold text-sky-600 dark:text-sky-400">Line 1-2:</span>
                    <p class="text-xs text-slate-600 dark:text-slate-300 mt-1">${currentLang === "vi" ? "Khai báo thư viện nhập xuất tiêu chuẩn" : "Includes standard input-output library"} <code class="bg-slate-200 dark:bg-slate-700 px-1 rounded font-mono">iostream</code>.</p>
                </div>
                <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700">
                    <span class="font-mono font-bold text-sky-600 dark:text-sky-400">Line 11-14:</span>
                    <p class="text-xs text-slate-600 dark:text-slate-300 mt-1">${currentLang === "vi" ? "Duyệt mảng để đọc dữ liệu và cộng dồn vào biến" : "Iterates array to read data and accumulate into"} <code class="bg-slate-200 dark:bg-slate-700 px-1 rounded font-mono">sum</code>.</p>
                </div>
                <div class="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/60 dark:border-slate-700">
                    <span class="font-mono font-bold text-sky-600 dark:text-sky-400">Line 16-20:</span>
                    <p class="text-xs text-slate-600 dark:text-slate-300 mt-1">${currentLang === "vi" ? "So sánh từng phần tử để cập nhật giá trị lớn nhất" : "Compares elements to update the maximum value"} <code class="bg-slate-200 dark:bg-slate-700 px-1 rounded font-mono">maxVal</code>.</p>
                </div>
            `;

  // Switch view to Module 2 to view code
  setActiveModule(2);
}

// Modal Controls
function openModal(id) {
  document.getElementById(id).classList.remove("hidden");
}

function closeModal(id) {
  document.getElementById(id).classList.add("hidden");
}

function toggleNotifications() {
  document.getElementById("notifDropdown").classList.toggle("hidden");
}

function clearNotifs() {
  document.getElementById("notif-list").innerHTML =
    `<p class="text-slate-400 text-center py-4 text-xs">${currentLang === "vi" ? "Không có thông báo mới" : "No new notifications"}</p>`;
  document.getElementById("notif-badge").classList.add("hidden");
}

function copyCode() {
  const code = document.getElementById("m2-code-text").innerText;
  if (code) {
    navigator.clipboard.writeText(code);
    alert(
      currentLang === "vi" ? "Đã sao chép mã nguồn!" : "Source code copied!",
    );
  }
}

// ADD ITEM TO HISTORY
function addAnalysisHistoryItem(promptText) {
  analysisHistory.push({
    text: promptText,
    lang: document.getElementById("languageSelect").value,
    time: new Date().toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  });
  renderHistoryList();
}

function renderHistoryList() {
  const historyContainer = document.getElementById("historyList");
  const emptyState = document.getElementById("history-empty");

  if (analysisHistory.length === 0) {
    if (emptyState) emptyState.classList.remove("hidden");
    return;
  }

  let html = "";
  analysisHistory.forEach((item, index) => {
    const title =
      item.text.length > 50 ? item.text.substring(0, 50) + "..." : item.text;
    html += `
                    <div data-action="loadHistoryItem" data-arg="${index}" class="p-3 bg-slate-50 dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-slate-700 rounded-xl border border-slate-200/60 dark:border-slate-700 cursor-pointer transition-colors flex items-center justify-between">
                        <div>
                            <p class="font-semibold text-slate-800 dark:text-slate-200">${escapeHtml(title)}</p>
                            <p class="text-[10px] text-slate-400 mt-0.5">${item.time} • ${item.lang} • Completed</p>
                        </div>
                        <i class="fa-solid fa-chevron-right text-slate-300 dark:text-slate-600 text-xs"></i>
                    </div>
                `;
  });

  historyContainer.innerHTML = html;
}

function loadHistoryItem(index) {
  const item = analysisHistory[index];
  if (!item) return;

  closeModal("historyModal");
  setActiveModule(1);
  document.getElementById("promptInput").value = item.text;
  updateCharCount();
  runPipeline();
}

function sendChatMessage() {
  const input = document.getElementById("chatInput");
  const text = input.value.trim();
  if (!text) return;

  const chatHistory = document.getElementById("chatHistory");

  const emptyState = chatHistory.querySelector(".text-center");
  if (emptyState) {
    emptyState.remove();
  }

  let botReply =
    currentLang === "vi"
      ? "Thuật toán O(N) là cách xử lý tối ưu nhất cho dạng bài này!"
      : "The O(N) algorithm is optimal for this problem!";

  const lowerText = text.toLowerCase();

  if (
    lowerText.includes("biến") ||
    lowerText.includes("sum") ||
    lowerText.includes("var")
  ) {
    botReply =
      currentLang === "vi"
        ? "Các biến chính:<br>• <code class='bg-slate-100 dark:bg-slate-800 text-sky-600 px-1 rounded font-mono'>n</code>: số phần tử.<br>• <code class='bg-slate-100 dark:bg-slate-800 text-sky-600 px-1 rounded font-mono'>sum</code>: tổng mảng.<br>• <code class='bg-slate-100 dark:bg-slate-800 text-sky-600 px-1 rounded font-mono'>maxVal</code>: giá trị lớn nhất."
        : "Main variables:<br>• <code class='bg-slate-100 dark:bg-slate-800 text-sky-600 px-1 rounded font-mono'>n</code>: element count.<br>• <code class='bg-slate-100 dark:bg-slate-800 text-sky-600 px-1 rounded font-mono'>sum</code>: total sum.<br>• <code class='bg-slate-100 dark:bg-slate-800 text-sky-600 px-1 rounded font-mono'>maxVal</code>: maximum value.";
  } else if (
    lowerText.includes("chào") ||
    lowerText.includes("hi") ||
    lowerText.includes("hello")
  ) {
    botReply =
      currentLang === "vi"
        ? "Xin chào! Mình là AI Tutor. Bạn có thắc mắc gì về thuật toán không?"
        : "Hello! I am AI Tutor. Do you have any questions about the code?";
  }

  chatHistory.innerHTML += `
                <div class="bg-sky-50 dark:bg-slate-800 p-2.5 rounded-xl text-right mb-2 text-sky-900 dark:text-sky-300 border border-sky-100 dark:border-slate-700 shadow-sm">
                    <strong>${currentLang === "vi" ? "Bạn" : "You"}:</strong> ${escapeHtml(text)}
                </div>
                <div class="bg-white dark:bg-slate-900 p-2.5 rounded-xl mb-2 text-slate-700 dark:text-slate-300 border border-slate-200/80 dark:border-slate-800 shadow-sm leading-relaxed">
                    <strong class="text-sky-600 dark:text-sky-400">AI Tutor:</strong> ${botReply}
                </div>
            `;
  input.value = "";
  chatHistory.scrollTop = chatHistory.scrollHeight;
}

// TECHNICAL SUPPORT REPORT FUNCTION
function sendSupportReport() {
  const email = document.getElementById("support-email").value.trim();
  const msg = document.getElementById("support-msg").value.trim();

  if (!email || !msg) {
    alert(
      currentLang === "vi"
        ? "Vui lòng nhập đầy đủ Email và mô tả lỗi!"
        : "Please enter your email and description!",
    );
    return;
  }

  alert(
    currentLang === "vi"
      ? "Phản ánh của bạn đã được gửi thành công!"
      : "Your support ticket has been sent successfully!",
  );
  document.getElementById("support-msg").value = "";
  closeModal("supportModal");
}

// AUTHENTICATION MANAGEMENT
function openAuthModal(tab) {
  switchAuthTab(tab);
  openModal("authModal");
}

function switchAuthTab(tab) {
  const loginBtn = document.getElementById("auth-tab-login");
  const regBtn = document.getElementById("auth-tab-register");
  const formLogin = document.getElementById("form-login");
  const formReg = document.getElementById("form-register");

  if (tab === "login") {
    loginBtn.className =
      "font-bold text-sm text-sky-600 border-b-2 border-sky-500 pb-1 transition-all";
    regBtn.className =
      "font-semibold text-sm text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 pb-1 transition-all";
    formLogin.classList.remove("hidden");
    formReg.classList.add("hidden");
  } else {
    regBtn.className =
      "font-bold text-sm text-sky-600 border-b-2 border-sky-500 pb-1 transition-all";
    loginBtn.className =
      "font-semibold text-sm text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 pb-1 transition-all";
    formReg.classList.remove("hidden");
    formLogin.classList.add("hidden");
  }
}

function handleLogin() {
  const email = document.getElementById("login-email").value.trim();
  if (!email) {
    alert(
      currentLang === "vi"
        ? "Vui lòng nhập email đăng nhập!"
        : "Please enter your email!",
    );
    return;
  }
  alert(currentLang === "vi" ? "Đăng nhập thành công!" : "Login successful!");
  closeModal("authModal");
  updateUserLoggedInUI(email);
}

function handleRegister() {
  const name = document.getElementById("reg-name").value.trim();
  const email = document.getElementById("reg-email").value.trim();
  if (!name || !email) {
    alert(
      currentLang === "vi"
        ? "Vui lòng điền đầy đủ thông tin đăng ký!"
        : "Please fill out all registration fields!",
    );
    return;
  }
  alert(
    currentLang === "vi"
      ? "Tạo tài khoản thành công!"
      : "Account created successfully!",
  );
  closeModal("authModal");
  updateUserLoggedInUI(email);
}

function updateUserLoggedInUI(email) {
  const authSection = document.getElementById("auth-section");
  const username = email.split("@")[0];
  authSection.innerHTML = `
                <div class="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700">
                    <div class="w-6 h-6 rounded-lg bg-sky-500 text-white flex items-center justify-center text-xs font-bold">
                        ${username.charAt(0).toUpperCase()}
                    </div>
                    <span class="text-xs font-semibold text-slate-700 dark:text-slate-200">${escapeHtml(username)}</span>
                </div>
            `;
}

// ============================================================
// EVENT BINDING (MV3 không cho phép inline onclick/oninput/...)
// ============================================================
const actionHandlers = {
  setActiveModule: (arg) => setActiveModule(Number(arg)),
  openModal: (arg) => openModal(arg),
  closeModal: (arg) => closeModal(arg),
  openAuthModal: (arg) => openAuthModal(arg),
  switchAuthTab: (arg) => switchAuthTab(arg),
  loadHistoryItem: (arg) => loadHistoryItem(Number(arg)),
  toggleAppLanguage,
  toggleTheme,
  toggleNotifications,
  clearNotifs,
  fillSamplePrompt,
  clearPrompt,
  runPipeline,
  copyCode,
  sendChatMessage,
  sendSupportReport,
  handleLogin,
  handleRegister,
};

// Event delegation: hoạt động cả với phần tử được render động (ví dụ danh sách lịch sử)
document.addEventListener("click", (event) => {
  const target = event.target.closest("[data-action]");
  if (!target) return;
  const handler = actionHandlers[target.dataset.action];
  if (handler) handler(target.dataset.arg);
});

document
  .getElementById("promptInput")
  .addEventListener("input", updateCharCount);
document
  .getElementById("languageSelect")
  .addEventListener("change", updateLangTag);
document
  .getElementById("themeSelect")
  .addEventListener("change", (event) =>
    changeThemeFromSelect(event.target.value),
  );
document.getElementById("chatInput").addEventListener("keypress", (event) => {
  if (event.key === "Enter") sendChatMessage();
});

// ---------- Khôi phục lựa chọn Sáng/Tối và VI/EN của lần dùng trước ----------
initTheme();
if (safeGet(LANG_KEY) === "en") {
  currentLang = "en";
  applyTranslations();
} else {
  updateCharCount();
}
