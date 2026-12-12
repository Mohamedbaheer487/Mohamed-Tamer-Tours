// Verifies every locale has exactly the same keys (and array lengths) as English.
import fs from "node:fs";
const dir = new URL("../messages/", import.meta.url);
const en = JSON.parse(fs.readFileSync(new URL("en.json", dir)));
const flat = (o, p = "") => Object.entries(o).flatMap(([k, v]) =>
  v && typeof v === "object" ? [...(Array.isArray(v) ? [`${p}${k}[${v.length}]`] : []), ...flat(v, `${p}${k}.`)] : [`${p}${k}`]);
const ref = new Set(flat(en));
let bad = 0;
for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "en.json")) {
  const keys = new Set(flat(JSON.parse(fs.readFileSync(new URL(f, dir)))));
  const missing = [...ref].filter((k) => !keys.has(k)), extra = [...keys].filter((k) => !ref.has(k));
  if (missing.length || extra.length) { bad++; console.log(f, { missing, extra }); } else console.log(`${f}: OK (${keys.size} keys)`);
}
process.exit(bad ? 1 : 0);
