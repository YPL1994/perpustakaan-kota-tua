// Perpustakaan & Ruang Baca Kota Tua — procedural scene painter.
// One scene function draws both panels; the right panel applies the
// round's difference set, so every difference is a real scene change.
"use strict";

const PALETTES = [
  { name: "Pagi di Ruang Baca", wallTop: "#f3e2c2", wallBot: "#e0c49a", trim: "#7a4e2c",
    shelf: "#8a5a33", shelfDark: "#5f3c20", floor: "#b07a45", floorDark: "#8a5a33",
    glass: "#bfe6f5", lamp: "#ffd94d", accent: "#c0392b", rug: "#2471a3" },
  { name: "Siang Terang", wallTop: "#fdf3d8", wallBot: "#ecd9ae", trim: "#6e4a2a",
    shelf: "#96683c", shelfDark: "#66401f", floor: "#c08a52", floorDark: "#96683c",
    glass: "#d6f2ff", lamp: "#ffe98a", accent: "#2471a3", rug: "#1e8449" },
  { name: "Senja Emas", wallTop: "#f0c9a0", wallBot: "#d99e6b", trim: "#5f3c20",
    shelf: "#7a4e2c", shelfDark: "#4e2f16", floor: "#9c6a3d", floorDark: "#7a4e2c",
    glass: "#ffb36b", lamp: "#ffd94d", accent: "#7d3c98", rug: "#b03a2e" },
  { name: "Malam Lampu Baca", wallTop: "#4a3a5e", wallBot: "#33284a", trim: "#2c1f3a",
    shelf: "#5f3c20", shelfDark: "#3d2712", floor: "#6e4a2a", floorDark: "#52331b",
    glass: "#1d2f52", lamp: "#ffdf8a", accent: "#f1c40f", rug: "#5b2a6e" },
  { name: "Fajar Berkabut", wallTop: "#dfe4da", wallBot: "#c4cdbd", trim: "#5d6a58",
    shelf: "#7d6647", shelfDark: "#57452e", floor: "#a8895f", floorDark: "#7d6647",
    glass: "#eef4ea", lamp: "#ffe9a8", accent: "#148f77", rug: "#6a7a8a" },
  { name: "Malam Pameran", wallTop: "#2c2340", wallBot: "#1d1730", trim: "#171126",
    shelf: "#66401f", shelfDark: "#472c16", floor: "#7a5230", floorDark: "#5f3c20",
    glass: "#2c4a73", lamp: "#ffd94d", accent: "#ff5a76", rug: "#7d3c98" },
];

// Difference catalogue: id -> how the right panel differs (large, thumbnail-readable).
const DIFFS = [
  { id: "clock",   x: 300, y: 74,  r: 36, label: "Jam dinding besar" },
  { id: "globe",   x: 512, y: 330, r: 38, label: "Globe dunia di meja" },
  { id: "cat",     x: 96,  y: 470, r: 36, label: "Kucing tidur di karpet" },
  { id: "ladder",  x: 448, y: 240, r: 40, label: "Tangga geser rak buku" },
  { id: "lamp",    x: 150, y: 356, r: 36, label: "Lampu baca hijau menyala" },
  { id: "plant",   x: 548, y: 452, r: 36, label: "Tanaman pot besar" },
  { id: "sign",    x: 300, y: 150, r: 36, label: "Papan PERPUSTAKAAN" },
  { id: "window",  x: 96,  y: 150, r: 38, label: "Jendela lengkung menyala" },
  { id: "stack",   x: 300, y: 452, r: 36, label: "Tumpukan buku tinggi" },
  { id: "teapot",  x: 408, y: 392, r: 34, label: "Teko teh di meja baca" },
  { id: "banner",  x: 196, y: 60,  r: 36, label: "Spanduk bendera segitiga" },
  { id: "owl",     x: 404, y: 84,  r: 34, label: "Burung hantu di balok" },
  { id: "candle",  x: 214, y: 392, r: 34, label: "Lilin menyala di meja" },
  { id: "map",     x: 504, y: 150, r: 38, label: "Peta kota tua di dinding" },
  { id: "chair",   x: 196, y: 492, r: 36, label: "Kursi baca merah" },
  { id: "umbrella",x: 52,  y: 356, r: 34, label: "Payung di sudut ruangan" },
  { id: "balloon", x: 356, y: 210, r: 34, label: "Balon merah melayang" },
  { id: "train",   x: 452, y: 500, r: 36, label: "Kereta mainan di lantai" },
];
const ROUND_COUNTS = [7, 7, 8, 8, 9, 10]; // 49 perbedaan total

function roundDiffs(round) {
  const n = ROUND_COUNTS[round];
  const out = [];
  for (let i = 0; i < n; i++) out.push(DIFFS[(round * 5 + i * 2) % DIFFS.length]);
  const uniq = [...new Map(out.map((d) => [d.id, d])).values()];
  for (let k = 0; uniq.length < n; k++) {
    const d = DIFFS[(round + k) % DIFFS.length];
    if (!uniq.find((u) => u.id === d.id)) uniq.push(d);
  }
  if (round >= 4) return uniq.map((d) => ({ ...d, r: Math.round(d.r * 0.85) }));
  return uniq;
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const BOOK_COLORS = ["#c0392b", "#2471a3", "#1e8449", "#f39c12", "#7d3c98", "#148f77", "#d35400", "#2e5a88"];

function drawShelf(ctx, pal, x, y, w, rows, seed) {
  ctx.fillStyle = pal.shelfDark; ctx.fillRect(x - 6, y - 8, w + 12, rows * 62 + 16);
  ctx.fillStyle = pal.shelf; ctx.fillRect(x, y, w, rows * 62);
  for (let row = 0; row < rows; row++) {
    const sy = y + row * 62;
    let bx = x + 6;
    let i = 0;
    while (bx < x + w - 16) {
      const bw = 12 + ((seed + row * 7 + i * 13) % 9);
      const bh = 38 + ((seed + i * 11 + row * 5) % 14);
      ctx.fillStyle = BOOK_COLORS[(seed + i + row * 3) % BOOK_COLORS.length];
      ctx.fillRect(bx, sy + 56 - bh, bw, bh);
      ctx.fillStyle = "rgba(255,255,255,.55)";
      ctx.fillRect(bx + 2, sy + 56 - bh + 6, bw - 4, 3);
      bx += bw + 3; i++;
      if ((seed + i + row) % 9 === 4) bx += 14; // gap
    }
    ctx.fillStyle = pal.shelfDark; ctx.fillRect(x, sy + 56, w, 6);
  }
}

function drawScene(ctx, ox, oy, pal, diffIds, t) {
  const W = 600, H = 560;
  const has = (id) => diffIds.includes(id);
  ctx.save();
  ctx.beginPath(); ctx.rect(ox, oy, W, H); ctx.clip();
  ctx.translate(ox, oy);

  // Wall + wainscot + floor
  const wall = ctx.createLinearGradient(0, 0, 0, 420);
  wall.addColorStop(0, pal.wallTop); wall.addColorStop(1, pal.wallBot);
  ctx.fillStyle = wall; ctx.fillRect(0, 0, W, 420);
  ctx.fillStyle = pal.trim; ctx.fillRect(0, 404, W, 16);
  const fl = ctx.createLinearGradient(0, 420, 0, H);
  fl.addColorStop(0, pal.floor); fl.addColorStop(1, pal.floorDark);
  ctx.fillStyle = fl; ctx.fillRect(0, 420, W, H - 420);
  ctx.strokeStyle = "rgba(0,0,0,.18)"; ctx.lineWidth = 2;
  for (let x = -80; x < W + 80; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 420); ctx.lineTo(x - 30, H); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, 468); ctx.lineTo(W, 468); ctx.stroke();
  // Rug
  ctx.fillStyle = pal.rug; rr(ctx, 120, 452, 360, 92, 14); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 3; rr(ctx, 134, 462, 332, 72, 10); ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,.35)";
  for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(170 + i * 44, 498, 7, 0, Math.PI * 2); ctx.fill(); }

  // Ceiling beams + hanging lamps (both panels)
  ctx.fillStyle = pal.trim;
  for (const bx of [60, 300, 540]) ctx.fillRect(bx - 10, 0, 20, 26);
  for (const lx of [150, 450]) {
    ctx.strokeStyle = "#333"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, 40); ctx.stroke();
    const lg = ctx.createRadialGradient(lx, 58, 4, lx, 58, 56);
    lg.addColorStop(0, "rgba(255,220,130,.85)"); lg.addColorStop(1, "rgba(255,220,130,0)");
    ctx.fillStyle = lg; ctx.fillRect(lx - 60, 0, 120, 120);
    ctx.fillStyle = pal.accent;
    ctx.beginPath(); ctx.moveTo(lx - 26, 62); ctx.lineTo(lx + 26, 62); ctx.lineTo(lx + 12, 38); ctx.lineTo(lx - 12, 38); ctx.closePath(); ctx.fill();
    ctx.fillStyle = pal.lamp; ctx.beginPath(); ctx.arc(lx, 64, 10, 0, Math.PI * 2); ctx.fill();
  }

  // Bookshelves: left tall, right tall, centre low
  drawShelf(ctx, pal, 18, 216, 150, 3, 3);
  drawShelf(ctx, pal, 432, 216, 150, 3, 11);
  drawShelf(ctx, pal, 196, 300, 208, 2, 7);

  // Arched window left (difference: lit vs dark)
  ctx.fillStyle = pal.trim;
  ctx.beginPath(); ctx.moveTo(48, 206); ctx.lineTo(48, 116);
  ctx.quadraticCurveTo(96, 62, 144, 116); ctx.lineTo(144, 206); ctx.closePath(); ctx.fill();
  ctx.fillStyle = has("window") ? "#33404f" : "#ffe98a";
  ctx.beginPath(); ctx.moveTo(56, 200); ctx.lineTo(56, 118);
  ctx.quadraticCurveTo(96, 72, 136, 118); ctx.lineTo(136, 200); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = pal.trim; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(96, 80); ctx.lineTo(96, 200);
  ctx.moveTo(56, 150); ctx.lineTo(136, 150); ctx.stroke();
  if (!has("window")) {
    ctx.fillStyle = "#f39c12"; ctx.beginPath(); ctx.arc(78, 122, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(180,80,40,.8)";
    ctx.beginPath(); ctx.moveTo(58, 104); ctx.lineTo(84, 96); ctx.lineTo(76, 198); ctx.lineTo(58, 198); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(134, 104); ctx.lineTo(110, 96); ctx.lineTo(118, 198); ctx.lineTo(134, 198); ctx.closePath(); ctx.fill();
  }

  // Old-town map right (difference)
  if (!has("map")) {
    ctx.fillStyle = "#f7ecc8"; rr(ctx, 452, 96, 104, 108, 4); ctx.fill();
    ctx.strokeStyle = pal.trim; ctx.lineWidth = 5; rr(ctx, 452, 96, 104, 108, 4); ctx.stroke();
    ctx.strokeStyle = "#8a9a5b"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(458, 180); ctx.quadraticCurveTo(500, 140, 550, 168); ctx.stroke();
    ctx.strokeStyle = "#5b8ab0";
    ctx.beginPath(); ctx.moveTo(458, 120); ctx.quadraticCurveTo(504, 152, 550, 116); ctx.stroke();
    ctx.fillStyle = "#c0392b";
    for (const [mx, my] of [[482, 132], [516, 158], [498, 182]]) {
      ctx.beginPath(); ctx.arc(mx, my, 7, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.moveTo(mx - 5, my + 4); ctx.lineTo(mx + 5, my + 4); ctx.lineTo(mx, my + 16); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#5f3c20"; ctx.font = "bold 13px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("KOTA TUA", 504, 196);
  }

  // Wall clock centre (difference)
  if (!has("clock")) {
    ctx.fillStyle = "#fff7e6"; ctx.beginPath(); ctx.arc(300, 74, 40, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = pal.trim; ctx.lineWidth = 8; ctx.stroke();
    ctx.fillStyle = "#333";
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      ctx.beginPath(); ctx.arc(300 + Math.cos(a) * 30, 74 + Math.sin(a) * 30, i % 3 ? 2.5 : 4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.strokeStyle = "#222"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(300, 74); ctx.lineTo(300, 48); ctx.stroke();
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(300, 74); ctx.lineTo(320, 86); ctx.stroke();
    ctx.fillStyle = "#c0392b"; ctx.beginPath(); ctx.arc(300, 74, 6, 0, Math.PI * 2); ctx.fill();
  }

  // Sign board (difference)
  if (!has("sign")) {
    ctx.fillStyle = pal.shelfDark; rr(ctx, 196, 128, 208, 44, 8); ctx.fill();
    ctx.strokeStyle = "#f1c40f"; ctx.lineWidth = 3; rr(ctx, 204, 135, 192, 30, 6); ctx.stroke();
    ctx.fillStyle = "#fff7e6"; ctx.font = "bold 24px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("PERPUSTAKAAN", 300, 159);
  }

  // Bunting banner (difference)
  if (!has("banner")) {
    ctx.strokeStyle = "rgba(60,40,20,.6)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(110, 34); ctx.quadraticCurveTo(196, 78, 282, 34); ctx.stroke();
    const bunt = ["#e74c3c", "#f39c12", "#27ae60", "#2471a3", "#ff5a76"];
    for (let i = 0; i < 7; i++) {
      const bx = 124 + i * 24, by = 42 + Math.sin(i / 6 * Math.PI) * 20;
      ctx.fillStyle = bunt[i % 5];
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + 20, by + 1); ctx.lineTo(bx + 10, by + 24); ctx.closePath(); ctx.fill();
    }
  }

  // Owl on beam (difference)
  if (!has("owl")) {
    ctx.fillStyle = "#7a4e2c";
    ctx.beginPath(); ctx.ellipse(404, 92, 24, 30, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(384, 70); ctx.lineTo(390, 50); ctx.lineTo(400, 66);
    ctx.moveTo(424, 70); ctx.lineTo(418, 50); ctx.lineTo(408, 66); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f3e2c2"; ctx.beginPath(); ctx.ellipse(404, 104, 15, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(394, 82, 10, 0, Math.PI * 2); ctx.arc(414, 82, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#222";
    ctx.beginPath(); ctx.arc(394, 82, 5, 0, Math.PI * 2); ctx.arc(414, 82, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f39c12";
    ctx.beginPath(); ctx.moveTo(398, 92); ctx.lineTo(410, 92); ctx.lineTo(404, 102); ctx.closePath(); ctx.fill();
  }

  // Rolling ladder right shelf (difference)
  if (!has("ladder")) {
    ctx.strokeStyle = "#a0402a"; ctx.lineWidth = 9; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(424, 408); ctx.lineTo(462, 196); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(472, 408); ctx.lineTo(510, 196); ctx.stroke();
    ctx.lineWidth = 7;
    for (let i = 0; i < 6; i++) {
      const ly = 384 - i * 34, lx = 428 + i * 6;
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + 48, ly); ctx.stroke();
    }
    ctx.fillStyle = "#333";
    ctx.beginPath(); ctx.arc(424, 416, 11, 0, Math.PI * 2); ctx.arc(472, 416, 11, 0, Math.PI * 2); ctx.fill();
  }

  // Reading table centre
  ctx.fillStyle = pal.shelfDark; rr(ctx, 150, 402, 300, 18, 5); ctx.fill();
  ctx.fillStyle = pal.shelf;
  ctx.fillRect(166, 420, 16, 44); ctx.fillRect(418, 420, 16, 44);
  // Open books on table (both panels)
  for (const bx of [252, 330]) {
    ctx.fillStyle = "#fff7e6";
    ctx.beginPath(); ctx.moveTo(bx, 386); ctx.quadraticCurveTo(bx + 22, 376, bx + 44, 386);
    ctx.lineTo(bx + 44, 402); ctx.quadraticCurveTo(bx + 22, 394, bx, 402); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#b09a72"; ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(bx + 22, 380); ctx.lineTo(bx + 22, 398); ctx.stroke();
  }

  // Green reading lamp (difference)
  if (!has("lamp")) {
    const lg = ctx.createRadialGradient(150, 356, 4, 150, 356, 58);
    lg.addColorStop(0, "rgba(255,230,150,.9)"); lg.addColorStop(1, "rgba(255,230,150,0)");
    ctx.fillStyle = lg; ctx.fillRect(88, 296, 124, 124);
    ctx.strokeStyle = "#333"; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(150, 402); ctx.lineTo(150, 362); ctx.stroke();
    ctx.fillStyle = "#1e8449";
    ctx.beginPath(); ctx.ellipse(150, 348, 36, 20, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffe98a"; ctx.beginPath(); ctx.ellipse(150, 350, 30, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#333"; rr(ctx, 128, 398, 44, 8, 4); ctx.fill();
  }

  // Candle (difference)
  if (!has("candle")) {
    const cg = ctx.createRadialGradient(214, 368, 3, 214, 368, 44);
    cg.addColorStop(0, "rgba(255,200,100,.9)"); cg.addColorStop(1, "rgba(255,200,100,0)");
    ctx.fillStyle = cg; ctx.fillRect(168, 322, 92, 92);
    ctx.fillStyle = "#fff7e6"; rr(ctx, 202, 374, 24, 30, 4); ctx.fill();
    ctx.fillStyle = "#f39c12";
    ctx.beginPath(); ctx.ellipse(214, 362, 8, 14, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffe98a";
    ctx.beginPath(); ctx.ellipse(214, 366, 4, 8, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Teapot (difference)
  if (!has("teapot")) {
    ctx.fillStyle = "#2471a3";
    ctx.beginPath(); ctx.ellipse(408, 390, 30, 22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(380, 386); ctx.lineTo(356, 372); ctx.lineTo(362, 362); ctx.lineTo(384, 374); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#2471a3"; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(440, 388, 14, -1.2, 1.2); ctx.stroke();
    ctx.fillStyle = "#1a5276"; ctx.beginPath(); ctx.arc(408, 368, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(398, 384, 5, 0, Math.PI * 2); ctx.arc(416, 394, 5, 0, Math.PI * 2); ctx.fill();
  }

  // Globe on side table (difference)
  ctx.fillStyle = pal.shelfDark; rr(ctx, 478, 384, 68, 12, 4); ctx.fill();
  ctx.fillRect(486, 396, 10, 52); ctx.fillRect(528, 396, 10, 52);
  if (!has("globe")) {
    ctx.fillStyle = "#5dade2"; ctx.beginPath(); ctx.arc(512, 330, 42, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#27ae60";
    ctx.beginPath(); ctx.ellipse(494, 314, 20, 14, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(530, 344, 17, 12, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(518, 306, 11, 8, 0.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#b7950b"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(512, 330, 48, 42, 0.42, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "#7a4e2c"; ctx.fillRect(506, 372, 12, 14);
  }

  // Umbrella stand corner (difference)
  if (!has("umbrella")) {
    ctx.fillStyle = "#7d3c98";
    ctx.beginPath(); ctx.moveTo(52, 292); ctx.quadraticCurveTo(86, 330, 76, 386);
    ctx.lineTo(52, 372); ctx.lineTo(30, 388); ctx.quadraticCurveTo(24, 330, 52, 292); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#5b2a6e"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(52, 296); ctx.lineTo(52, 374); ctx.stroke();
    ctx.strokeStyle = "#333"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(52, 292); ctx.lineTo(52, 274); ctx.stroke();
    ctx.fillStyle = "#8a5a33"; rr(ctx, 34, 398, 38, 40, 5); ctx.fill();
  }

  // Balloon (difference)
  if (!has("balloon")) {
    ctx.strokeStyle = "rgba(60,40,20,.6)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(356, 248); ctx.quadraticCurveTo(344, 286, 356, 318); ctx.stroke();
    ctx.fillStyle = "#e74c3c";
    ctx.beginPath(); ctx.ellipse(356, 210, 30, 38, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.55)";
    ctx.beginPath(); ctx.ellipse(344, 194, 9, 15, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c0392b";
    ctx.beginPath(); ctx.moveTo(349, 246); ctx.lineTo(363, 246); ctx.lineTo(356, 256); ctx.closePath(); ctx.fill();
  }

  // Stack of books on rug (difference)
  if (!has("stack")) {
    const cols = ["#c0392b", "#2471a3", "#f39c12", "#1e8449", "#7d3c98"];
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = cols[i];
      rr(ctx, 268 + (i % 2) * 6, 486 - i * 17, 64 - i * 4, 16, 3); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.6)";
      ctx.fillRect(274 + (i % 2) * 6, 490 - i * 17, 30, 3);
    }
  }

  // Red reading chair (difference)
  if (!has("chair")) {
    ctx.fillStyle = "#b03a2e"; rr(ctx, 162, 440, 68, 66, 14); ctx.fill();
    ctx.fillStyle = "#922b21"; rr(ctx, 174, 452, 44, 42, 10); ctx.fill();
    ctx.fillStyle = "#b03a2e"; rr(ctx, 154, 486, 84, 26, 10); ctx.fill();
    ctx.fillStyle = "#5f3c20"; ctx.fillRect(164, 512, 10, 24); ctx.fillRect(218, 512, 10, 24);
    ctx.fillStyle = "#f1c40f"; ctx.beginPath(); ctx.arc(196, 472, 7, 0, Math.PI * 2); ctx.fill();
  }

  // Cat sleeping on rug (difference)
  if (!has("cat")) {
    ctx.fillStyle = "#2e2e38";
    ctx.beginPath(); ctx.ellipse(96, 478, 38, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(128, 464, 18, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(114, 452); ctx.lineTo(116, 434); ctx.lineTo(126, 448);
    ctx.moveTo(132, 448); ctx.lineTo(142, 434); ctx.lineTo(143, 454); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#2e2e38"; ctx.lineWidth = 8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(62, 482); ctx.quadraticCurveTo(34, 470, 42, 446); ctx.stroke();
    ctx.fillStyle = "#ffd94d";
    ctx.beginPath(); ctx.arc(122, 462, 3, 0, Math.PI * 2); ctx.arc(135, 462, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#5dade2"; ctx.font = "bold 20px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("z", 152, 440); ctx.font = "bold 15px Georgia, serif"; ctx.fillText("z", 164, 426);
  }

  // Big potted plant (difference)
  if (!has("plant")) {
    ctx.fillStyle = "#1e8449";
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.ellipse(548 + i * 13, 420 - Math.abs(i) * -6, 10, 38, i * 0.32, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#27ae60";
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.ellipse(548 + i * 16, 432, 8, 28, i * 0.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = "#a0402a";
    ctx.beginPath(); ctx.moveTo(520, 468); ctx.lineTo(576, 468); ctx.lineTo(566, 516); ctx.lineTo(530, 516); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#7e2f1e"; ctx.fillRect(516, 458, 64, 14);
  }

  // Toy train on floor (difference)
  if (!has("train")) {
    ctx.fillStyle = "#c0392b"; rr(ctx, 414, 478, 52, 28, 5); ctx.fill();
    ctx.fillStyle = "#2471a3"; rr(ctx, 442, 456, 26, 26, 4); ctx.fill();
    ctx.fillStyle = "#333"; ctx.fillRect(420, 458, 12, 22);
    ctx.fillStyle = "rgba(255,255,255,.8)";
    ctx.beginPath(); ctx.arc(426, 448, 9, 0, Math.PI * 2); ctx.arc(438, 438, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f39c12"; rr(ctx, 470, 486, 34, 20, 4); ctx.fill();
    ctx.fillStyle = "#222";
    for (const wx of [426, 452, 480, 498]) { ctx.beginPath(); ctx.arc(wx, 512, 9, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = "#fff";
    for (const wx of [426, 452, 480, 498]) { ctx.beginPath(); ctx.arc(wx, 512, 3.5, 0, Math.PI * 2); ctx.fill(); }
  }

  // Foreground: book cart + scattered books (both panels)
  ctx.fillStyle = "#5d6a58"; rr(ctx, 18, 492, 76, 40, 5); ctx.fill();
  ctx.fillStyle = "#333";
  ctx.beginPath(); ctx.arc(34, 540, 9, 0, Math.PI * 2); ctx.arc(78, 540, 9, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = BOOK_COLORS[i * 2];
    ctx.fillRect(26 + i * 16, 470, 13, 26);
  }
  ctx.restore();
}
