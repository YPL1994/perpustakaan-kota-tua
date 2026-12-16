import { readFileSync } from "node:fs";
const src = readFileSync(new URL("./game/src/scene.js", import.meta.url), "utf8");
const { DIFFS, ROUND_COUNTS, roundDiffs } = new Function(src + "; return {DIFFS, ROUND_COUNTS, roundDiffs};")();
let total = 0, ok = true;
for (let r = 0; r < 6; r++) {
  const d = roundDiffs(r);
  const uniq = new Set(d.map(x => x.id)).size;
  console.log(`round ${r+1}: ${d.length} diffs, ${uniq} unique`);
  if (d.length !== ROUND_COUNTS[r] || uniq !== d.length) ok = false;
  total += d.length;
  for (const x of d) if (x.x < 30 || x.x > 570 || x.y < 30 || x.y > 530 || x.r < 28) { ok = false; console.log("bad", x.id); }
}
console.log(`kinds ${DIFFS.length}, total ${total}, registry ${ok && total === 49 ? "PASS" : "FAIL"}`);
process.exit(ok && total === 49 ? 0 : 1);
