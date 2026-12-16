// Perpustakaan & Ruang Baca Kota Tua — lukisan panel ruangan.
// Panel berukuran 600x560. Panel kiri selalu versi acuan; panel kanan
// menerima himpunan id perbedaan yang mengubah benda terkait.

const TEMA_RONDE = [
  { nama: "Pagi Cerah", dinding: "#e8d5ae", dinding2: "#d9bd8a", lantai: "#8a5a34", kayu: "#6e4525", aksen: "#b3392e", cahaya: "#fff3cf", gelap: false },
  { nama: "Siang Teduh", dinding: "#dfe4d2", dinding2: "#c3cdb0", lantai: "#7c5a38", kayu: "#5f4226", aksen: "#256d5a", cahaya: "#f4f8e2", gelap: false },
  { nama: "Senja Emas", dinding: "#ecc39a", dinding2: "#d99e6b", lantai: "#7a4a2c", kayu: "#5c3820", aksen: "#a63d2a", cahaya: "#ffe0ae", gelap: false },
  { nama: "Malam Lampu Baca", dinding: "#3d4266", dinding2: "#2c3050", lantai: "#4a3524", kayu: "#3a2a1c", aksen: "#d9a441", cahaya: "#ffd98a", gelap: true },
  { nama: "Fajar Berkabut", dinding: "#d8dde2", dinding2: "#b9c2cc", lantai: "#6f5136", kayu: "#54402a", aksen: "#4a6b8a", cahaya: "#eef4f8", gelap: false },
  { nama: "Malam Pameran", dinding: "#4a3358", dinding2: "#372544", lantai: "#503a28", kayu: "#402e20", aksen: "#e0b34c", cahaya: "#ffe6a3", gelap: true },
];

// 18 jenis beda; koordinat pusat + radius klik di dalam panel.
const JENIS_BEDA = [
  { id: "jam", x: 300, y: 74, r: 36, nama: "Jam dinding besar" },
  { id: "globe", x: 512, y: 330, r: 38, nama: "Globe dunia di meja" },
  { id: "kucing", x: 96, y: 470, r: 36, nama: "Kucing tidur di karpet" },
  { id: "tangga", x: 448, y: 240, r: 40, nama: "Tangga geser rak buku" },
  { id: "lampu", x: 150, y: 356, r: 36, nama: "Lampu baca hijau menyala" },
  { id: "tanaman", x: 548, y: 452, r: 36, nama: "Tanaman pot besar" },
  { id: "papan", x: 300, y: 150, r: 36, nama: "Papan PERPUSTAKAAN" },
  { id: "jendela", x: 96, y: 150, r: 38, nama: "Jendela lengkung menyala" },
  { id: "tumpukan", x: 300, y: 452, r: 36, nama: "Tumpukan buku tinggi" },
  { id: "teko", x: 408, y: 392, r: 34, nama: "Teko teh di meja baca" },
  { id: "spanduk", x: 196, y: 60, r: 36, nama: "Spanduk bendera segitiga" },
  { id: "hantu", x: 404, y: 84, r: 34, nama: "Burung hantu di balok" },
  { id: "lilin", x: 214, y: 392, r: 34, nama: "Lilin menyala di meja" },
  { id: "peta", x: 504, y: 150, r: 38, nama: "Peta kota tua di dinding" },
  { id: "kursi", x: 196, y: 492, r: 36, nama: "Kursi baca merah" },
  { id: "payung", x: 52, y: 356, r: 34, nama: "Payung di sudut ruangan" },
  { id: "balon", x: 356, y: 210, r: 34, nama: "Balon merah melayang" },
  { id: "kereta", x: 452, y: 500, r: 36, nama: "Kereta mainan di lantai" },
];

const JUMLAH_PER_RONDE = [7, 7, 8, 8, 9, 10]; // total 49 perbedaan

// Pilihan beda tiap ronde: melangkah dengan langkah koprima agar
// kombinasi bergeser dan tidak ada id ganda dalam satu ronde.
function bedaRonde(ronde) {
  const hasil = [];
  const terpakai = new Set();
  let idx = (ronde * 7) % JENIS_BEDA.length;
  while (hasil.length < JUMLAH_PER_RONDE[ronde]) {
    const calon = JENIS_BEDA[idx % JENIS_BEDA.length];
    if (!terpakai.has(calon.id)) { terpakai.add(calon.id); hasil.push(calon); }
    idx += 5;
  }
  return hasil;
}

const WARNA_BUKU = ["#b3392e", "#2563a8", "#1e7a4f", "#e09a26", "#7d4a9e", "#148f77", "#c85a1e", "#33587e", "#8a3324", "#2e6e6a"];

// Generator acak kecil berbenih tetap: rak buku identik di kedua panel.
function acakTetap(benih) {
  let s = benih >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

function kotak(ctx, x, y, w, h, warna) {
  ctx.fillStyle = warna;
  ctx.fillRect(x, y, w, h);
}

function lingkaran(ctx, x, y, r, warna) {
  ctx.fillStyle = warna;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function garis(ctx, x1, y1, x2, y2, warna, tebal) {
  ctx.strokeStyle = warna;
  ctx.lineWidth = tebal || 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function teks(ctx, isi, x, y, ukuran, warna, tebal) {
  ctx.fillStyle = warna;
  ctx.font = (tebal ? "700 " : "") + ukuran + "px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(isi, x, y);
}

// Rak buku penuh: rangka kayu, empat tingkat, punggung buku warna-warni.
function rakBuku(ctx, tema, x, y, w, benih) {
  const rnd = acakTetap(benih);
  kotak(ctx, x, y, w, 300, tema.kayu);
  for (let tingkat = 0; tingkat < 4; tingkat++) {
    const ty = y + 8 + tingkat * 74;
    kotak(ctx, x + 6, ty, w - 12, 62, tema.gelap ? "#241a30" : "#f2e4c4");
    let bx = x + 10;
    while (bx < x + w - 22) {
      const bw = 9 + Math.floor(rnd() * 8);
      const bh = 40 + Math.floor(rnd() * 18);
      kotak(ctx, bx, ty + 62 - bh, bw, bh, WARNA_BUKU[Math.floor(rnd() * WARNA_BUKU.length)]);
      kotak(ctx, bx, ty + 62 - bh, bw, 5, "rgba(255,255,255,.35)");
      bx += bw + 2;
    }
    kotak(ctx, x + 4, ty + 62, w - 8, 7, tema.kayu);
  }
}

function lukisPanel(ctx, ox, oy, tema, beda, waktu) {
  ctx.save();
  ctx.translate(ox, oy);
  ctx.beginPath();
  ctx.rect(0, 0, 600, 560);
  ctx.clip();

  // Dinding dan lantai papan.
  const grad = ctx.createLinearGradient(0, 0, 0, 560);
  grad.addColorStop(0, tema.dinding);
  grad.addColorStop(0.72, tema.dinding2);
  grad.addColorStop(0.721, tema.lantai);
  grad.addColorStop(1, tema.lantai);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 600, 560);
  ctx.strokeStyle = "rgba(0,0,0,.18)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 412 + i * 22);
    ctx.lineTo(600, 412 + i * 22);
    ctx.stroke();
  }
  // Karpet tengah.
  ctx.fillStyle = tema.aksen;
  ctx.beginPath();
  ctx.ellipse(300, 505, 215, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = tema.cahaya;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(300, 505, 188, 32, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Rak buku kiri dan kanan.
  rakBuku(ctx, tema, 8, 196, 128, 12345);
  rakBuku(ctx, tema, 464, 196, 128, 67890);

  // Balok langit-langit.
  kotak(ctx, 0, 108, 600, 14, tema.kayu);

  // Spanduk bendera segitiga (beda: hilang).
  if (!beda.has("spanduk")) {
    garis(ctx, 110, 34, 282, 58, tema.kayu, 3);
    for (let i = 0; i < 6; i++) {
      const fx = 122 + i * 27;
      const fy = 37 + i * 3.4;
      ctx.fillStyle = WARNA_BUKU[i % WARNA_BUKU.length];
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + 22, fy + 3);
      ctx.lineTo(fx + 11, fy + 30);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Jam dinding (beda: jarum menunjukkan jam lain + warna muka).
  lingkaran(ctx, 300, 74, 34, tema.kayu);
  lingkaran(ctx, 300, 74, 28, beda.has("jam") ? "#f7d774" : "#fdf6e0");
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    lingkaran(ctx, 300 + Math.sin(a) * 22, 74 - Math.cos(a) * 22, 2.2, "#4a3524");
  }
  const jamSudut = beda.has("jam") ? 4.6 : 1.1;
  garis(ctx, 300, 74, 300 + Math.sin(jamSudut) * 15, 74 - Math.cos(jamSudut) * 15, "#33241a", 5);
  garis(ctx, 300, 74, 300 + Math.sin(jamSudut + 2.2) * 22, 74 - Math.cos(jamSudut + 2.2) * 22, "#33241a", 3.5);
  lingkaran(ctx, 300, 74, 4, tema.aksen);

  // Burung hantu di balok (beda: hilang).
  if (!beda.has("hantu")) {
    ctx.fillStyle = "#7a5230";
    ctx.beginPath();
    ctx.ellipse(404, 88, 17, 21, 0, 0, Math.PI * 2);
    ctx.fill();
    lingkaran(ctx, 397, 80, 7, "#f2e4c4");
    lingkaran(ctx, 411, 80, 7, "#f2e4c4");
    lingkaran(ctx, 397, 80, 3.2, "#241a12");
    lingkaran(ctx, 411, 80, 3.2, "#241a12");
    ctx.fillStyle = "#e09a26";
    ctx.beginPath();
    ctx.moveTo(399, 88);
    ctx.lineTo(409, 88);
    ctx.lineTo(404, 95);
    ctx.closePath();
    ctx.fill();
    garis(ctx, 390, 66, 396, 74, "#7a5230", 5);
    garis(ctx, 418, 66, 412, 74, "#7a5230", 5);
  }

  // Jendela lengkung (beda: gelap/tertutup tirai).
  ctx.fillStyle = tema.kayu;
  ctx.beginPath();
  ctx.moveTo(58, 196);
  ctx.lineTo(58, 128);
  ctx.arc(96, 128, 38, Math.PI, 0);
  ctx.lineTo(134, 196);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = beda.has("jendela") ? "#5a4a68" : tema.cahaya;
  ctx.beginPath();
  ctx.moveTo(66, 190);
  ctx.lineTo(66, 130);
  ctx.arc(96, 130, 30, Math.PI, 0);
  ctx.lineTo(126, 190);
  ctx.closePath();
  ctx.fill();
  if (beda.has("jendela")) {
    kotak(ctx, 66, 104, 26, 86, tema.aksen);
    kotak(ctx, 100, 104, 26, 86, tema.aksen);
  } else {
    lingkaran(ctx, 112, 122, 11, "#f7b731");
    garis(ctx, 96, 102, 96, 190, tema.kayu, 4);
    garis(ctx, 66, 152, 126, 152, tema.kayu, 4);
  }

  // Papan nama (beda: tulisan berubah).
  kotak(ctx, 196, 126, 208, 48, tema.kayu);
  kotak(ctx, 202, 132, 196, 36, tema.gelap ? "#2c2138" : "#fdf3d8");
  teks(ctx, beda.has("papan") ? "RUANG BACA" : "PERPUSTAKAAN", 300, 151, 20, tema.aksen, true);

  // Peta kota tua (beda: hilang, diganti lukisan polos).
  kotak(ctx, 462, 106, 84, 88, tema.kayu);
  kotak(ctx, 468, 112, 72, 76, "#efe0bc");
  if (beda.has("peta")) {
    lingkaran(ctx, 504, 142, 17, "#e09a26");
    garis(ctx, 480, 176, 528, 176, "#7a5230", 4);
  } else {
    ctx.strokeStyle = "#4a7a9e";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(468, 168);
    ctx.bezierCurveTo(492, 138, 508, 176, 540, 128);
    ctx.stroke();
    ctx.strokeStyle = "#b3392e";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(474, 122);
    ctx.lineTo(504, 150);
    ctx.lineTo(534, 120);
    ctx.stroke();
    ctx.setLineDash([]);
    lingkaran(ctx, 504, 150, 5, "#b3392e");
    teks(ctx, "KOTA TUA", 504, 181, 11, "#5c4326", true);
  }

  // Balon melayang (beda: hilang).
  if (!beda.has("balon")) {
    const ayun = Math.sin(waktu / 700) * 4;
    lingkaran(ctx, 356 + ayun, 196, 24, "#d63a2e");
    ctx.fillStyle = "rgba(255,255,255,.45)";
    ctx.beginPath();
    ctx.ellipse(347 + ayun, 186, 7, 11, -0.5, 0, Math.PI * 2);
    ctx.fill();
    garis(ctx, 356 + ayun, 220, 350, 262, "#6e5638", 2);
  }

  // Tangga geser (beda: bergeser ke kiri + warna lain).
  const tanggaX = beda.has("tangga") ? 404 : 448;
  const tanggaWarna = beda.has("tangga") ? "#2563a8" : "#a06a34";
  garis(ctx, tanggaX - 22, 356, tanggaX - 6, 196, tanggaWarna, 8);
  garis(ctx, tanggaX + 22, 356, tanggaX + 6, 196, tanggaWarna, 8);
  for (let i = 0; i < 6; i++) {
    const ty = 222 + i * 24;
    const geser = (356 - ty) * 0.1;
    garis(ctx, tanggaX - 22 + geser, ty, tanggaX + 22 - geser, ty, tanggaWarna, 6);
  }
  lingkaran(ctx, tanggaX - 22, 362, 8, "#33241a");
  lingkaran(ctx, tanggaX + 22, 362, 8, "#33241a");

  // Meja baca panjang.
  kotak(ctx, 120, 408, 360, 16, tema.kayu);
  kotak(ctx, 136, 424, 14, 62, tema.kayu);
  kotak(ctx, 450, 424, 14, 62, tema.kayu);
  kotak(ctx, 120, 408, 360, 5, "rgba(255,255,255,.25)");

  // Payung di sudut (beda: hilang).
  if (!beda.has("payung")) {
    ctx.fillStyle = "#2563a8";
    ctx.beginPath();
    ctx.moveTo(24, 356);
    ctx.arc(52, 356, 28, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    garis(ctx, 52, 356, 52, 404, "#33241a", 4);
    ctx.strokeStyle = "#33241a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(58, 404, 7, 0, Math.PI);
    ctx.stroke();
  }

  // Lampu baca hijau (beda: mati + kap merah).
  garis(ctx, 150, 408, 150, 372, "#33241a", 6);
  lingkaran(ctx, 150, 410, 13, "#33241a");
  ctx.fillStyle = beda.has("lampu") ? "#b3392e" : "#1e7a4f";
  ctx.beginPath();
  ctx.moveTo(124, 372);
  ctx.lineTo(176, 372);
  ctx.lineTo(164, 340);
  ctx.lineTo(136, 340);
  ctx.closePath();
  ctx.fill();
  if (!beda.has("lampu")) {
    const sinar = ctx.createRadialGradient(150, 380, 4, 150, 380, 66);
    sinar.addColorStop(0, "rgba(255,220,130,.75)");
    sinar.addColorStop(1, "rgba(255,220,130,0)");
    lingkaran(ctx, 150, 380, 66, sinar);
  }

  // Lilin (beda: padam).
  kotak(ctx, 206, 378, 16, 30, "#fdf6e0");
  kotak(ctx, 202, 406, 24, 5, "#a06a34");
  if (!beda.has("lilin")) {
    const goyang = Math.sin(waktu / 160) * 2;
    ctx.fillStyle = "#f7a731";
    ctx.beginPath();
    ctx.ellipse(214 + goyang, 364, 6, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    lingkaran(ctx, 214, 368, 3, "#ffe6a3");
  } else {
    garis(ctx, 214, 378, 220, 362, "rgba(90,90,90,.7)", 2.5);
  }

  // Buku terbuka di meja.
  ctx.fillStyle = "#fdf6e0";
  ctx.beginPath();
  ctx.moveTo(258, 408);
  ctx.quadraticCurveTo(282, 392, 306, 408);
  ctx.quadraticCurveTo(330, 392, 354, 408);
  ctx.quadraticCurveTo(330, 392, 354, 408);
  ctx.lineTo(354, 396);
  ctx.quadraticCurveTo(330, 382, 306, 396);
  ctx.quadraticCurveTo(282, 382, 258, 396);
  ctx.closePath();
  ctx.fill();
  garis(ctx, 306, 396, 306, 408, "#c9b48a", 3);

  // Teko teh (beda: hilang, diganti cangkir saja).
  if (!beda.has("teko")) {
    ctx.fillStyle = "#256d8a";
    ctx.beginPath();
    ctx.ellipse(408, 392, 24, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    garis(ctx, 430, 386, 446, 374, "#256d8a", 8);
    ctx.strokeStyle = "#256d8a";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(382, 390, 11, Math.PI * 0.5, Math.PI * 1.5);
    ctx.stroke();
    lingkaran(ctx, 408, 372, 6, "#174a5e");
  }
  kotak(ctx, 438, 396, 20, 12, "#fdf6e0");
  garis(ctx, 458, 400, 466, 402, "#fdf6e0", 4);

  // Globe (beda: benua hilang, bola biru berawan).
  garis(ctx, 512, 408, 512, 372, "#6e5638", 6);
  lingkaran(ctx, 512, 408, 16, "#6e5638");
  lingkaran(ctx, 512, 330, 36, "#3a7ca8");
  if (!beda.has("globe")) {
    ctx.fillStyle = "#3f9e57";
    ctx.beginPath(); ctx.ellipse(496, 318, 15, 10, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(526, 344, 12, 9, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(502, 350, 9, 7, 0.2, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = "rgba(255,255,255,.8)";
    ctx.beginPath(); ctx.ellipse(498, 314, 16, 7, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(524, 348, 14, 6, -0.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = "#c9a24c";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(512, 330, 42, 14, -0.5, 0, Math.PI * 2);
  ctx.stroke();

  // Kursi baca (beda: warna biru).
  const kursiWarna = beda.has("kursi") ? "#2563a8" : "#b3392e";
  kotak(ctx, 166, 452, 60, 52, kursiWarna);
  kotak(ctx, 160, 496, 72, 22, kursiWarna);
  kotak(ctx, 156, 478, 16, 40, kursiWarna);
  kotak(ctx, 220, 478, 16, 40, kursiWarna);
  kotak(ctx, 176, 462, 40, 34, "rgba(255,255,255,.22)");
  garis(ctx, 172, 518, 172, 536, "#4a3524", 6);
  garis(ctx, 220, 518, 220, 536, "#4a3524", 6);

  // Tumpukan buku (beda: jauh lebih pendek).
  const tinggiTumpuk = beda.has("tumpukan") ? 2 : 6;
  for (let i = 0; i < tinggiTumpuk; i++) {
    const bw = 64 - i * 4;
    kotak(ctx, 300 - bw / 2 + (i % 2 ? 3 : -3), 500 - i * 17, bw, 15, WARNA_BUKU[(i * 3) % WARNA_BUKU.length]);
    kotak(ctx, 300 - bw / 2 + (i % 2 ? 3 : -3), 500 - i * 17, bw, 4, "rgba(255,255,255,.35)");
  }

  // Kucing tidur (beda: hilang).
  if (!beda.has("kucing")) {
    ctx.fillStyle = "#e08a3c";
    ctx.beginPath();
    ctx.ellipse(96, 478, 34, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    lingkaran(ctx, 70, 466, 14, "#e08a3c");
    ctx.beginPath();
    ctx.moveTo(60, 456); ctx.lineTo(64, 442); ctx.lineTo(72, 454); ctx.closePath();
    ctx.moveTo(74, 454); ctx.lineTo(82, 442); ctx.lineTo(84, 456); ctx.closePath();
    ctx.fill();
    garis(ctx, 64, 468, 72, 468, "#7a4a1e", 2.5);
    ctx.strokeStyle = "#c96f28";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(126, 484, 15, Math.PI * 0.9, Math.PI * 1.9);
    ctx.stroke();
    teks(ctx, "z", 52, 440, 17, tema.gelap ? "#cfd8ff" : "#6e5638", true);
    teks(ctx, "z", 40, 424, 13, tema.gelap ? "#cfd8ff" : "#6e5638", true);
  }

  // Tanaman pot (beda: hilang).
  if (!beda.has("tanaman")) {
    ctx.fillStyle = "#b3542e";
    ctx.beginPath();
    ctx.moveTo(526, 470);
    ctx.lineTo(570, 470);
    ctx.lineTo(562, 512);
    ctx.lineTo(534, 512);
    ctx.closePath();
    ctx.fill();
    kotak(ctx, 522, 458, 52, 14, "#96431f");
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.42;
      const ujungX = 548 + Math.cos(a) * 46;
      const ujungY = 458 + Math.sin(a) * 46;
      garis(ctx, 548, 458, ujungX, ujungY, "#2e7d46", 5);
      ctx.fillStyle = "#3f9e57";
      ctx.beginPath();
      ctx.ellipse(ujungX, ujungY, 13, 7, a, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Kereta mainan (beda: hilang).
  if (!beda.has("kereta")) {
    kotak(ctx, 404, 492, 58, 20, "#b3392e");
    kotak(ctx, 440, 472, 24, 22, "#8a2a20");
    kotak(ctx, 446, 477, 12, 10, "#bfe3f2");
    kotak(ctx, 410, 474, 10, 18, "#33241a");
    kotak(ctx, 466, 496, 40, 16, "#2563a8");
    lingkaran(ctx, 418, 516, 8, "#33241a");
    lingkaran(ctx, 448, 516, 8, "#33241a");
    lingkaran(ctx, 478, 516, 8, "#33241a");
    lingkaran(ctx, 498, 516, 8, "#33241a");
    lingkaran(ctx, 412, 462, 7, "rgba(255,255,255,.75)");
    lingkaran(ctx, 402, 450, 9, "rgba(255,255,255,.6)");
  }

  ctx.restore();
  // Bingkai panel.
  ctx.strokeStyle = tema.kayu;
  ctx.lineWidth = 6;
  ctx.strokeRect(ox + 3, oy + 3, 594, 554);
}
