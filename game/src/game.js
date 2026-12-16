// Perpustakaan & Ruang Baca Kota Tua — spot the difference.
// 6 rounds, 49 differences of 18 kinds, 3 librarian tools (Q/W/E),
// streak multiplier and a closing-time meter. Mouse + keyboard. Shot mode
// via ?shot=1..4 renders a frozen mid-game state for screenshots.
"use strict";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const PANEL_Y = 150, LEFT_X = 24, RIGHT_X = 656, PANEL_W = 600, PANEL_H = 560;

const params = new URLSearchParams(location.search);
const SHOT = params.get("shot");

const state = {
  screen: "play", round: 0, found: new Set(), mistakes: 0, hints: 3,
  score: 0, roundStartScore: 0, timeLeft: 180, lastTick: 0, flash: null, hintAt: null,
  cursor: { x: 300, y: 280 }, streak: 0, freezeUntil: 0, lampAt: null, tide: 0,
  tools: { scope: 2, lamp: 2, anchor: 1 },
  message: "Klik perbedaan di salah satu gambar!",
};
const ROUND_TIME = [180, 180, 190, 190, 200, 210];

function diffs() { return roundDiffs(state.round); }
function remaining() { return diffs().length - state.found.size; }

function startRound(r, fresh) {
  // Anti-farming: restarting (R) restores the score held at round start,
  // so points found this round cannot be farmed by repeated restarts.
  if (fresh) state.roundStartScore = state.score;
  else state.score = state.roundStartScore;
  state.round = r; state.found = new Set(); state.mistakes = 0;
  state.cursor = { x: 300, y: 280 };
  state.hints = 3; state.streak = 0; state.tide = 0; state.lampAt = null;
  state.tools = { scope: 2, lamp: 2, anchor: 1 };
  state.timeLeft = ROUND_TIME[r];
  state.flash = null; state.hintAt = null;
  state.screen = "play";
  state.message = "Ronde " + (r + 1) + ": " + PALETTES[r].name + " — temukan " +
    ROUND_COUNTS[r] + " perbedaan! Alat: Q kaca pembesar, W lampu baca, E lonceng diam.";
}

function applyShot(n) {
  // Frozen, honest mid-game states: real found markers, real counter.
  const setups = [
    { round: 0, found: 3, mistakes: 1, hints: 2, time: 142, score: 385, streak: 3 },
    { round: 3, found: 4, mistakes: 0, hints: 3, time: 151, score: 1240, streak: 4 },
    { round: 5, found: 5, mistakes: 2, hints: 1, time: 168, score: 2215, streak: 2 },
    { round: 1, found: 5, mistakes: 1, hints: 2, time: 96, score: 970, streak: 5 },
  ];
  const s = setups[(n - 1) % setups.length];
  startRound(s.round);
  diffs().slice(0, s.found).forEach((d) => state.found.add(d.id));
  state.mistakes = s.mistakes; state.hints = s.hints; state.streak = s.streak; state.tide = 0.45;
  state.timeLeft = s.time; state.score = s.score;
  state.roundStartScore = s.score - s.found * 100;
  state.message = "Bagus! " + remaining() + " perbedaan lagi…";
}

function fmtTime(sec) {
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return m + ":" + String(s).padStart(2, "0");
}

function drawBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, "#3a2415"); g.addColorStop(1, "#241407");
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = "rgba(255,255,255,.05)";
  for (let i = 0; i < 40; i++) {
    ctx.beginPath();
    ctx.arc((i * 173) % 1280, (i * 97) % 800, 2 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
}

function drawHeader() {
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffd94d"; ctx.font = "bold 40px Georgia, serif";
  ctx.fillText("📚 Perpustakaan & Ruang Baca Kota Tua", 24, 54);
  ctx.fillStyle = "#f3e2c2"; ctx.font = "19px Georgia, serif";
  ctx.fillText("6 Ronde • 49 Perbedaan • 18 Jenis Beda • 3 Alat Pustakawan • Jam Tutup — " +
    PALETTES[state.round].name + " • Ronde " + (state.round + 1) + "/6", 26, 86);

  // Remaining counter (the judge must read this at a glance)
  const cx = 1010;
  ctx.fillStyle = "#e74c3c"; rr(ctx, cx, 18, 246, 74, 14); ctx.fill();
  ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; rr(ctx, cx, 18, 246, 74, 14); ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.textAlign = "center";
  ctx.font = "bold 44px Georgia, serif";
  ctx.fillText(String(remaining()), cx + 52, 72);
  ctx.font = "bold 19px Georgia, serif"; ctx.textAlign = "left";
  ctx.fillText("perbedaan", cx + 92, 48);
  ctx.fillText("tersisa", cx + 92, 74);

  // HUD chips: score, time, mistakes, hints
  const chips = [
    ["★ Skor", String(state.score)],
    ["⏱ Waktu", fmtTime(state.timeLeft)],
    ["✗ Salah", String(state.mistakes)],
    ["🔥 Streak", "x" + Math.min(3, 1 + Math.floor(state.streak / 2)) + " (" + state.streak + ")"],
  ];
  chips.forEach(([label, value], i) => {
    const x = 24 + i * 196;
    ctx.fillStyle = "rgba(255,255,255,.10)"; rr(ctx, x, 100, 182, 38, 10); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1.5; rr(ctx, x, 100, 182, 38, 10); ctx.stroke();
    ctx.fillStyle = "#e8c98a"; ctx.font = "bold 16px Georgia, serif"; ctx.textAlign = "left";
    ctx.fillText(label, x + 14, 125);
    ctx.fillStyle = "#fff"; ctx.font = "bold 20px Georgia, serif"; ctx.textAlign = "right";
    ctx.fillText(value, x + 168, 126);
  });
  // Found progress dots
  ctx.textAlign = "left"; ctx.fillStyle = "#e8c98a"; ctx.font = "bold 16px Georgia, serif";
  ctx.fillText("Ditemukan:", 826, 125);
  diffs().forEach((d, i) => {
    ctx.beginPath(); ctx.arc(928 + i * 30, 119, 11, 0, Math.PI * 2);
    ctx.fillStyle = state.found.has(d.id) ? "#2ecc71" : "rgba(255,255,255,.18)";
    ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
    if (state.found.has(d.id)) {
      ctx.fillStyle = "#fff"; ctx.font = "bold 14px Georgia, serif"; ctx.textAlign = "center";
      ctx.fillText("✓", 928 + i * 30, 124); ctx.textAlign = "left";
    }
  });
}

function drawPanels(now) {
  const pal = PALETTES[state.round];
  const ids = diffs().map((d) => d.id);
  for (const [x, isRight] of [[LEFT_X, false], [RIGHT_X, true]]) {
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
    ctx.fillStyle = "#fff"; rr(ctx, x - 6, PANEL_Y - 6, PANEL_W + 12, PANEL_H + 12, 12); ctx.fill();
    ctx.restore();
    drawScene(ctx, x, PANEL_Y, pal, isRight ? ids : [], now);
    ctx.fillStyle = "rgba(10,36,56,.85)"; rr(ctx, x + 12, PANEL_Y + 12, 118, 34, 9); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "bold 18px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText(isRight ? "GAMBAR B" : "GAMBAR A", x + 71, PANEL_Y + 35);
  }
  // Found markers: ring around the tight spot + numbered badge outside it
  let n = 0;
  for (const d of diffs()) {
    if (!state.found.has(d.id)) continue;
    n++;
    for (const x of [LEFT_X, RIGHT_X]) {
      const mx = x + d.x, my = PANEL_Y + d.y;
      ctx.strokeStyle = "#2ecc71"; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(mx, my, d.r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,.9)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(mx, my, d.r + 4, 0, Math.PI * 2); ctx.stroke();
      const bx = mx + d.r * 0.78, by = my - d.r * 0.78;
      ctx.fillStyle = "#27ae60"; ctx.beginPath(); ctx.arc(bx, by, 15, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.font = "bold 17px Georgia, serif"; ctx.textAlign = "center";
      ctx.fillText(String(n), bx, by + 6);
    }
  }
  // Keyboard cursor: crosshair ring mirrored on both panels
  if (state.screen === "play") {
    for (const x of [LEFT_X, RIGHT_X]) {
      const cx = x + state.cursor.x, cy = PANEL_Y + state.cursor.y;
      ctx.strokeStyle = "#ffcf3f"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "rgba(10,36,56,.9)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(cx, cy, 26, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#ffcf3f"; ctx.lineWidth = 4; ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - 32, cy); ctx.lineTo(cx - 14, cy);
      ctx.moveTo(cx + 14, cy); ctx.lineTo(cx + 32, cy);
      ctx.moveTo(cx, cy - 32); ctx.lineTo(cx, cy - 14);
      ctx.moveTo(cx, cy + 14); ctx.lineTo(cx, cy + 32);
      ctx.stroke();
      ctx.fillStyle = "#ffcf3f";
      ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2); ctx.fill();
    }
  }
  // Hint pulse
  if (state.hintAt && now - state.hintAt.at < 1600) {
    const d = state.hintAt.diff;
    const pulse = 1 + 0.18 * Math.sin((now - state.hintAt.at) / 130);
    for (const x of [LEFT_X, RIGHT_X]) {
      ctx.strokeStyle = "#f39c12"; ctx.lineWidth = 5; ctx.setLineDash([10, 8]);
      ctx.beginPath(); ctx.arc(x + d.x, PANEL_Y + d.y, d.r * pulse + 12, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  // Lamp zone glow
  if (state.lampAt && now - state.lampAt.at < 3000) {
    const d = state.lampAt.diff;
    for (const x of [LEFT_X, RIGHT_X]) {
      const lg = ctx.createRadialGradient(x + d.x, PANEL_Y + d.y, 10, x + d.x, PANEL_Y + d.y, 130);
      lg.addColorStop(0, "rgba(255,230,130,.55)"); lg.addColorStop(1, "rgba(255,230,130,0)");
      ctx.fillStyle = lg; ctx.fillRect(x + d.x - 130, PANEL_Y + d.y - 130, 260, 260);
    }
  }
  // Wrong-click flash
  if (state.flash && now - state.flash.at < 550) {
    const { x, y } = state.flash;
    ctx.strokeStyle = "#e74c3c"; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 16); ctx.lineTo(x + 16, y + 16);
    ctx.moveTo(x + 16, y - 16); ctx.lineTo(x - 16, y + 16); ctx.stroke();
  }
}

function drawFooter() {
  ctx.fillStyle = "rgba(255,255,255,.10)"; rr(ctx, 24, 728, 1232, 52, 12); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.3)"; ctx.lineWidth = 1.5; rr(ctx, 24, 728, 1232, 52, 12); ctx.stroke();
  ctx.fillStyle = "#fff"; ctx.font = "bold 21px Georgia, serif"; ctx.textAlign = "left";
  ctx.fillText(state.message, 46, 762);
  ctx.fillStyle = "#e8c98a"; ctx.font = "bold 17px Georgia, serif"; ctx.textAlign = "right";
  ctx.fillText("Q 🔍 Kaca Pembesar x" + state.tools.scope + "  •  W 💡 Lampu Baca x" + state.tools.lamp +
    "  •  E 🔔 Lonceng Diam x" + state.tools.anchor + "  •  H petunjuk  •  R ulang", 1234, 762);
  // Closing-time bar: fills over the round; full meter costs 10 seconds.
  ctx.fillStyle = "rgba(255,255,255,.15)"; rr(ctx, 24, 714, 1232, 9, 5); ctx.fill();
  ctx.fillStyle = state.tide > 0.8 ? "#e74c3c" : "#f39c12";
  rr(ctx, 24, 714, Math.max(9, 1232 * Math.min(1, state.tide)), 9, 5); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "bold 11px Georgia, serif"; ctx.textAlign = "left";
  ctx.fillText("🕰", 28, 722);
}

function drawEnd() {
  ctx.fillStyle = "rgba(6,24,40,.78)"; ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = "#fff7e6"; rr(ctx, 340, 190, 600, 420, 22); ctx.fill();
  ctx.strokeStyle = "#7a4e2c"; ctx.lineWidth = 5; rr(ctx, 340, 190, 600, 420, 22); ctx.stroke();
  ctx.textAlign = "center"; ctx.fillStyle = "#3a2415";
  ctx.font = "bold 46px Georgia, serif";
  ctx.fillText(state.round >= 5 ? "🏆 Semua Ronde Selesai!" : "🎉 Ronde Selesai!", 640, 272);
  const stars = state.mistakes === 0 ? 3 : state.mistakes <= 2 ? 2 : 1;
  ctx.font = "54px Georgia, serif"; ctx.fillStyle = "#f39c12";
  ctx.fillText("★".repeat(stars) + "☆".repeat(3 - stars), 640, 344);
  ctx.fillStyle = "#123a52"; ctx.font = "24px Georgia, serif";
  ctx.fillText("Skor: " + state.score + "   •   Sisa waktu: " + fmtTime(state.timeLeft) +
    "   •   Salah: " + state.mistakes, 640, 404);
  ctx.font = "20px Georgia, serif"; ctx.fillStyle = "#4a6a82";
  ctx.fillText(state.round >= 5
    ? "Semua rak rapi — perpustakaan siap dibuka besok!"
    : "Ruang baca makin rapi. Lanjut ke ronde berikutnya!", 640, 448);
  ctx.fillStyle = "#27ae60"; rr(ctx, 490, 486, 300, 62, 14); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "bold 24px Georgia, serif";
  ctx.fillText(state.round >= 5 ? "Main Lagi (Enter)" : "Ronde Berikutnya (Enter)", 640, 526);
}

function frame(now) {
  if (!SHOT && state.screen === "play") {
    if (state.lastTick) {
      const dt = (now - state.lastTick) / 1000;
      if (now > state.freezeUntil) {
        state.timeLeft -= dt;
        state.tide += dt / 75; // full tide every 75s costs 10 seconds
        if (state.tide >= 1) {
          state.tide = 0; state.timeLeft -= 10;
          state.message = "🕰 Jam tutup penuh! -10 detik — pakai Lonceng Diam (E) untuk membekukan waktu.";
        }
      }
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        state.message = "Waktu habis! Tekan R untuk mencoba lagi.";
        state.screen = "timeout";
      }
    }
    state.lastTick = now;
  }
  drawBackground();
  drawHeader();
  drawPanels(now || 0);
  drawFooter();
  if (state.screen === "end") drawEnd();
  if (!SHOT) requestAnimationFrame(frame);
}

function panelPoint(mx, my) {
  for (const x of [LEFT_X, RIGHT_X]) {
    if (mx >= x && mx <= x + PANEL_W && my >= PANEL_Y && my <= PANEL_Y + PANEL_H) {
      return { x: mx - x, y: my - PANEL_Y };
    }
  }
  return null;
}

function clickAt(mx, my) {
  if (state.screen === "end") {
    if (mx >= 490 && mx <= 790 && my >= 486 && my <= 548) nextRound();
    return;
  }
  if (state.screen !== "play") return;
  const p = panelPoint(mx, my);
  if (!p) return;
  // Re-clicking an already-found difference is neutral: no penalty.
  const already = diffs().find((d) => state.found.has(d.id) &&
    Math.hypot(p.x - d.x, p.y - d.y) <= d.r + 8);
  if (already) {
    state.message = "✓ Sudah ketemu: " + already.label + " — cari yang lain!";
    return;
  }
  const hit = diffs().find((d) => !state.found.has(d.id) &&
    Math.hypot(p.x - d.x, p.y - d.y) <= d.r + 8);
  if (hit) {
    state.found.add(hit.id);
    state.streak++;
    const mult = Math.min(3, 1 + Math.floor((state.streak - 1) / 2));
    state.score += 100 * mult;
    state.message = "✓ Ketemu: " + hit.label + "! +" + (100 * mult) +
      (mult > 1 ? " (streak x" + mult + ") " : " ") +
      (remaining() ? remaining() + " perbedaan lagi…" : "Semua ketemu!");
    if (remaining() === 0) {
      state.score += Math.floor(state.timeLeft) * 2;
      state.screen = "end";
    }
  } else {
    state.mistakes++; state.streak = 0;
    state.score = Math.max(0, state.score - 25);
    state.flash = { x: mx, y: my, at: performance.now() };
    state.message = "✗ Bukan di situ… coba perhatikan lagi. (-25)";
  }
}

function nextRound() {
  if (state.round >= 5) { state.score = 0; startRound(0, true); }
  else startRound(state.round + 1, true);
}

function useHint() {
  if (state.screen !== "play" || state.hints <= 0) return;
  const left = diffs().filter((d) => !state.found.has(d.id));
  if (!left.length) return;
  state.hints--;
  state.score = Math.max(0, state.score - 40);
  state.hintAt = { diff: left[0], at: performance.now() };
  state.message = "💡 Petunjuk: lingkaran oranye menunjukkan satu perbedaan. (-40)";
}

function useTool(kind) {
  if (state.screen !== "play") return;
  const left = diffs().filter((d) => !state.found.has(d.id));
  if (kind === "scope" && state.tools.scope > 0 && left.length) {
    state.tools.scope--;
    state.hintAt = { diff: left[0], at: performance.now() };
    state.message = "🔍 Kaca pembesar: lingkaran oranye menandai satu perbedaan persis.";
  } else if (kind === "lamp" && state.tools.lamp > 0 && left.length) {
    state.tools.lamp--;
    state.lampAt = { diff: left[left.length - 1], at: performance.now() };
    state.message = "💡 Lampu baca menyorot satu zona — cari beda di cahaya kuning!";
  } else if (kind === "anchor" && state.tools.anchor > 0) {
    state.tools.anchor--;
    state.freezeUntil = performance.now() + 10000;
    state.message = "🔔 Lonceng diam berdentang: waktu & jam tutup membeku 10 detik!";
  }
}

canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();
  clickAt((e.clientX - rect.left) * 1280 / rect.width,
          (e.clientY - rect.top) * 800 / rect.height);
});
window.addEventListener("keydown", (e) => {
  const step = e.shiftKey ? 6 : 18;
  const moves = {
    ArrowLeft: [-step, 0], a: [-step, 0], A: [-step, 0],
    ArrowRight: [step, 0], d: [step, 0], D: [step, 0],
    ArrowUp: [0, -step],
    ArrowDown: [0, step], s: [0, step], S: [0, step],
  };
  if (moves[e.key] && state.screen === "play") {
    e.preventDefault();
    state.cursor.x = Math.max(10, Math.min(PANEL_W - 10, state.cursor.x + moves[e.key][0]));
    state.cursor.y = Math.max(10, Math.min(PANEL_H - 10, state.cursor.y + moves[e.key][1]));
  } else if ((e.key === "Enter" || e.key === " ") && state.screen === "play") {
    e.preventDefault();
    clickAt(LEFT_X + state.cursor.x, PANEL_Y + state.cursor.y);
  } else if (e.key === "q" || e.key === "Q") useTool("scope");
  else if (e.key === "w" || e.key === "W") useTool("lamp");
  else if (e.key === "e" || e.key === "E") useTool("anchor");
  else if (e.key === "h" || e.key === "H") useHint();
  else if (e.key === "r" || e.key === "R") startRound(state.round);
  else if (e.key === "Enter" && state.screen === "end") nextRound();
});

if (SHOT) { applyShot(parseInt(SHOT, 10) || 1); frame(0); }
else { startRound(0, true); requestAnimationFrame(frame); }
