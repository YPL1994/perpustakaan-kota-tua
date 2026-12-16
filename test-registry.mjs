// Uji registri perbedaan: 6 ronde, total 49, 18 jenis, id unik per
// ronde, dan semua titik beda berada aman di dalam panel 600x560.
import { readFileSync } from "node:fs";

const sumber = readFileSync(new URL("./game/src/scene.js", import.meta.url), "utf8");
const { JENIS_BEDA, JUMLAH_PER_RONDE, bedaRonde } =
  new Function(sumber + "; return { JENIS_BEDA, JUMLAH_PER_RONDE, bedaRonde };")();

let total = 0;
let lolos = JENIS_BEDA.length === 18;
for (let ronde = 0; ronde < 6; ronde++) {
  const daftar = bedaRonde(ronde);
  const unik = new Set(daftar.map((b) => b.id)).size;
  console.log("ronde " + (ronde + 1) + ": " + daftar.length + " beda, " + unik + " unik");
  if (daftar.length !== JUMLAH_PER_RONDE[ronde] || unik !== daftar.length) lolos = false;
  for (const beda of daftar) {
    if (beda.x < 30 || beda.x > 570 || beda.y < 30 || beda.y > 530 || beda.r < 28) {
      lolos = false;
      console.log("di luar panel:", beda.id);
    }
  }
  total += daftar.length;
}
console.log("jenis " + JENIS_BEDA.length + ", total " + total + ", registry " + (lolos && total === 49 ? "PASS" : "FAIL"));
process.exit(lolos && total === 49 ? 0 : 1);
