// Perpustakaan & Ruang Baca Kota Tua — cari perbedaan dua panel.
// 6 ronde, 49 perbedaan dari 18 jenis, 3 alat pustakawan (Q/W/E),
// pengali streak, dan jam tutup yang memotong waktu. Mouse + keyboard.
// Mode ?shot=1..4 membekukan keadaan tengah permainan untuk screenshot.

const kanvas = document.getElementById("game");
const ctx = kanvas.getContext("2d");
const parameter = new URLSearchParams(location.search);
const modeShot = parameter.get("shot");

// Geometri layar 1280x800: kepala 0..132, panel y 142..702, kaki 712..800.
const PANEL_Y = 142;
const PANEL_KIRI_X = 24;
const PANEL_KANAN_X = 656;
const PANEL_W = 600;
const PANEL_H = 560;

// Kesulitan naik tiap ronde: waktu menyusut, radius klik mengecil,
// petunjuk berkurang.
const ATURAN_RONDE = [
  { detik: 240, radius: 1.0, petunjuk: 3 },
  { detik: 220, radius: 0.95, petunjuk: 3 },
  { detik: 200, radius: 0.9, petunjuk: 3 },
  { detik: 180, radius: 0.85, petunjuk: 2 },
  { detik: 165, radius: 0.8, petunjuk: 2 },
  { detik: 150, radius: 0.75, petunjuk: 2 },
];

const ALAT = [
  { tombol: "Q", nama: "Kaca Pembesar", keterangan: "tandai 1 beda persis" },
  { tombol: "W", nama: "Lampu Baca", keterangan: "sorot 1 zona beda" },
  { tombol: "E", nama: "Lonceng Diam", keterangan: "beku 10 dtk + jam mundur" },
];

let keadaan = null;

function mulaiRonde(ronde, skorAwal) {
  const aturan = ATURAN_RONDE[ronde];
  keadaan = {
    ronde,
    beda: bedaRonde(ronde),
    ketemu: new Set(),
    skor: skorAwal,
    skorAwalRonde: skorAwal,
    sisaDetik: aturan.detik,
    petunjuk: aturan.petunjuk,
    streak: 0,
    salah: 0,
    alatTerpakai: new Set(),
    sorotan: null,
    bekuSampai: 0,
    jamTutupBerikut: 75,
    pesan: "Temukan semua perbedaan sebelum jam tutup!",
    selesai: false,
    menang: false,
    kursor: { x: 300, y: 300, panel: 0 },
    tandaSalah: null,
    terakhir: performance.now(),
  };
}

function pengali() {
  if (keadaan.streak >= 5) return 3;
  if (keadaan.streak >= 3) return 2;
  return 1;
}

function catatKetemu(beda, lewatAlat) {
  keadaan.ketemu.add(beda.id);
  keadaan.streak += 1;
  const poin = (lewatAlat ? 60 : 100) * pengali();
  keadaan.skor += poin;
  keadaan.pesan = "Ketemu: " + beda.nama + " (+" + poin + ")";
  if (keadaan.ketemu.size >= keadaan.beda.length) {
    keadaan.skor += Math.round(keadaan.sisaDetik) * 2;
    if (keadaan.ronde >= 5) {
      keadaan.selesai = true;
      keadaan.menang = true;
      keadaan.pesan = "Semua ronde tuntas sebelum perpustakaan tutup!";
    } else {
      mulaiRonde(keadaan.ronde + 1, keadaan.skor);
      keadaan.pesan = "Ronde tuntas! Bonus waktu ditambahkan. Lanjut ronde " + (keadaan.ronde + 1) + ".";
    }
  }
}

function cobaTebak(panel, px, py) {
  if (keadaan.selesai) return;
  const aturan = ATURAN_RONDE[keadaan.ronde];
  for (const beda of keadaan.beda) {
    const jarak = Math.hypot(px - beda.x, py - beda.y);
    if (jarak <= beda.r * aturan.radius) {
      if (keadaan.ketemu.has(beda.id)) {
        keadaan.pesan = "Sudah ketemu: " + beda.nama + " (netral, tanpa penalti)";
        return;
      }
      catatKetemu(beda, false);
      return;
    }
  }
  keadaan.salah += 1;
  keadaan.streak = 0;
  keadaan.skor = Math.max(0, keadaan.skor - 25);
  keadaan.tandaSalah = { panel, x: px, y: py, sampai: performance.now() + 700 };
  keadaan.pesan = "Bukan di situ. Skor -25, streak putus.";
}

function pakaiAlat(tombol) {
  if (keadaan.selesai || keadaan.alatTerpakai.has(tombol)) return;
  const belum = keadaan.beda.filter((b) => !keadaan.ketemu.has(b.id));
  if (!belum.length) return;
  keadaan.alatTerpakai.add(tombol);
  if (tombol === "Q") {
    catatKetemu(belum[0], true);
    keadaan.pesan = "Kaca Pembesar menandai: " + belum[0].nama;
  } else if (tombol === "W") {
    const target = belum[belum.length - 1];
    keadaan.sorotan = { x: target.x, y: target.y, sampai: performance.now() + 4000 };
    keadaan.pesan = "Lampu Baca menyorot satu zona selama 4 detik.";
  } else if (tombol === "E") {
    keadaan.bekuSampai = performance.now() + 10000;
    keadaan.jamTutupBerikut += 10;
    keadaan.pesan = "Lonceng Diam: waktu beku 10 detik, jam tutup mundur.";
  }
}

function pakaiPetunjuk() {
  if (keadaan.selesai || keadaan.petunjuk <= 0) return;
  const belum = keadaan.beda.filter((b) => !keadaan.ketemu.has(b.id));
  if (!belum.length) return;
  keadaan.petunjuk -= 1;
  keadaan.sorotan = { x: belum[0].x, y: belum[0].y, sampai: performance.now() + 2500 };
  keadaan.pesan = "Petunjuk: perhatikan lingkaran berdenyut.";
}

function perbaruiWaktu(sekarang) {
  const selisih = Math.min(0.1, (sekarang - keadaan.terakhir) / 1000);
  keadaan.terakhir = sekarang;
  if (keadaan.selesai || modeShot) return;
  if (sekarang < keadaan.bekuSampai) return;
  keadaan.sisaDetik -= selisih;
  keadaan.jamTutupBerikut -= selisih;
  if (keadaan.jamTutupBerikut <= 0) {
    keadaan.jamTutupBerikut = 75;
    keadaan.sisaDetik -= 10;
    keadaan.pesan = "Jam tutup berdentang: waktu terpotong 10 detik!";
  }
  if (keadaan.sisaDetik <= 0) {
    keadaan.sisaDetik = 0;
    keadaan.selesai = true;
    keadaan.menang = false;
    keadaan.pesan = "Perpustakaan tutup. Tekan R untuk mencoba ronde ini lagi.";
  }
}

function formatWaktu(detik) {
  const total = Math.max(0, Math.ceil(detik));
  return Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
}

function gambarKepala(tema) {
  kotak(ctx, 0, 0, 1280, 800, tema.gelap ? "#1d1a2e" : "#f3e7cd");
  teks(ctx, "Perpustakaan & Ruang Baca Kota Tua", 640, 34, 40, tema.gelap ? "#ffe6a3" : "#5c3820", true);
  teks(ctx, "6 Ronde • 49 Perbedaan • 18 Jenis Beda • 3 Alat Pustakawan • Jam Tutup", 640, 72, 21, tema.aksen, true);

  const butir = [
    "Ronde " + (keadaan.ronde + 1) + "/6 — " + tema.nama,
    "Ketemu " + keadaan.ketemu.size + "/" + keadaan.beda.length,
    "Skor " + keadaan.skor,
    "Waktu " + formatWaktu(keadaan.sisaDetik),
    "Streak x" + pengali(),
    "Petunjuk (H) " + keadaan.petunjuk,
  ];
  butir.forEach((isi, i) => {
    const x = 118 + i * 208;
    kotak(ctx, x - 96, 92, 192, 34, tema.gelap ? "#2c2745" : "#fff8e6");
    ctx.strokeStyle = tema.kayu;
    ctx.lineWidth = 2;
    ctx.strokeRect(x - 96, 92, 192, 34);
    teks(ctx, isi, x, 110, i === 0 ? 14 : 16, tema.gelap ? "#f2e8ff" : "#4a3524", true);
  });
}

function gambarPenanda(sekarang) {
  for (const beda of keadaan.beda) {
    if (!keadaan.ketemu.has(beda.id)) continue;
    for (const ox of [PANEL_KIRI_X, PANEL_KANAN_X]) {
      ctx.strokeStyle = "#1e9e57";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(ox + beda.x, PANEL_Y + beda.y, beda.r * 0.82, 0, Math.PI * 2);
      ctx.stroke();
      lingkaran(ctx, ox + beda.x + beda.r * 0.62, PANEL_Y + beda.y - beda.r * 0.62, 13, "#1e9e57");
      teks(ctx, "✓", ox + beda.x + beda.r * 0.62, PANEL_Y + beda.y - beda.r * 0.62, 17, "#ffffff", true);
    }
  }
  if (keadaan.sorotan && sekarang < keadaan.sorotan.sampai) {
    const denyut = 52 + Math.sin(sekarang / 180) * 8;
    for (const ox of [PANEL_KIRI_X, PANEL_KANAN_X]) {
      ctx.strokeStyle = "#f7b731";
      ctx.lineWidth = 6;
      ctx.setLineDash([12, 8]);
      ctx.beginPath();
      ctx.arc(ox + keadaan.sorotan.x, PANEL_Y + keadaan.sorotan.y, denyut, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  if (keadaan.tandaSalah && sekarang < keadaan.tandaSalah.sampai) {
    const ox = keadaan.tandaSalah.panel === 0 ? PANEL_KIRI_X : PANEL_KANAN_X;
    const x = ox + keadaan.tandaSalah.x;
    const y = PANEL_Y + keadaan.tandaSalah.y;
    garis(ctx, x - 16, y - 16, x + 16, y + 16, "#d63a2e", 6);
    garis(ctx, x + 16, y - 16, x - 16, y + 16, "#d63a2e", 6);
  }
  // Kursor keyboard: crosshair kuning di kedua panel.
  for (const ox of [PANEL_KIRI_X, PANEL_KANAN_X]) {
    const x = ox + keadaan.kursor.x;
    const y = PANEL_Y + keadaan.kursor.y;
    garis(ctx, x - 20, y, x - 6, y, "#ffd21f", 4);
    garis(ctx, x + 6, y, x + 20, y, "#ffd21f", 4);
    garis(ctx, x, y - 20, x, y - 6, "#ffd21f", 4);
    garis(ctx, x, y + 6, x, y + 20, "#ffd21f", 4);
    lingkaran(ctx, x, y, 3.5, "#ffd21f");
  }
}

function gambarKaki(tema, sekarang) {
  ALAT.forEach((alat, i) => {
    const x = 24 + i * 300;
    const terpakai = keadaan.alatTerpakai.has(alat.tombol);
    kotak(ctx, x, 716, 288, 46, terpakai ? "#9a8f7d" : (tema.gelap ? "#2c2745" : "#fff8e6"));
    ctx.strokeStyle = tema.kayu;
    ctx.lineWidth = 2;
    ctx.strokeRect(x, 716, 288, 46);
    teks(ctx, alat.tombol + " " + alat.nama, x + 144, 732, 19, tema.gelap && !terpakai ? "#ffe6a3" : "#4a3524", true);
    teks(ctx, terpakai ? "sudah dipakai ronde ini" : alat.keterangan, x + 144, 752, 15, tema.gelap && !terpakai ? "#cfc4e8" : "#6e5638", false);
  });
  const beku = sekarang < keadaan.bekuSampai;
  kotak(ctx, 924, 716, 332, 46, beku ? "#2563a8" : (tema.gelap ? "#2c2745" : "#fff8e6"));
  ctx.strokeStyle = tema.kayu;
  ctx.strokeRect(924, 716, 332, 46);
  teks(ctx, beku ? "WAKTU BEKU" : "Jam tutup memotong 10 dtk tiap 75 dtk", 1090, 739, 17, beku ? "#ffffff" : (tema.gelap ? "#f2e8ff" : "#4a3524"), true);
  teks(ctx, keadaan.pesan, 640, 784, 19, tema.gelap ? "#ffe6a3" : "#5c3820", true);
}

function gambarAkhir(tema) {
  if (!keadaan.selesai) return;
  kotak(ctx, 340, 300, 600, 200, "rgba(29,24,18,.92)");
  ctx.strokeStyle = tema.aksen;
  ctx.lineWidth = 4;
  ctx.strokeRect(340, 300, 600, 200);
  teks(ctx, keadaan.menang ? "PERPUSTAKAAN TUNTAS!" : "JAM TUTUP BERDENTANG", 640, 356, 38, "#ffe6a3", true);
  teks(ctx, "Skor akhir " + keadaan.skor + " • Salah klik " + keadaan.salah, 640, 404, 24, "#fdf6e0", false);
  teks(ctx, keadaan.menang ? "Tekan R untuk bermain lagi dari ronde 1" : "Tekan R untuk mengulang ronde ini", 640, 446, 20, "#fdf6e0", false);
}

function bingkai(sekarang) {
  perbaruiWaktu(sekarang);
  const tema = TEMA_RONDE[keadaan.ronde];
  gambarKepala(tema);
  const himpunanBeda = new Set(keadaan.beda.map((b) => b.id));
  lukisPanel(ctx, PANEL_KIRI_X, PANEL_Y, tema, new Set(), sekarang);
  lukisPanel(ctx, PANEL_KANAN_X, PANEL_Y, tema, himpunanBeda, sekarang);
  teks(ctx, "A", PANEL_KIRI_X + 30, PANEL_Y + 30, 30, "#ffffff", true);
  teks(ctx, "B", PANEL_KANAN_X + 30, PANEL_Y + 30, 30, "#ffffff", true);
  gambarPenanda(sekarang);
  gambarKaki(tema, sekarang);
  gambarAkhir(tema);
  requestAnimationFrame(bingkai);
}

kanvas.addEventListener("click", (peristiwa) => {
  const rect = kanvas.getBoundingClientRect();
  const x = (peristiwa.clientX - rect.left) * (1280 / rect.width);
  const y = (peristiwa.clientY - rect.top) * (800 / rect.height);
  const panel = x >= PANEL_KANAN_X ? 1 : 0;
  const ox = panel === 1 ? PANEL_KANAN_X : PANEL_KIRI_X;
  const px = x - ox;
  const py = y - PANEL_Y;
  if (px < 0 || px > PANEL_W || py < 0 || py > PANEL_H) return;
  keadaan.kursor = { x: px, y: py, panel };
  cobaTebak(panel, px, py);
});

document.addEventListener("keydown", (peristiwa) => {
  const tombol = peristiwa.key.toLowerCase();
  const langkah = peristiwa.shiftKey ? 4 : 18;
  const gerak = {
    arrowleft: [-langkah, 0], a: [-langkah, 0],
    arrowright: [langkah, 0], d: [langkah, 0],
    arrowup: [0, -langkah], w: null,
    arrowdown: [0, langkah], s: [0, langkah],
  };
  // W adalah alat Lampu Baca; gerak atas memakai panah saja.
  if (tombol === "w") { pakaiAlat("W"); return; }
  if (gerak[tombol]) {
    keadaan.kursor.x = Math.max(0, Math.min(PANEL_W, keadaan.kursor.x + gerak[tombol][0]));
    keadaan.kursor.y = Math.max(0, Math.min(PANEL_H, keadaan.kursor.y + gerak[tombol][1]));
    peristiwa.preventDefault();
    return;
  }
  if (tombol === "enter" || tombol === " ") {
    cobaTebak(keadaan.kursor.panel, keadaan.kursor.x, keadaan.kursor.y);
    peristiwa.preventDefault();
  } else if (tombol === "q" || tombol === "e") {
    pakaiAlat(tombol.toUpperCase());
  } else if (tombol === "h") {
    pakaiPetunjuk();
  } else if (tombol === "r") {
    // Ulang ronde mengembalikan skor awal ronde: anti-farming.
    if (keadaan.menang) mulaiRonde(0, 0);
    else mulaiRonde(keadaan.ronde, keadaan.skorAwalRonde);
  }
});

// Keadaan beku untuk screenshot: ronde berbeda, sebagian sudah ketemu,
// kursor dan sorotan terlihat, tanpa timer berjalan.
function siapkanShot(nomor) {
  const rondeShot = [0, 3, 5, 1][nomor - 1] || 0;
  mulaiRonde(rondeShot, 1200 + nomor * 350);
  const jumlahKetemu = [2, 4, 5, 3][nomor - 1] || 2;
  for (let i = 0; i < jumlahKetemu; i++) keadaan.ketemu.add(keadaan.beda[i].id);
  keadaan.streak = 4;
  keadaan.sisaDetik = ATURAN_RONDE[rondeShot].detik - 47;
  keadaan.kursor = { x: 408, y: 392, panel: 0 };
  const belum = keadaan.beda.filter((b) => !keadaan.ketemu.has(b.id));
  if (belum.length) keadaan.sorotan = { x: belum[0].x, y: belum[0].y, sampai: performance.now() + 60000 };
  if (nomor >= 3) keadaan.alatTerpakai.add("Q");
  keadaan.pesan = "Klik beda di panel A atau B — panah/A-S-D + Enter, Q/W/E alat, H petunjuk, R ulang";
}

if (modeShot) siapkanShot(parseInt(modeShot, 10) || 1);
else mulaiRonde(0, 0);
requestAnimationFrame(bingkai);
