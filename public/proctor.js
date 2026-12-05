/* Pengawasan tes (proctoring): kamera memotret berkala, deteksi pindah tab/jendela, pemblokiran salin-tempel,
   klik kanan dan pintasan pencarian jawaban, serta bagian "Pemantauan Tes" pada laporan.
   Catatan jujur: ini deteksi dan pencegahan "sebisanya" di browser. Peserta tetap bisa memakai perangkat lain
   (misalnya HP kedua); karena itu foto kamera dan catatan kejadian disimpan sebagai bukti bagi penilai. */
(function () {
"use strict";
const e = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const S = { mode: 1, ok: false, stream: null, video: null, armed: false, psid: "", test: "", t0: 0, tab: 0, blur: 0, act: 0, ev: [], photos: 0, timer: null, hiddenAt: 0, blurAt: 0, blurOn: false, send: null, load: null, fs: false, camOn: false };
const rid = () => { const a = new Uint8Array(12); crypto.getRandomValues(a); return [...a].map(b => b.toString(16).padStart(2, "0")).join(""); };
const mm = s => String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
const NAMA = { tab: "Berpindah tab/aplikasi", blur: "Meninggalkan jendela tes", salin: "Mencoba menyalin", tempel: "Mencoba menempel", klik: "Klik kanan", tombol: "Pintasan terlarang", layar: "Keluar layar penuh", kamera: "Kamera terputus", seret: "Menyeret teks" };

/* ---------- pengaturan dari aplikasi ---------- */
function cfg(o) { if (o.mode != null) S.mode = o.mode; if (o.send) S.send = o.send; if (o.load) S.load = o.load; }
const aktif = () => S.mode > 0;

/* ---------- peringatan ---------- */
function toast(m) {
  let t = document.getElementById("prc_toast");
  if (!t) { t = document.createElement("div"); t.id = "prc_toast"; t.className = "prc-toast no"; document.body.appendChild(t); }
  t.textContent = m; t.classList.add("on"); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove("on"), 2800);
}
function warn(msg, fsBtn) {
  const n = S.tab + S.blur;
  let o = document.getElementById("prc_warn");
  if (!o) { o = document.createElement("div"); o.id = "prc_warn"; o.className = "prc-warn no"; document.body.appendChild(o); }
  o.innerHTML = `<div class="prc-wb"><div class="prc-wi">!</div><h2>Peringatan${n ? " ke-" + n : ""}</h2><p>${e(msg)}</p><p class="m">Fokuslah pada soal. Mencari kunci jawaban, membuka tab lain, atau meminta bantuan alat apa pun tidak diperbolehkan. Setiap kejadian dan foto kamera tercatat dalam laporan untuk penilai.</p><button id="prc_ok">Saya mengerti, kembali ke soal</button></div>`;
  o.style.display = "flex";
  document.getElementById("prc_ok").onclick = () => { o.style.display = "none"; if (fsBtn || S.fs) wantFs(); };
}
function wantFs() {
  if (!S.fs || document.fullscreenElement) return;
  const d = document.documentElement; try { (d.requestFullscreen || d.webkitRequestFullscreen || (() => { })).call(d); } catch (x) { }
}

/* ---------- pencatatan ---------- */
function ev(k, d) { if (S.ev.length < 120) S.ev.push({ k, s: Math.round((Date.now() - S.t0) / 1000), d: d || 0 }); }
function snap() {
  if (!S.armed || !S.camOn || !S.send || S.photos >= 150) return;
  const v = S.video; if (!v || v.readyState < 2 || !v.videoWidth) return;
  const w = 320, h = Math.round(w * v.videoHeight / v.videoWidth) || 240, c = document.createElement("canvas");
  c.width = w; c.height = h; c.getContext("2d").drawImage(v, 0, 0, w, h);
  let img = c.toDataURL("image/jpeg", 0.6);
  if (img.length > 52000) img = c.toDataURL("image/jpeg", 0.4);
  if (img.length > 52000) return;
  S.photos++; Promise.resolve(S.send(img, S.psid, S.test)).catch(() => { });
}
function schedule() { clearTimeout(S.timer); S.timer = setTimeout(() => { snap(); schedule(); }, 50000 + Math.random() * 50000); }

function onHide() { if (!S.armed || !document.hidden) return; S.hiddenAt = Date.now(); }
function onShow() {
  if (!S.armed || document.hidden || !S.hiddenAt) return;
  const d = Math.round((Date.now() - S.hiddenAt) / 1000); S.hiddenAt = 0; S.blurOn = false;
  S.tab++; ev("tab", d); snap();
  warn(`Anda meninggalkan halaman tes (pindah tab atau aplikasi) selama ${d} detik. Kejadian ini dicatat.`);
}
document.addEventListener("visibilitychange", () => { document.hidden ? onHide() : onShow(); });
window.addEventListener("blur", () => { if (!S.armed) return; S.blurAt = Date.now(); setTimeout(() => { if (S.armed && !document.hidden && !document.hasFocus()) S.blurOn = true; }, 300); });
window.addEventListener("focus", () => {
  if (!S.armed || !S.blurOn) return; S.blurOn = false;
  const d = Math.round((Date.now() - S.blurAt) / 1000); S.blur++; ev("blur", d); snap();
  warn(`Fokus meninggalkan halaman tes selama ${d} detik (misalnya membuka jendela atau aplikasi lain). Kejadian ini dicatat.`);
});
const editable = t => !!t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
function blok(x, k, pesan) { if (!S.armed) return; x.preventDefault(); S.act++; ev(k); toast(pesan); }
document.addEventListener("copy", x => blok(x, "salin", "Menyalin dinonaktifkan selama tes. Fokus pada soal."));
document.addEventListener("cut", x => blok(x, "salin", "Menyalin dinonaktifkan selama tes. Fokus pada soal."));
document.addEventListener("paste", x => blok(x, "tempel", "Menempel dinonaktifkan selama tes. Kerjakan dengan jawaban Anda sendiri."));
document.addEventListener("contextmenu", x => blok(x, "klik", "Klik kanan dinonaktifkan selama tes."));
document.addEventListener("dragstart", x => blok(x, "seret", "Menyeret teks dinonaktifkan selama tes."));
document.addEventListener("keydown", x => {
  if (!S.armed) return;
  const k = (x.key || "").toLowerCase(), c = x.ctrlKey || x.metaKey;
  const bad = k === "f12" || k === "printscreen" || (c && ["c", "v", "x", "u", "s", "p"].includes(k)) || (c && k === "a" && !editable(x.target)) ||
    (c && x.shiftKey && ["i", "j", "c", "k", "e"].includes(k)) || (x.metaKey && x.altKey && ["i", "j", "c", "u"].includes(k));
  if (bad) blok(x, "tombol", "Pintasan keyboard ini dinonaktifkan selama tes. Fokus pada soal.");
});
document.addEventListener("keyup", x => {
  if (S.armed && (x.key || "").toLowerCase() === "printscreen") { try { navigator.clipboard.writeText(""); } catch (y) { } S.act++; ev("tombol"); toast("Tangkapan layar tidak diperbolehkan selama tes."); }
});
document.addEventListener("fullscreenchange", () => {
  if (!S.armed || !S.fs || document.fullscreenElement) return;
  S.act++; ev("layar"); snap(); warn("Anda keluar dari layar penuh. Tes dikerjakan dalam layar penuh agar fokus pada soal.", true);
});

/* ---------- kamera ---------- */
function box() {
  let b = document.getElementById("prc_box");
  if (!b) { b = document.createElement("div"); b.id = "prc_box"; b.className = "prc-box no"; b.innerHTML = `<video muted playsinline autoplay></video><span><i></i> Kamera aktif</span>`; document.body.appendChild(b); }
  return b;
}
async function startCam() {
  const st = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
  S.stream = st; const b = box(), v = b.querySelector("video"); v.srcObject = st; S.video = v;
  try { await v.play(); } catch (x) { }
  st.getVideoTracks().forEach(t => t.addEventListener("ended", () => {
    if (!S.armed) return; S.camOn = false; S.act++; ev("kamera"); warn("Kamera terputus atau dimatikan. Aktifkan kembali kamera lalu muat ulang halaman jika perlu. Kejadian ini dicatat.");
  }));
  S.camOn = true;
}
const kameraBisa = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia) && window.isSecureContext;

/* ---------- alur pemakaian ---------- */
function ask(next, back) {
  if (S.ok && (S.camOn || S.mode === 2 || !kameraBisa())) return next();
  const cam = S.mode === 1 && kameraBisa(), root = (typeof V !== "undefined" && V) || document.body;
  root.innerHTML = `<div class="c"><h2>Pengawasan tes</h2>
<p>Agar tes ini adil bagi semua peserta, tes dikerjakan dengan pengawasan otomatis:</p>
<ul>${cam ? "<li><b>Kamera depan</b> memotret wajah Anda secara berkala selama tes.</li>" : ""}<li>Sistem <b>mencatat bila Anda berpindah tab, jendela, atau aplikasi</b> dan menampilkan peringatan.</li><li>Menyalin, menempel, klik kanan, dan pintasan keyboard tertentu <b>dinonaktifkan</b>.</li></ul>
<p class="m">Pastikan wajah terlihat jelas dengan pencahayaan cukup, tutup tab dan aplikasi lain, lalu tetap di halaman ini sampai tes selesai. Mencari kunci jawaban atau meminta bantuan alat apa pun tidak diperbolehkan. Foto dan catatan hanya dilihat penyelenggara tes untuk memastikan tes dikerjakan sendiri, dan dihapus saat arsip hasil dihapus permanen.${S.mode === 1 && !cam ? " Kamera tidak tersedia di alamat ini (membutuhkan HTTPS), sehingga hanya pencatatan perpindahan tab yang aktif." : ""}</p>
<label style="display:flex;gap:8px;align-items:flex-start;margin:10px 0"><input type="checkbox" id="prc_c" style="width:auto;margin-top:3px"><span>Saya mengerti dan menyetujui pengawasan ini.</span></label>
<p class="tt" id="prc_er" style="color:var(--k)"></p>
<div class="row">${back ? `<button class="s" id="prc_bk">Kembali</button>` : ""}<button id="prc_go">${cam ? "Izinkan kamera dan mulai" : "Mulai tes"}</button></div></div>`;
  if (back) document.getElementById("prc_bk").onclick = back;
  document.getElementById("prc_go").onclick = async () => {
    const er = document.getElementById("prc_er");
    if (!document.getElementById("prc_c").checked) { er.textContent = "Centang persetujuan terlebih dahulu."; return; }
    if (cam) {
      try { await startCam(); } catch (x) {
        er.textContent = "Kamera tidak dapat diakses. Izinkan akses kamera pada browser (ikon gembok di kolom alamat), pastikan tidak dipakai aplikasi lain, lalu tekan tombol lagi.";
        return;
      }
    }
    S.ok = true;
    if (!matchMedia("(pointer:coarse)").matches) { S.fs = true; wantFs(); }
    next();
  };
}
function arm(test) {
  S.armed = true; S.test = test; S.psid = rid(); S.t0 = Date.now(); S.tab = S.blur = S.act = 0; S.ev = []; S.photos = 0; S.hiddenAt = 0; S.blurOn = false;
  document.documentElement.classList.add("prc-on");
  if (S.camOn) { box().style.display = "flex"; setTimeout(snap, 2500); schedule(); }
}
function disarm() {
  if (!S.armed) return null;
  S.armed = false; clearTimeout(S.timer);
  document.documentElement.classList.remove("prc-on");
  const b = document.getElementById("prc_box"); if (b) b.style.display = "none";
  const w = document.getElementById("prc_warn"); if (w) w.style.display = "none";
  return { psid: S.psid, tab: S.tab, blur: S.blur, act: S.act, ev: S.ev.slice(0, 120), cam: S.camOn ? 1 : 0 };
}
function stop() {
  disarm();
  if (S.stream) S.stream.getTracks().forEach(t => t.stop());
  S.stream = null; S.video = null; S.camOn = false; S.ok = false;
  const b = document.getElementById("prc_box"); if (b) b.remove();
  if (document.fullscreenElement) { try { document.exitFullscreen(); } catch (x) { } }
  S.fs = false;
}

/* ---------- laporan ---------- */
const hit = m => (m ? (m.tab || 0) + (m.blur || 0) : 0);
function ringkas(m) {
  const n = hit(m);
  return `<div class="prc-al ${n ? "bad" : "ok"}"><b>Deteksi Perpindahan Tab</b><br>Peserta berpindah tab/window <b>${n} kali</b> selama mengikuti tes${m.act ? `. Percobaan salin/tempel/pintasan terlarang: <b>${m.act} kali</b>` : ""}.</div>`;
}
function rincian(m) {
  if (!m.ev || !m.ev.length) return "";
  return `<details class="prc-dt"><summary>Rincian kejadian (${m.ev.length})</summary><ul>${m.ev.map(x => `<li>Menit ${mm(x.s || 0)}: ${e(NAMA[x.k] || x.k)}${x.d ? " selama " + x.d + " detik" : ""}</li>`).join("")}</ul></details>`;
}
function grid(psid, cam) {
  return `<p class="prc-gt">Foto yang Diambil</p><div class="prc-g" data-psid="${e(psid)}" data-cam="${cam ? 1 : 0}"><span class="m">${cam ? "Memuat foto..." : "Kamera tidak aktif pada sesi ini, sehingga tidak ada foto."}</span></div>`;
}
function report(rec) {
  const m = rec && rec.mon; if (!m || !m.psid) return "";
  return `<div class="c prc-r"><div class="prc-h"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#2f6fe4" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg><h2>Pemantauan Tes</h2></div>${ringkas(m)}${rincian(m)}${grid(m.psid, m.cam)}</div>`;
}
const NM = { disc: "DISC", papi: "PAPI Kostick", kraepelin: "Kraepelin", iq: "Tes Penalaran (IQ)", asesmen: "Asesmen", ist: "IST", wpt: "WPT", cfit3a: "CFIT 3A", cfit3b: "CFIT 3B", spm: "SPM", rmib: "RMIB", msdt: "MSDT" };
function reportG(recs) {
  const R = (recs || []).filter(r => r.mon && r.mon.psid);
  if (!R.length) return "";
  const tot = R.reduce((a, r) => a + hit(r.mon), 0), act = R.reduce((a, r) => a + (r.mon.act || 0), 0);
  return `<div class="c prc-r"><div class="prc-h"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#2f6fe4" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg><h2>Pemantauan Tes</h2></div>${ringkas({ tab: tot, blur: 0, act })}
${R.map(r => `<details class="prc-dt" ${hit(r.mon) || r.mon.act ? "open" : ""}><summary>${e(NM[r.test] || r.test)}: pindah tab ${hit(r.mon)} kali${r.mon.act ? ", aksi terlarang " + r.mon.act + " kali" : ""}</summary>${rincian(r.mon)}</details>`).join("")}
${R.map(r => `<h3 style="margin:12px 0 4px">${e(NM[r.test] || r.test)}</h3>${grid(r.mon.psid, r.mon.cam)}`).join("")}</div>`;
}
const fmtT = t => { try { return new Date(t * 1000).toLocaleString("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).replace(/\./g, ":").replace(" pukul", ""); } catch (x) { return ""; } };
async function hydrate(root) {
  if (!S.load) return;
  for (const g of (root || document).querySelectorAll(".prc-g[data-psid]")) {
    if (g.dataset.cam !== "1" || g.dataset.done) continue; g.dataset.done = "1";
    try {
      const j = await S.load(g.dataset.psid);
      if (!j || !j.ok || !j.photos || !j.photos.length) { g.innerHTML = `<span class="m">Tidak ada foto tersimpan untuk sesi ini.</span>`; continue; }
      g.innerHTML = j.photos.map(p => `<figure><img src="${e(p.d)}" alt="Foto pemantauan"><figcaption>${e(fmtT(p.t))}</figcaption></figure>`).join("");
    } catch (x) { g.innerHTML = `<span class="m">Foto gagal dimuat. Muat ulang halaman ini.</span>`; }
  }
}

window.PRC = { cfg, aktif, ask, arm, disarm, stop, report, reportG, hydrate, _t: { S, hit } };
})();
