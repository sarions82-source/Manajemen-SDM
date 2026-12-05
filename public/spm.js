/* SPM (Standard Progressive Matrices, Raven): 5 set (A-E) x 12 butir = 60 soal bergambar.
   Soal A1 dan A2 adalah contoh yang sudah terjawab (4 dan 5). Kunci TIDAK ada di berkas ini:
   skor dihitung di server (app/Support/SpmKey.php). */
(function () {
"use strict";
const e = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const SETS = "ABCDE";
const NAMES = []; SETS.split("").forEach(s => { for (let i = 1; i <= 12; i++) NAMES.push(s + String(i).padStart(2, "0")); });
const nopt = i => (i < 24 ? 6 : 8);
const label = i => NAMES[i][0] + Number(NAMES[i].slice(1));
const EX = { 0: "4", 1: "5" };   // contoh A1 dan A2 sudah terjawab

let A = [], idx = 2, tleft = 0, started = false;

function begin() {
  A = Array(60).fill(""); A[0] = EX[0]; A[1] = EX[1];
  idx = 2; started = false; t0 = Date.now(); clearInterval(tk);
  intro();
}
function intro() {
  V.innerHTML = `<div class="c"><h3>SPM: Standard Progressive Matrices</h3><p>Pada setiap halaman ada sebuah gambar besar yang bagian kecilnya hilang (berlubang). Di bawahnya ada beberapa gambar kecil yang diberi nomor. Pilih <b>satu</b> gambar kecil yang paling cocok untuk menutup lubang itu, sehingga gambar besar menjadi lengkap.</p><h4>Contoh (sudah terjawab)</h4><div class="g"><div><img src="/spm/SPM_A01.png" alt="Contoh A1" style="max-width:100%;height:auto"><p class="m"><b>A1:</b> jawabannya nomor <b>4</b>.</p></div><div><img src="/spm/SPM_A02.png" alt="Contoh A2" style="max-width:100%;height:auto"><p class="m"><b>A2:</b> jawabannya nomor <b>5</b>.</p></div></div><p>Perhatikan:</p><ol><li>Tiap soal hanya punya satu gambar yang tepat untuk menutup lubang.</li><li>Waktu mengerjakan <b>${T.menit} menit</b> dan terbatas. Jangan menghabiskan waktu pada satu soal. Bila sulit, lewati lalu lanjutkan; Anda dapat kembali ke soal sebelumnya selama waktu masih ada.</li><li>Soal bertahap makin sulit. Ada 5 bagian (A sampai E), tiap bagian 12 soal, dan Anda mulai dari soal A3.</li></ol><p class="m">Waktu berjalan setelah tombol Mulai ditekan dan tidak dapat dijeda.</p><div class="row"><span></span><button id="spm_go">Mulai tes</button></div></div>`;
  document.getElementById("spm_go").onclick = start;
}
function start() {
  started = true; tleft = T.menit * 60; t0 = Date.now(); clearInterval(tk);
  tk = setInterval(() => {
    tleft--;
    const el = document.getElementById("spmt"); if (el) el.textContent = fmt(Math.max(tleft, 0));
    if (tleft <= 0) { clearInterval(tk); finish(true); }
  }, 1000);
  draw();
}
const answered = () => A.slice(2).filter(x => x !== "").length;

function grid() {
  return `<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px">${NAMES.map((n, i) => i < 2 ? "" : `<button class="s ${A[i] ? "on ra" : ""}" data-j="${i}" title="${label(i)}" style="padding:5px 0;width:44px;font-size:12px;${i === idx ? "outline:2px solid var(--ac);" : ""}${A[i] ? "" : ""}">${label(i)}</button>`).join("")}</div>`;
}

function draw() {
  const k = nopt(idx), set = NAMES[idx][0];
  const last = idx === 59;
  V.innerHTML = `<div class="c"><div class="row m" style="position:sticky;top:0;background:var(--card);padding:6px 0;z-index:5"><span>Soal <b>${label(idx)}</b> · ${idx + 1} dari 60</span><span class="tt" id="spmt">${fmt(Math.max(tleft, 0))}</span><span id="spmc">${answered()} / 58 dijawab</span></div><div class="bar"><i style="width:${(idx + 1) / 60 * 100}%"></i></div><div style="text-align:center"><img src="/spm/SPM_${NAMES[idx]}.png" alt="Soal ${label(idx)}" style="max-width:100%;max-height:74vh;width:auto;height:auto;margin:8px auto;display:block"></div><p class="m" style="margin:4px 0">Pilih nomor gambar yang paling cocok menutup lubang:</p><div id="spm_opts" style="display:flex;flex-wrap:wrap;gap:8px">${Array.from({ length: k }, (_, j) => `<button class="s ra ${A[idx] === String(j + 1) ? "on" : ""}" data-v="${j + 1}" style="padding:12px 0;width:${k === 6 ? "calc(16.6% - 7px)" : "calc(12.5% - 7px)"};min-width:44px;font-size:16px">${j + 1}</button>`).join("")}</div><div class="row" style="margin-top:14px"><button class="s" id="spm_pv" ${idx > 2 ? "" : "disabled"}>Sebelumnya</button><span class="m" id="spmw"></span><button id="spm_nx">${last ? "Selesai" : "Berikutnya"}</button></div><h4 style="margin-top:16px">Daftar soal</h4>${grid()}</div>`;
  V.querySelectorAll("[data-v]").forEach(b => b.onclick = () => {
    A[idx] = A[idx] === b.dataset.v ? "" : b.dataset.v;
    V.querySelectorAll("[data-v]").forEach(y => y.classList.toggle("on", y.dataset.v === A[idx]));
    document.getElementById("spmc").textContent = answered() + " / 58 dijawab";
    if (A[idx] && !last) setTimeout(() => { if (A[idx]) { idx++; draw(); } }, 220);
  });
  V.querySelectorAll("[data-j]").forEach(b => b.onclick = () => { idx = +b.dataset.j; draw(); });
  document.getElementById("spm_pv").onclick = () => { idx--; draw(); };
  const nx = document.getElementById("spm_nx");
  nx.onclick = () => {
    if (!last) { idx++; draw(); return; }
    const m = 58 - answered();
    if (m && !nx.dataset.w) { nx.dataset.w = 1; document.getElementById("spmw").textContent = m + " soal belum dijawab. Klik Selesai lagi untuk mengakhiri."; return; }
    clearInterval(tk); finish(false);
  };
  window.scrollTo(0, 0);
}
function rec() { return { A: A.slice() }; }

/* ===================== HASIL ===================== */
const IQB = [[40, 65, "#e53935", "Defective"], [65, 79, "#fb8c00", "Borderline"], [79, 90, "#fdd835", "Low"], [90, 110, "#9ccc65", "Average"], [110, 119, "#66bb6a", "Hi Avg"], [119, 127, "#43a047", "Sup."], [127, 139, "#1e88e5", "V. Sup."], [139, 160, "#5e35b1", "Genius"]];
function iqChart(iq) {
  const x0 = 16, x1 = 504, yb = 40, h = 26, lo = 40, hi = 160, X = v => x0 + (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * (x1 - x0);
  let g = `<svg viewBox="0 0 520 112" width="100%" role="img" aria-label="Posisi IQ">`;
  IQB.forEach(([f, t, c, n]) => { g += `<rect x="${X(f)}" y="${yb}" width="${X(t) - X(f)}" height="${h}" fill="${c}"/><text x="${(X(f) + X(t)) / 2}" y="${yb + h + 13}" text-anchor="middle" fill="currentColor" font-size="9">${n}</text>`; });
  [40, 65, 90, 110, 120, 140, 160].forEach(v => { g += `<text x="${X(v)}" y="${yb - 4}" text-anchor="middle" fill="currentColor" font-size="9" opacity=".7">${v}</text>`; });
  g += `<path d="M${X(iq)} ${yb - 12}l-7 -12h14z" fill="#1e63c7"/><text x="${Math.min(Math.max(X(iq), 40), 480)}" y="${yb - 28}" text-anchor="middle" fill="currentColor" font-size="12" font-weight="700">IQ ${iq}</text></svg>`;
  return g;
}
function setChart(rs) {
  const lab = 90, bw = 300, H = 28;
  let g = `<svg viewBox="0 0 520 ${5 * H + 10}" width="100%" role="img" aria-label="Jawaban benar per set">`;
  SETS.split("").forEach((s, i) => {
    const v = rs[s], y = i * H + 4, f = v / 12;
    g += `<text x="0" y="${y + 16}" fill="currentColor" font-size="12" font-weight="700">Set ${s}</text><rect x="${lab}" y="${y + 3}" width="${bw}" height="17" rx="4" fill="#9aa4b2" fill-opacity=".25"/><rect x="${lab}" y="${y + 3}" width="${f * bw}" height="17" rx="4" fill="${f >= .7 ? "#43a047" : f >= .4 ? "#fdd835" : "#e53935"}"/><text x="${lab + bw + 8}" y="${y + 16}" fill="currentColor" font-size="12" font-weight="700">${v} / 12</text>`;
  });
  return g + "</svg>";
}
function mapGrid(ok) {
  let h = "", p = 0;
  SETS.split("").forEach(s => {
    h += `<p class="m" style="margin:8px 0 4px">Set ${s}</p><div style="display:flex;flex-wrap:wrap;gap:4px">`;
    for (let i = 0; i < 12; i++, p++) h += `<div title="${s}${i + 1}" style="width:34px;text-align:center;font-size:12px;padding:6px 0;border-radius:4px;color:#fff;background:${ok[p] ? "#43a047" : "#e53935"}">${s}${i + 1}</div>`;
    h += "</div>";
  });
  return h + `<p class="m">Hijau = benar, merah = salah atau tidak dijawab. A1 dan A2 adalah contoh yang sudah terjawab dan dihitung benar.</p>`;
}
function body(rec) {
  const r = rec.spm;
  if (!r) return `<div class="c"><h2>Hasil SPM</h2><p class="m">Skor SPM dihitung di server dan belum tersedia untuk catatan ini. Muat ulang daftar hasil atau pastikan hasil tersimpan.</p></div>`;
  const card = (t, b, c) => `<div><p class="m" style="margin:0">${t}</p><p class="tt" style="font-size:22px;margin:0">${b}</p><p class="m" style="margin:0">${c}</p></div>`;
  const sets = SETS.split("").map(s => [s, r.rs[s]]), best = sets.slice().sort((a, b) => b[1] - a[1]);
  let h = `<div class="c"><h2>Hasil SPM</h2><div class="g">${card("Skor (jumlah benar)", r.tot + " / 60", "termasuk contoh A1 dan A2")}${card("IQ", r.iq, e(r.iqc))}${card("Set terbaik", "Set " + best[0][0], best[0][1] + " dari 12 benar")}</div></div>`;
  h += `<div class="c"><h2>Posisi IQ</h2>${iqChart(r.iq)}<p class="m">Kategori: ${e(r.iqc)}. IQ diperoleh dari tabel konversi skor mentah (2–60) pada berkas Excel SPM.</p></div>`;
  h += `<div class="c"><h2>Jawaban benar per set</h2>${setChart(r.rs)}<p class="m">Soal makin sulit dari set A ke E, jadi penurunan bertahap itu wajar.</p><h3>Peta jawaban</h3>${mapGrid(r.ok)}</div>`;
  h += `<div class="c"><h2>Kesimpulan otomatis</h2><p>Skor <b>${r.tot}</b> dari 60 (IQ <b>${r.iq}</b>, ${e(r.iqc)}). Set dengan jawaban benar terbanyak: <b>Set ${best[0][0]}</b> (${best[0][1]} dari 12); paling sedikit: <b>Set ${best[4][0]}</b> (${best[4][1]} dari 12).</p><p class="m">Kesimpulan dibuat otomatis dari skor dan perlu dilengkapi interpretasi psikolog.</p></div>`;
  return h;
}
const sum = rec => rec.spm ? `<h3>SPM</h3><ul><li>Skor: <b>${rec.spm.tot}</b> / 60</li><li>IQ: <b>${rec.spm.iq}</b> ${e(rec.spm.iqc)}</li></ul>` : "";
const ring = rec => rec.spm ? rec.spm.tot + "/60 · IQ " + rec.spm.iq : "-";
const csv = rec => rec.spm ? [rec.spm.tot, rec.spm.iq, rec.spm.iqc] : ["", "", ""];

window.SPM = { begin, rec, body, sum, ring, csv, _t: { NAMES } };
})();
