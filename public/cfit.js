/* CFIT Skala 3 (Cattell), Bentuk A dan B: 4 subtes, 50 soal bergambar.
   Kunci jawaban TIDAK ada di berkas ini: skor dihitung di server (app/Support/CfitKey.php). */
(function () {
"use strict";
const e = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* Subtes: jumlah butir, pilihan, waktu (detik). Waktu mengikuti pelaksanaan baku CFIT Skala 3. */
const SUBS = [
  { k: "s1", n: "Subtes 1: Seri", d: "Penalaran urutan", n_items: 13, opts: "abcdef", pick: 1, sec: 180,
    ins: "Pada setiap soal terdapat tiga kotak gambar yang berurutan menurut aturan tertentu, dan satu kotak kosong (garis putus-putus). Pilih <b>satu</b> gambar (a sampai f) yang tepat untuk mengisi kotak kosong itu.", blocks: null },
  { k: "s2", n: "Subtes 2: Klasifikasi", d: "Menemukan perbedaan", n_items: 14, opts: "abcde", pick: 2, sec: 240,
    ins: "Pada setiap soal terdapat lima gambar (a sampai e). Tiga di antaranya mempunyai kesamaan, sedangkan dua lainnya berbeda dari yang lain. Pilih <b>dua</b> gambar yang berbeda itu.",
    blocks: { A: [[1, 6], [7, 10], [11, 14]], B: [[1, 6], [7, 11], [12, 14]] } },
  { k: "s3", n: "Subtes 3: Matriks", d: "Penalaran susunan", n_items: 13, opts: "abcdef", pick: 1, sec: 180,
    ins: "Pada setiap soal terdapat susunan kotak gambar dengan satu kotak kosong. Pilih <b>satu</b> gambar (a sampai f) yang tepat melengkapi kotak kosong sesuai aturan susunan tersebut.",
    blocks: { A: [[1, 5], [6, 10], [11, 13]], B: [[1, 5], [6, 10], [11, 13]] } },
  { k: "s4", n: "Subtes 4: Kondisi", d: "Hubungan ruang", n_items: 10, opts: "abcde", pick: 1, sec: 150,
    ins: "Pada setiap soal terdapat satu kotak contoh berisi beberapa gambar dan sebuah titik. Pilih <b>satu</b> gambar (a sampai e) tempat sebuah titik dapat diletakkan dengan syarat yang sama seperti pada kotak contoh.",
    blocks: { A: [[1, 5], [6, 10]], B: [[1, 5], [6, 10]] } }
];
const mmss = s => Math.floor(s / 60) + " menit" + (s % 60 ? " " + (s % 60) + " detik" : "");

let F = "A", st = null, si = 0, steps = [], tleft = 0;

function fresh() { return { A: { s1: Array(13).fill(""), s2: Array(14).fill(""), s3: Array(13).fill(""), s4: Array(10).fill("") } }; }
function begin(form) {
  F = form; st = fresh(); si = 0; t0 = Date.now(); clearInterval(tk);
  steps = [];
  SUBS.forEach((s, i) => { steps.push({ t: "ins", i }); steps.push({ t: "test", i }); });
  draw();
}
function next() { clearInterval(tk); si++; if (si >= steps.length) return finish(false); draw(); }
const pad = n => String(n).padStart(2, "0");
const answered = k => st.A[k].filter(x => x !== "").length;

function startTimer(sec) {
  clearInterval(tk); tleft = sec;
  tk = setInterval(() => {
    tleft--;
    const el = document.getElementById("cfm");
    if (el) el.textContent = fmt(Math.max(tleft, 0));
    if (tleft <= 0) { clearInterval(tk); next(); }
  }, 1000);
}

function insPage(i) {
  const s = SUBS[i];
  const ex = `<details style="margin:8px 0"><summary class="m">Lihat contoh gambar</summary><img src="/cfit/${F}_ex${i + 1}.png" alt="Contoh subtes ${i + 1}" style="max-width:100%;height:auto;margin-top:8px"></details>`;
  V.innerHTML = `<div class="c"><div class="row m"><span>CFIT Skala 3 Bentuk ${F}</span><span>${i + 1} dari 4</span></div><h3>${e(s.n)}</h3><p>${s.ins}</p>${ex}<p class="m">Jumlah soal: ${s.n_items}. Waktu: ${mmss(s.sec)}. Waktu berjalan setelah tombol Mulai ditekan dan tidak dapat dijeda. Bagian yang sudah selesai tidak dapat dibuka kembali.</p><div class="row"><span></span><button id="cf_go">Mulai subtes ${i + 1}</button></div></div>`;
  document.getElementById("cf_go").onclick = () => { si++; draw(); };
  window.scrollTo(0, 0);
}

function rowFor(i, s, no) {
  const v = st.A[s.k][no - 1];
  const sel = s.pick === 2 ? v.split("") : [v];
  return `<div class="ln" data-row="${no}"><span><b>${no}.</b></span><span style="flex:none">${[...s.opts].map(c => `<button class="s ra ${sel.includes(c) ? "on" : ""}" data-k="${s.k}" data-n="${no}" data-c="${c}" style="padding:8px 14px;margin:2px">${c}</button>`).join("")}</span></div>`;
}

function testPage(i) {
  const s = SUBS[i]; let b = "";
  if (!s.blocks) {
    for (let no = 1; no <= s.n_items; no++) b += `<div class="pr"><div><img src="/cfit/${F}_s1_${pad(no)}.png" alt="Soal ${no}" style="max-width:100%;height:auto;display:block;margin:4px 0"></div><div>${rowFor(i, s, no).replace('<div class="ln"', '<div class="ln" style="border:0;padding:0"')}</div></div>`;
  } else {
    s.blocks[F].forEach(([a, z]) => {
      b += `<div class="pr"><img src="/cfit/${F}_${s.k}_b${pad(a)}-${pad(z)}.png" alt="Soal ${a} sampai ${z}" style="max-width:100%;height:auto;display:block;margin:4px 0">`;
      for (let no = a; no <= z; no++) b += rowFor(i, s, no);
      b += "</div>";
    });
  }
  V.innerHTML = `<div class="c"><div class="row m" style="position:sticky;top:0;background:var(--card);padding:6px 0;z-index:5"><span><b>${e(s.n)}</b></span><span class="tt" id="cfm">${fmt(s.sec)}</span><span id="cfc">${answered(s.k)} / ${s.n_items}</span></div>${s.pick === 2 ? `<p class="m">Pilih dua gambar untuk setiap soal.</p>` : ""}${b}<div class="row" style="margin-top:14px"><span class="m" id="cfw"></span><button id="cf_fin">Selesai subtes ${i + 1}</button></div></div>`;
  V.querySelectorAll("[data-c]").forEach(x => x.onclick = () => {
    const k = x.dataset.k, no = +x.dataset.n, c = x.dataset.c, cur = st.A[k][no - 1];
    if (s.pick === 1) st.A[k][no - 1] = cur === c ? "" : c;
    else {
      let a = cur.split("").filter(Boolean);
      a = a.includes(c) ? a.filter(y => y !== c) : [...a, c].slice(-2);
      st.A[k][no - 1] = a.sort().join("");
    }
    const sel = s.pick === 2 ? st.A[k][no - 1].split("") : [st.A[k][no - 1]];
    V.querySelectorAll(`[data-n="${no}"]`).forEach(y => y.classList.toggle("on", sel.includes(y.dataset.c)));
    document.getElementById("cfc").textContent = (s.pick === 2 ? st.A[k].filter(z => z.length === 2).length : answered(k)) + " / " + s.n_items;
  });
  const fin = document.getElementById("cf_fin");
  fin.onclick = () => {
    const done = s.pick === 2 ? st.A[s.k].filter(z => z.length === 2).length : answered(s.k), m = s.n_items - done;
    if (m && !fin.dataset.w) { fin.dataset.w = 1; document.getElementById("cfw").textContent = m + " soal belum dijawab. Klik lagi untuk lanjut."; return; }
    next();
  };
  window.scrollTo(0, 0);
  startTimer(s.sec);
}

function draw() { const s = steps[si]; if (s.t === "ins") insPage(s.i); else testPage(s.i); }
function rec() { const s = st || fresh(); return { A: JSON.parse(JSON.stringify(s.A)) }; }

/* ===================== HASIL ===================== */
const IQB = [[40, 69, "#e53935", "Retard."], [69, 79, "#fb8c00", "Border."], [79, 89, "#fdd835", "Low"], [89, 109, "#9ccc65", "Average"], [109, 119, "#66bb6a", "Hi Avg"], [119, 139, "#43a047", "Superior"], [139, 169, "#1e88e5", "V. Sup."], [169, 185, "#5e35b1", "Gen."]];
function iqChart(iq) {
  const x0 = 16, x1 = 504, yb = 40, h = 26, lo = 40, hi = 185, X = v => x0 + (Math.max(lo, Math.min(hi, v)) - lo) / (hi - lo) * (x1 - x0);
  let g = `<svg viewBox="0 0 520 112" width="100%" role="img" aria-label="Posisi IQ">`;
  IQB.forEach(([f, t, c, n]) => { g += `<rect x="${X(f)}" y="${yb}" width="${X(t) - X(f)}" height="${h}" fill="${c}"/><text x="${(X(f) + X(t)) / 2}" y="${yb + h + 13}" text-anchor="middle" fill="currentColor" font-size="9">${n}</text>`; });
  [40, 70, 90, 110, 120, 140, 170].forEach(v => { g += `<text x="${X(v)}" y="${yb - 4}" text-anchor="middle" fill="currentColor" font-size="9" opacity=".7">${v}</text>`; });
  g += `<path d="M${X(iq)} ${yb - 12}l-7 -12h14z" fill="#1e63c7"/><text x="${Math.min(Math.max(X(iq), 40), 480)}" y="${yb - 28}" text-anchor="middle" fill="currentColor" font-size="12" font-weight="700">IQ ${iq}</text></svg>`;
  return g;
}
function subChart(rs) {
  const lab = 170, bw = 250, H = 30;
  let g = `<svg viewBox="0 0 520 ${SUBS.length * H + 10}" width="100%" role="img" aria-label="Jawaban benar per subtes">`;
  SUBS.forEach((s, i) => {
    const v = rs[s.k], y = i * H + 4, f = v / s.n_items;
    g += `<text x="0" y="${y + 17}" fill="currentColor" font-size="11">${e(s.n)}</text><rect x="${lab}" y="${y + 3}" width="${bw}" height="18" rx="4" fill="#9aa4b2" fill-opacity=".25"/><rect x="${lab}" y="${y + 3}" width="${f * bw}" height="18" rx="4" fill="${f >= .7 ? "#43a047" : f >= .4 ? "#fdd835" : "#e53935"}"/><text x="${lab + bw + 8}" y="${y + 17}" fill="currentColor" font-size="12" font-weight="700">${v} / ${s.n_items}</text>`;
  });
  return g + "</svg>";
}
function mapGrid(ok) {
  let h = "", p = 0;
  SUBS.forEach(s => {
    h += `<p class="m" style="margin:8px 0 4px">${e(s.n)}</p><div style="display:flex;flex-wrap:wrap;gap:4px">`;
    for (let i = 0; i < s.n_items; i++, p++) h += `<div title="Soal ${i + 1}" style="width:30px;text-align:center;font-size:12px;padding:6px 0;border-radius:4px;color:#fff;background:${ok[p] ? "#43a047" : "#e53935"}">${i + 1}</div>`;
    h += "</div>";
  });
  return h + `<p class="m">Hijau = benar, merah = salah atau tidak dijawab.</p>`;
}

function body(rec) {
  const r = rec.cfit, form = String(rec.test || "").slice(-1).toUpperCase();
  if (!r) return `<div class="c"><h2>Hasil CFIT</h2><p class="m">Skor CFIT dihitung di server dan belum tersedia untuk catatan ini. Muat ulang daftar hasil atau pastikan hasil tersimpan.</p></div>`;
  const young = +rec.age > 0 && +rec.age < 16;
  const card = (t, b, c) => `<div><p class="m" style="margin:0">${t}</p><p class="tt" style="font-size:22px;margin:0">${b}</p><p class="m" style="margin:0">${c}</p></div>`;
  const best = SUBS.map(s => [s, r.rs[s.k] / s.n_items]).sort((a, b) => b[1] - a[1]);
  let h = `<div class="c"><h2>Hasil CFIT Skala 3 Bentuk ${form}</h2><div class="g">${card("Skor (jumlah benar)", r.tot + " / 50", "")}${card("IQ", r.iq, e(r.iqc))}${card("Subtes terbaik", e(best[0][0].n.replace("Subtes ", "S")), Math.round(best[0][1] * 100) + "% benar")}</div>${young ? `<p class="tt" style="color:var(--k)">Perhatian: tabel IQ pada berkas Excel berlaku untuk usia 16 tahun ke atas, sedangkan usia kandidat ${e(rec.age)} tahun. Tafsirkan dengan hati-hati.</p>` : ""}</div>`;
  h += `<div class="c"><h2>Posisi IQ</h2>${iqChart(r.iq)}<p class="m">Kategori: ${e(r.iqc)}. IQ diperoleh dari tabel konversi skor mentah (0–50) untuk usia 16 tahun ke atas pada berkas Excel CFIT.</p></div>`;
  h += `<div class="c"><h2>Jawaban benar per subtes</h2>${subChart(r.rs)}<h3>Peta jawaban</h3>${mapGrid(r.ok)}</div>`;
  h += `<div class="c"><h2>Kesimpulan otomatis</h2><p>Skor <b>${r.tot}</b> dari 50 (IQ <b>${r.iq}</b>, ${e(r.iqc)}). Subtes dengan ketepatan tertinggi: <b>${e(best[0][0].n)}</b> (${r.rs[best[0][0].k]} dari ${best[0][0].n_items}); terendah: <b>${e(best[3][0].n)}</b> (${r.rs[best[3][0].k]} dari ${best[3][0].n_items}).</p><p class="m">Kesimpulan dibuat otomatis dari skor dan perlu dilengkapi interpretasi psikolog.</p></div>`;
  return h;
}
const sum = rec => rec.cfit ? `<h3>CFIT 3${String(rec.test).slice(-1).toUpperCase()}</h3><ul><li>Skor: <b>${rec.cfit.tot}</b> / 50</li><li>IQ: <b>${rec.cfit.iq}</b> ${e(rec.cfit.iqc)}</li></ul>` : "";
const ring = rec => rec.cfit ? rec.cfit.tot + "/50 · IQ " + rec.cfit.iq : "-";
const csv = rec => rec.cfit ? [rec.cfit.tot, rec.cfit.iq, rec.cfit.iqc] : ["", "", ""];

window.CFIT = { begin, rec, body, sum, ring, csv, _t: { SUBS } };
})();
