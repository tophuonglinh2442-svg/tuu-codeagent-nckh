import fs from "node:fs";
const raw = JSON.parse(fs.readFileSync("out/results.json", "utf8"));
const rows = raw.results || raw.rows || raw;
const bad = rows.filter((x) => !x.compiled && !x.infraError);
if (!bad.length) console.log("Không có bài nào lỗi biên dịch.");
for (const x of bad) {
  console.log(`=== ${x.id} (${x.lang}) ===`);
  console.log(String(x.error || "(không có thông báo lỗi)").slice(0, 400));
  console.log();
}
