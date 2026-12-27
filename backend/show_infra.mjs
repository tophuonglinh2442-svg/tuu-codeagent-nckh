import fs from "node:fs";
const dir = process.argv[2] || "out_java";
const raw = JSON.parse(fs.readFileSync(`${dir}/results.json`, "utf8"));
const rows = raw.results || raw.rows || raw;
const bad = rows.filter((x) => x.infraError);
console.log(`Thư mục ${dir}: ${bad.length} lượt lỗi hạ tầng`);
for (const x of bad) console.log(`- ${x.id} (${x.lang}): ${String(x.error).slice(0, 300)}`);
