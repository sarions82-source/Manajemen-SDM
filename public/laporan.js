/* Laporan visual (radar + kartu Interpretasi / Kekuatan / Area Pengembangan) untuk semua alat tes.
   Dipakai oleh psikotes.js lewat RPT.top(rec) dan RPT.topG(recs). Tidak mengubah skoring: hanya membaca
   hasil yang sudah dihitung (calc, papiCalc, krpCalc, iqCalc, ASES._t, rec.ist/wpt/cfit/spm). */
(function () {
"use strict";
const e = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const num = v => (isFinite(+v) ? +v : 0);

/* ---------- mesin teks ---------- */
const bd = p => (p >= 80 ? 0 : p >= 65 ? 1 : p >= 50 ? 2 : p >= 35 ? 3 : 4);
function txt(ab, kuat, dev, p) {
  const b = bd(p);
  const I = [
    `Sangat menonjol pada ${ab}; hasilnya jauh di atas rata-rata.`,
    `Baik pada ${ab}; mampu menerapkannya secara konsisten.`,
    `${cap(ab)} berada pada tingkat cukup (rata-rata).`,
    `${cap(ab)} masih di bawah rata-rata dan perlu diperkuat.`,
    `${cap(ab)} masih sangat terbatas; perlu latihan dan pendampingan terarah.`
  ][b];
  const K = b <= 1 ? kuat : b === 2 ? `Dasar ${ab} cukup stabil untuk tugas sehari-hari.` : "Belum menonjol; potensinya masih dapat dibangun lewat latihan.";
  const D = b <= 1 ? `Pertahankan, lalu tantang diri dengan ${dev} yang lebih kompleks.` : `Perkuat melalui ${dev} secara rutin.`;
  return { i: I, k: K, d: D };
}
const G = (n, ab, kuat, dev) => ({ n, ab, kuat, dev });

/* ---------- kamus dimensi ---------- */
const IST = {
  SE: G("Pengetahuan Umum", "pengetahuan umum dan ketepatan menimbang", "Wawasan luas dan tepat menarik kesimpulan dari informasi sehari-hari.", "membaca aktif dan pembelajaran lintas bidang"),
  WA: G("Kesamaan Kata", "kemampuan mengelompokkan dan mengabstraksi konsep", "Mudah menemukan kesamaan dan kategori antar konsep.", "latihan klasifikasi dan kategori"),
  AN: G("Hubungan Kata", "kemampuan menalar hubungan antar kata (analogi)", "Baik dalam analogi dan tugas verbal.", "latihan analogi verbal"),
  GE: G("Pengertian Kata", "kemampuan merumuskan pengertian dan konsep umum", "Mampu merumuskan konsep secara ringkas dan tepat.", "latihan merumuskan definisi dan membaca bahan konseptual"),
  RA: G("Aritmatika", "kemampuan berhitung praktis", "Cermat dalam hitungan sehari-hari dan soal cerita.", "latihan hitungan cerita dan ketelitian"),
  ZR: G("Deret Angka", "kemampuan menalar pola bilangan", "Cepat menangkap pola dan aturan dalam deret bilangan.", "latihan pola dan deret"),
  FA: G("Potongan Gambar", "kemampuan menyusun bagian menjadi bentuk utuh", "Baik dalam menyusun potongan menjadi bentuk utuh.", "latihan menyusun bentuk (puzzle, tangram)"),
  WU: G("Kemampuan Ruang", "kemampuan membayangkan benda dan rotasinya dalam ruang", "Mudah memutar dan membayangkan objek tiga dimensi.", "latihan visualisasi ruang dengan media nyata"),
  ME: G("Menghafal Cepat", "daya ingat jangka pendek", "Cepat menyimpan dan memanggil kembali informasi baru.", "latihan mengingat dengan teknik asosiasi")
};
const IST_K = ["SE", "WA", "AN", "GE", "RA", "ZR", "FA", "WU", "ME"];

const DISC = [
  { k: "D", n: "D: Dominance – tegas, berorientasi hasil", ab: "sisi dominan (tegas, berorientasi hasil)", kuat: "Berani mengambil keputusan dan mengarahkan tindakan.", dev: "mendengarkan aktif dan melibatkan orang lain dalam keputusan" },
  { k: "I", n: "I: Influence – ramah, persuasif", ab: "sisi pengaruh (ramah, persuasif)", kuat: "Mudah membangun relasi dan memengaruhi orang lain.", dev: "tindak lanjut dan perhatian pada detail" },
  { k: "S", n: "S: Steadiness – sabar, suportif", ab: "sisi kestabilan (sabar, suportif)", kuat: "Dapat diandalkan dan menjaga keharmonisan tim.", dev: "keberanian menghadapi perubahan dan menyampaikan pendapat" },
  { k: "C", n: "C: Compliance – analitis, akurat", ab: "sisi kepatuhan (analitis, akurat)", kuat: "Teliti serta menjaga mutu dan prosedur.", dev: "fleksibilitas dan kecepatan mengambil keputusan" }
];

const SPMN = {
  A: ["Set A: Persepsi pola", "kemampuan menangkap pola kontinu"],
  B: ["Set B: Analogi pola", "kemampuan menalar hubungan antar pola"],
  C: ["Set C: Perubahan progresif", "kemampuan menalar perubahan pola bertahap"],
  D: ["Set D: Permutasi pola", "kemampuan menalar penataan ulang pola"],
  E: ["Set E: Penguraian pola", "kemampuan menguraikan pola kompleks"]
};

const POLE = {
  I: ["Introvert", "Reflektif, fokus, dan nyaman bekerja mendalam secara mandiri.", "latihan ekspresi dan jejaring di kelompok besar"],
  E: ["Ekstrovert", "Mudah berinteraksi, energik, dan cepat membangun jejaring.", "ruang untuk refleksi dan mendengarkan"],
  S: ["Sensing", "Praktis, teliti terhadap fakta dan detail.", "keterbukaan pada gagasan dan gambaran besar"],
  N: ["Intuition", "Melihat pola, peluang, dan gambaran besar.", "langkah konkret agar gagasan terlaksana"],
  T: ["Thinking", "Objektif dan logis dalam mengambil keputusan.", "pertimbangan dampak terhadap perasaan orang"],
  F: ["Feeling", "Empatik dan peka terhadap nilai serta kebutuhan orang lain.", "menjaga objektivitas pada keputusan sulit"],
  J: ["Judging", "Terencana, tertib, dan menepati tenggat.", "fleksibilitas terhadap perubahan rencana"],
  P: ["Perceiving", "Fleksibel, adaptif, dan nyaman dengan perubahan.", "disiplin pada jadwal dan penyelesaian tugas"]
};

const LI = {
  "coordinator": ["Mengarahkan dan menyatukan orang untuk tujuan bersama.", "mendelegasikan tanpa mengendalikan berlebihan"],
  "driver": ["Menggerakkan tim dengan semangat dan dorongan mencapai hasil.", "kesabaran dan ruang bagi masukan orang lain"],
  "finisher": ["Teliti dan memastikan pekerjaan tuntas sesuai standar.", "menekan perfeksionisme dan berbagi beban kerja"],
  "implementor": ["Mengubah rencana menjadi tindakan yang praktis dan teratur.", "keluwesan terhadap gagasan baru"],
  "monitor/evaluator": ["Menilai pilihan secara objektif dan cermat.", "kecepatan memutuskan dan memberi dukungan"],
  "originator": ["Banyak gagasan orisinal dan solusi kreatif.", "disiplin menindaklanjuti gagasan hingga terlaksana"],
  "resource investigator": ["Cepat menjalin jejaring dan menemukan peluang dari luar.", "ketekunan menyelesaikan tugas yang sudah dimulai"],
  "supporter": ["Menjaga keharmonisan dan mendukung anggota tim.", "ketegasan dalam menyampaikan pendapat"]
};
const OCH = {
  Clan: ["Budaya kekeluargaan, kerja sama, dan kepedulian antar anggota.", "menjaga akuntabilitas dan target di samping keakraban"],
  Adhocracy: ["Budaya inovatif, berani mencoba, dan mengambil risiko.", "menjaga struktur agar gagasan benar-benar terealisasi"],
  Market: ["Budaya berorientasi hasil, target, dan persaingan.", "menjaga kesejahteraan serta kolaborasi tim"],
  Hierarchy: ["Budaya tertib, terstruktur, dan stabil.", "menjaga kelincahan agar prosedur tidak menghambat"]
};

/* ---------- komponen visual ---------- */
function wrap(s, n) {
  const w = String(s).split(" "), out = [];
  let cur = "";
  w.forEach(x => { if ((cur + " " + x).trim().length > n && cur) { out.push(cur); cur = x; } else cur = (cur + " " + x).trim(); });
  if (cur) out.push(cur);
  return out.slice(0, 3);
}
function radar(items, o) {
  o = o || {};
  const n = items.length;
  if (n < 3) return "";
  const W = 560, H = n > 12 ? 440 : 380, cx = W / 2, cy = H / 2, R = n > 12 ? 150 : 120, max = o.max || 100;
  const ang = i => -Math.PI / 2 + i * 2 * Math.PI / n;
  const pt = (i, v) => [cx + R * clamp(v / max, 0, 1) * Math.cos(ang(i)), cy + R * clamp(v / max, 0, 1) * Math.sin(ang(i))];
  const poly = key => items.map((it, i) => pt(i, num(it[key])).map(x => x.toFixed(1)).join(",")).join(" ");
  let s = `<svg class="rp-rd" viewBox="0 0 ${W} ${H}" role="img" aria-label="Grafik radar">`;
  [0.25, 0.5, 0.75, 1].forEach(f => {
    s += `<polygon points="${items.map((_, i) => pt(i, max * f).map(x => x.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="var(--bd)" stroke-width="1"/>`;
    s += `<text x="${cx + 3}" y="${cy - R * f - 2}" font-size="9" fill="var(--mut)" style="fill:var(--mut)">${Math.round(max * f)}</text>`;
  });
  items.forEach((_, i) => { const p = pt(i, max); s += `<line x1="${cx}" y1="${cy}" x2="${p[0].toFixed(1)}" y2="${p[1].toFixed(1)}" stroke="var(--bd)"/>`; });
  if (o.two) s += `<polygon points="${poly("v2")}" fill="rgba(245,158,11,.22)" stroke="#f59e0b" stroke-width="2" stroke-dasharray="5 3"/>`;
  s += `<polygon points="${poly("v")}" fill="rgba(59,130,246,.38)" stroke="#2f6fe4" stroke-width="2"/>`;
  items.forEach((it, i) => {
    const p = pt(i, num(it.v));
    s += `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3.4" fill="#2f6fe4"><title>${e(it.l)}: ${Math.round(num(it.v))}%</title></circle>`;
    const c = Math.cos(ang(i)), sn = Math.sin(ang(i)), lx = cx + (R + 14) * c, ly = cy + (R + 14) * sn;
    const an = c > 0.25 ? "start" : c < -0.25 ? "end" : "middle";
    const ls = wrap(it.l, n > 12 ? 16 : 18), y0 = ly + (sn > 0.5 ? 10 : sn < -0.5 ? -(ls.length - 1) * 11 - 2 : 4 - (ls.length - 1) * 5.5);
    s += `<text text-anchor="${an}" font-size="10.5">${ls.map((t, j) => `<tspan x="${lx.toFixed(1)}" y="${(y0 + j * 11).toFixed(1)}">${e(t)}</tspan>`).join("")}</text>`;
  });
  s += "</svg>";
  if (o.two) s += `<p class="rp-lg"><span><i style="background:#2f6fe4"></i>${e(o.n1 || "Saat ini")}</span><span><i style="background:#f59e0b"></i>${e(o.n2 || "Diharapkan")}</span></p>`;
  return s;
}
function bars(items) {
  return `<div class="rp-br">${items.map(it => `<div><div class="row"><b>${e(it.l)}</b><span class="tt">${Math.round(num(it.v))}%</span></div><div class="bar"><i style="width:${clamp(num(it.v), 0, 100)}%"></i></div></div>`).join("")}</div>`;
}
function badge(p) { return `<span class="rp-b">${Math.round(p)}%</span>`; }
function card(it) {
  return `<div class="rp-d"><div class="rp-dh"><b>${e(it.n)}</b>${it.p == null ? "" : badge(it.p)}</div>
<div class="rp-l">${e((it.lb || [])[0] || "Interpretasi")}</div><p>${e(it.i)}</p>
<div class="rp-l">${e((it.lb || [])[1] || "Kekuatan")}</div><p>${e(it.k)}</p>
<div class="rp-l">${e((it.lb || [])[2] || "Area Pengembangan")}</div><p>${e(it.d)}</p></div>`;
}
/* satu bagian laporan: {title, badge, items:[{n,p,i,k,d,l?,v?,v2?}], radar:{two,max,n1,n2}, stats:[[label,nilai]], note} */
function sec(S) {
  const R = S.R || S.items.filter(x => x.p != null || x.v != null).map(x => ({ l: x.l || x.n, v: x.v != null ? x.v : x.p, v2: x.v2 }));
  const vis = R.length >= 3 ? radar(R, S.radar) : R.length ? bars(R) : "";
  return `<div class="c rp-s"><div class="rp-st"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="#2f6fe4" stroke-width="2.4" stroke-linecap="round"><path d="M5 20V10M12 20V4M19 20v-7"/></svg><h2>${e(S.title)}</h2>${S.badge ? `<span class="rp-sb">${e(S.badge)}</span>` : ""}</div>
${S.stats && S.stats.length ? `<div class="rp-stt">${S.stats.map(x => `<div><span>${e(x[0])}</span><b>${e(x[1])}</b></div>`).join("")}</div>` : ""}
${vis ? `<div class="rp-v">${vis}</div>` : ""}
<div class="rp-hr"></div><h3 class="rp-ih">Interpretasi Detail</h3>${S.items.map(card).join("")}${S.note ? `<p class="m" style="margin-top:10px">${e(S.note)}</p>` : ""}</div>`;
}

/* ---------- pembangun hasil per tes ---------- */
const NAMES = { disc: "Tes Kepribadian (DISC)", papi: "PAPI Kostick", kraepelin: "Kraepelin", iq: "Tes Penalaran (IQ)", asesmen: "Asesmen Kepribadian & Kepemimpinan", ist: "IST (Intelligenz Struktur Test)", wpt: "WPT (Wonderlic Personnel Test)", cfit3a: "CFIT Skala 3 Bentuk A", cfit3b: "CFIT Skala 3 Bentuk B", spm: "SPM (Standard Progressive Matrices)", rmib: "RMIB (Minat Pekerjaan)", msdt: "MSDT (Gaya Manajemen)" };
const SHORT = { disc: "DISC", papi: "PAPI Kostick", kraepelin: "Kraepelin", iq: "Tes Penalaran (IQ)", asesmen: "Asesmen", ist: "IST", wpt: "WPT", cfit3a: "CFIT 3A", cfit3b: "CFIT 3B", spm: "SPM", rmib: "RMIB", msdt: "MSDT" };
const ORDER = ["disc", "papi", "kraepelin", "iq", "asesmen", "ist", "wpt", "cfit3a", "cfit3b", "spm", "rmib", "msdt"];

function erf(x) { const t = 1 / (1 + 0.3275911 * Math.abs(x)), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; }
const pctl = (sw, m, sd) => Math.round(clamp(50 * (1 + erf((sw - m) / (sd * Math.SQRT2))), 1, 99));

function bDisc(rec) {
  const r = calc(rec.P, rec.K), tot = (r.p.D + r.p.I + r.p.S + r.p.C) || 1;
  const items = DISC.map(c => {
    const p = Math.round(r.p[c.k] / tot * 100), t = txt(c.ab, c.kuat, c.dev, Math.min(100, p * 2));
    return { n: c.n, l: c.k + ": " + c.n.split(" – ")[0].split(": ")[1], p, ...t };
  });
  return [{ title: NAMES.disc, items, note: "Persentase = proporsi pilihan “paling menggambarkan” (Line 1) pada empat tipe; jumlahnya sekitar 100%. Grafik Mask/Core/Mirror ada di bagian detail." }];
}
function bPapi(rec) {
  const R = papiCalc(rec.A);
  const items = R.map(r => {
    const p = Math.round(r.v / 9 * 100), t = txt("aspek " + String(r.f).toLowerCase(), `Faktor ${r.f} menjadi ciri yang menonjol pada profil.`, "pengalaman dan umpan balik pada aspek ini", p);
    return { n: r.k + " · " + r.f, l: r.k, p, i: r.x || t.i, k: t.k, d: t.d };
  });
  return [{ title: NAMES.papi, items, note: "Persentase = skor faktor (0–9) dibagi 9. Singkatan pada radar adalah kode faktor PAPI." }];
}
function bKrp(rec) {
  const r = krpCalc(rec.C), mx = Math.max(...r.n, 1), tot = r.tot || 1;
  const acc = Math.round(clamp(100 * (1 - r.tian / tot), 0, 100)), stab = Math.round(clamp(100 * (1 - r.jan / mx), 0, 100));
  const ret = Math.round(clamp(50 + 100 * (r.pan ? r.han / r.pan : 0), 0, 100));
  const f = x => Math.round(x * 100) / 100;
  const items = [
    { n: "Ketelitian (Tianker)", p: acc, ...txt("ketelitian", "Jawaban akurat dan jarang keliru.", "latihan konsentrasi dan pemeriksaan ulang", acc) },
    { n: "Kestabilan (Janker)", p: stab, ...txt("kestabilan tempo kerja", "Tempo kerja konsisten dari kolom ke kolom.", "latihan menjaga ritme kerja", stab) },
    { n: "Ketahanan (Hanker)", p: ret, ...txt("ketahanan kerja", "Performa terjaga atau membaik hingga akhir tes.", "latihan ketahanan konsentrasi jangka panjang", ret) },
    { n: "Kecepatan (Panker)", p: null, i: `Rata-rata ${f(r.pan)} angka per kolom (total ${r.tot}).`, k: "Kategori kecepatan mengikuti tabel norma lembaga Anda.", d: "Bandingkan dengan norma lembaga sebelum menarik kesimpulan." }
  ];
  return [{ title: NAMES.kraepelin, items, stats: [["Panker", f(r.pan)], ["Tianker", r.tian], ["Janker", r.jan], ["Hanker", f(r.han)]], note: "Ketelitian = 100% − (salah ÷ total). Kestabilan = 100% − (selisih kolom tertinggi–terendah ÷ kolom tertinggi). Ketahanan: 50% berarti paruh awal dan akhir setara, di atas 50% berarti membaik." }];
}
function bIq(rec) {
  const R = iqCalc(rec);
  if (R.ext) return [{ title: "Tes IQ (website penyedia)", badge: "Skor IQ: " + R.s, items: [{ n: "Skor IQ yang dilaporkan peserta", p: null, i: `Skor ${R.s}${R.c ? ", kategori " + R.c : ""}.`, k: "Skor diisi peserta dari website penyedia tes.", d: "Cocokkan dengan lampiran bukti sebelum dipakai sebagai dasar keputusan." }] }];
  const items = R.sec.map(x => {
    const p = x.t ? Math.round(x.v / x.t * 100) : 0;
    return { n: x.n, p, ...txt("kemampuan " + x.n.toLowerCase(), `Mantap pada soal ${x.n.toLowerCase()}.`, "latihan soal " + x.n.toLowerCase(), p) };
  });
  return [{ title: NAMES.iq, badge: `Skor ${R.s}/40 (${R.p}%)`, items, stats: [["Skor", R.s + " / 40"], ["Kategori", R.c]], note: "Skor bersifat indikatif (soal belum dikalibrasi dengan data populasi)." }];
}
function bIst(rec) {
  const r = rec.ist; if (!r) return [];
  const a = r.age, items = [];
  IST_K.forEach(k => {
    if (a.sw[k] == null) return;
    const g = IST[k], p = pctl(a.sw[k], 100, 20);
    items.push({ n: g.n, p, ...txt(g.ab, g.kuat, g.dev, p) });
  });
  return [{ title: "Tes IQ (IST) – Profil Subtes", badge: "IQ: " + (a.iq != null ? a.iq : "-"), items, stats: [["IQ (norma usia)", a.iq != null ? a.iq : "-"], ["Kategori", a.iqc || "-"], ["IQ (norma pendidikan)", r.edu && r.edu.iq != null ? r.edu.iq : "-"], ["Dominasi", r.dom || "-"]], note: "Persentase = persentil dari skor standar (SW) norma usia (rata-rata SW 100, simpangan baku 20): 50% berarti rata-rata kelompok usia." }];
}
function bWpt(rec) {
  const r = rec.wpt; if (!r) return [];
  const ok = r.ok || [], items = [];
  for (let b = 0; b < 5; b++) {
    const seg = ok.slice(b * 10, b * 10 + 10), v = seg.reduce((p, q) => p + (q ? 1 : 0), 0), p = Math.round(v / 10 * 100);
    items.push({ n: `Soal ${b * 10 + 1}–${b * 10 + 10}`, p, ...txt("ketepatan menjawab pada kelompok soal ini", "Teliti dan tepat pada kelompok soal ini.", "latihan soal serupa dengan batas waktu", p) });
  }
  return [{ title: NAMES.wpt, badge: "IQ: " + r.iq, items, stats: [["Skor", r.rs + " / 50"], ["IQ", r.iq], ["Kategori", r.iqc], ["Soal terakhir", r.last]], note: "Soal makin sulit dari awal ke akhir, sehingga penurunan bertahap itu wajar." }];
}
function bCfit(rec) {
  const r = rec.cfit; if (!r) return [];
  const items = CFIT._t.SUBS.map(s => {
    const p = Math.round(num(r.rs[s.k]) / s.n_items * 100);
    return { n: s.n, l: s.n.replace("Subtes ", "S"), p, ...txt("penalaran " + String(s.d).toLowerCase(), "Tepat menyelesaikan soal pada subtes ini.", "latihan soal " + String(s.d).toLowerCase(), p) };
  });
  return [{ title: NAMES[rec.test], badge: "IQ: " + r.iq, items, stats: [["Skor", r.tot + " / 50"], ["IQ", r.iq], ["Kategori", r.iqc]] }];
}
function bSpm(rec) {
  const r = rec.spm; if (!r) return [];
  const items = "ABCDE".split("").map(s => {
    const p = Math.round(num(r.rs[s]) / 12 * 100), n = SPMN[s];
    return { n: n[0], l: "Set " + s, p, ...txt(n[1], "Tepat menyelesaikan soal pada set ini.", "latihan soal matriks dan pola", p) };
  });
  return [{ title: NAMES.spm, badge: "IQ: " + r.iq, items, stats: [["Skor", r.tot + " / 60"], ["IQ", r.iq], ["Kategori", r.iqc]], note: "Soal makin sulit dari set A ke E, sehingga penurunan bertahap itu wajar." }];
}
function bAse(rec) {
  const T = ASES._t, out = [];
  const m = T.mbti(rec.M);
  if (m.ans > 0) {
    const items = T.DIM.map((d, k) => {
      const hi = m.pl[k] > m.pr[k] ? 0 : 1, L = d[hi], pP = Math.round(Math.max(m.pl[k], m.pr[k]) * 100), P = POLE[L], o = POLE[d[1 - hi]];
      return { n: `${P[0]} (${L}) vs ${o[0]} (${d[1 - hi]})`, p: pP, i: `Cenderung ${P[0]} (${pP}%) dibanding ${o[0]} (${100 - pP}%).`, k: P[1], d: `Perkuat melalui ${P[2]}.` };
    });
    const R = []; T.DIM.forEach((d, k) => { R.push({ l: `${POLE[d[0]][0]} (${d[0]})`, v: Math.round(m.pl[k] * 100) }, { l: `${POLE[d[1]][0]} (${d[1]})`, v: Math.round(m.pr[k] * 100) }); });
    out.push({ title: "MBTI", badge: m.ans === 60 ? "Tipe " + m.type + (m.info ? " · " + m.info[0] : "") : "Belum lengkap (" + m.ans + "/60)", items, R, note: "Persentase = proporsi jawaban pada kutub yang dominan di tiap dimensi." });
  }
  const l = T.li(rec.L);
  if (l.sum > 0) {
    const mxp = Math.max(...l.tot.map(v => v / 70 * 100));
    const items = l.roles.map((r, j) => {
      const p = Math.round(l.tot[j] / 70 * 100), key = String(r).toLowerCase(), c = LI[key] || ["Peran kepemimpinan.", "latihan peran ini"], t = txt("peran " + key, c[0], c[1], Math.min(100, p * 3));
      return { n: String(r).replace(/\b\w/g, x => x.toUpperCase()), p, i: `Peringkat ${l.rank[j]} dari 8 · ${l.tot[j]} poin dari 70. ${t.i}`, k: t.k, d: t.d };
    });
    out.push({ title: "LI (Leadership Inventory)", badge: "Peran dominan: " + T.liTop(l).top.map(x => String(x.r).replace(/\b\w/g, c => c.toUpperCase())).join(" / "), items, radar: { max: Math.max(20, Math.ceil(mxp / 10) * 10) }, note: "Persentase = poin peran dibagi 70 (total poin yang dibagikan)." });
  }
  const o = T.och(rec.O);
  if (o.has) {
    const items = T.OT.map((t, j) => {
      const nw = Math.round(o.now[j]), ex = Math.round(o.exp[j]), df = ex - nw, c = OCH[t.n] || ["", ""], x = txt("budaya " + t.n, c[0], c[1], Math.min(100, nw * 2));
      return { n: `${t.n} (${t.s})`, l: t.n, p: nw, v: nw, v2: ex, i: `Saat ini ${nw}%, diharapkan ${ex}% (${df > 0 ? "+" : ""}${df}). ${df > 5 ? "Ada keinginan memperkuat tipe ini." : df < -5 ? "Ada keinginan mengurangi tipe ini." : "Kondisi saat ini sudah mendekati harapan."}`, k: c[0], d: x.d };
    });
    out.push({ title: "OCHAI (Budaya Organisasi)", items, radar: { two: true, n1: "Saat ini", n2: "Diharapkan", max: Math.max(40, Math.ceil(Math.max(...o.now, ...o.exp) / 10) * 10) }, note: "Persentase = rata-rata poin yang dibagikan pada tiap tipe budaya (total 100%)." });
  }
  const s = T.sa(rec.S);
  if (s.rated > 0) {
    const items = s.rows.filter(x => x.r >= 1 && x.r <= 5).map(x => {
      const p = Math.round(x.r / 5 * 100), nm = x.n.replace(/\s*\(.*\)/, ""), t = txt("kompetensi " + nm.toLowerCase(), "Menilai diri kuat pada kompetensi ini.", "praktik langsung dan umpan balik", p);
      return { n: x.n, l: nm, p, i: t.i + (x.m === "+" ? " Ditandai sebagai kekuatan utama." : x.m === "-" ? " Ditandai sebagai area yang perlu dikembangkan." : ""), k: t.k, d: t.d };
    });
    out.push({ title: "Self Assessment", badge: "Rata-rata " + (Math.round(s.avg * 100) / 100) + " / 5", items, note: "Persentase = nilai 1–5 dibagi 5. Penilaian ini subjektif (diisi sendiri oleh peserta)." });
  }
  return out;
}

function bRmib(rec) {
  const D = RMIB.dims(rec); if (!D.length) return [];
  const items = D.map(x => ({
    n: x.rank + ". " + x.n + " (" + x.id + ")", p: x.p, lb: ["Deskripsi bidang", "Contoh pekerjaan", "Catatan"],
    i: x.d, k: x.x + ".",
    d: "Jumlah nomor " + x.tot + " (makin kecil makin diminati)" + (x.rank <= 3 ? "; termasuk tiga minat tertinggi." : x.rank >= 10 ? "; termasuk minat paling rendah." : ".")
  }));
  const R = D.slice().sort((a, b) => RMIB._t.CAT.findIndex(c => c.k === a.k) - RMIB._t.CAT.findIndex(c => c.k === b.k)).map(x => ({ l: x.n, v: x.p }));
  return [{ title: NAMES.rmib, badge: "Minat tertinggi: " + D.slice(0, 3).map(x => x.n).join(", "), items, R, note: "Persentase = (108 − jumlah nomor) ÷ 99: 100% berarti semua pekerjaan bidang itu diberi nomor 1, 0% berarti semuanya diberi nomor 12. Kartu diurutkan dari minat tertinggi." }];
}

const MDT = [
  ["TO (Task Oriented)", "TO", ["Memberi perhatian besar pada tugas: pengarahan, target, dan pengendalian pekerjaan.", "Tegas, terstruktur, dan fokus menyelesaikan target.", "Pastikan arahan tugas tetap disertai komunikasi dan kepedulian pada anggota tim."], ["Perhatian pada pengarahan dan pengendalian tugas relatif rendah.", "Memberi ruang kemandirian bagi bawahan.", "Perkuat penetapan target, pemantauan kemajuan, dan ketegasan dalam mengarahkan tugas."]],
  ["RO (Relationship Oriented)", "RO", ["Memberi perhatian besar pada hubungan kerja sama dan kebutuhan orang.", "Membangun suasana kerja yang suportif dan terbuka.", "Jaga ketegasan agar kepedulian pada hubungan tidak mengorbankan target dan keputusan sulit."], ["Perhatian pada hubungan interpersonal dan kerja sama relatif rendah.", "Fokus dan tidak mudah terbawa suasana.", "Perkuat komunikasi dua arah, empati, dan pelibatan anggota tim dalam keputusan."]],
  ["E (Effectiveness Oriented)", "E", ["Gaya yang ditampilkan dinilai sesuai dengan tuntutan situasi dan menghasilkan kinerja.", "Mampu menyesuaikan gaya dan menghasilkan hasil nyata.", "Pertahankan keluwesan gaya pada situasi yang berbeda."], ["Gaya yang ditampilkan cenderung kurang menyesuaikan diri dengan tuntutan situasi, sehingga hasilnya kurang optimal.", "Memiliki ciri gaya yang konsisten.", "Latih penyesuaian gaya dengan situasi dan pengambilan keputusan yang lebih jelas."]],
  ["O (skor Deserter)", "O", ["Kecenderungan menghindar dari keterlibatan dan menjaga status quo cukup menonjol.", "Cenderung tenang dan tidak memicu gejolak.", "Dorong keterlibatan aktif, keberanian mengambil keputusan, dan tanggung jawab atas hasil."], ["Kecenderungan menghindar dari keterlibatan relatif rendah.", "Cukup terlibat dalam urusan pekerjaan.", "Pertahankan keterlibatan dan tanggung jawab pada pekerjaan."]]
];
function bMsdt(rec) {
  const d = MSDT.dims(rec); if (!d) return [];
  const items = [{ n: "Gaya manajemen: " + d.nama + " (" + d.gaya + ")", p: null, lb: ["Deskripsi gaya", "Ciri utama", "Kategori"], i: d.desc, k: d.traits.join("; ") + ".", d: d.ef ? "Termasuk gaya yang lebih efektif (dimensi E tinggi)." : "Termasuk gaya yang kurang efektif (dimensi E rendah)." }];
  MDT.forEach((m, i) => {
    const p = Math.round(d.cv[i] / 4 * 100), hi = d.cv[i] > 2, t = hi ? m[2] : m[3];
    items.push({ n: m[0], l: m[1], p, i: t[0] + " (jumlah " + d.sum[i] + ", konversi " + d.cv[i] + ").", k: t[1], d: t[2] });
  });
  return [{ title: NAMES.msdt, badge: "Gaya: " + d.nama, items, stats: [["Gaya", d.nama], ["Kategori", d.ef ? "Lebih efektif" : "Kurang efektif"], ["Terjawab", d.ans + " / 64"]], note: "Persentase = nilai konversi (0–4) ÷ 4. Konversi di atas 2 dianggap tinggi, dan kombinasi TO, RO, dan E menentukan gaya (tabel konversi dan aturan mengikuti berkas MSDT)." }];
}

function secs(rec) {
  const t = rec && (rec.test || "disc");
  try {
    let L = [];
    if (t === "disc") L = bDisc(rec);
    else if (t === "papi") L = bPapi(rec);
    else if (t === "kraepelin") L = bKrp(rec);
    else if (t === "iq") L = bIq(rec);
    else if (t === "asesmen") L = bAse(rec);
    else if (t === "ist") L = bIst(rec);
    else if (t === "wpt") L = bWpt(rec);
    else if (t === "cfit3a" || t === "cfit3b") L = bCfit(rec);
    else if (t === "spm") L = bSpm(rec);
    else if (t === "rmib") L = bRmib(rec);
    else if (t === "msdt") L = bMsdt(rec);
    return L.filter(x => x.items && x.items.length);
  } catch (err) { return []; }
}
const renderSec = sec;

function chips(tests) { return tests.map(t => `<span class="rp-ch">${e(SHORT[t] || t)}</span>`).join(""); }
function meta(recs) {
  const ts = ORDER.filter(t => recs.some(r => (r.test || "disc") === t));
  const mins = Math.round(recs.reduce((a, r) => a + num(r.minutes), 0));
  const r0 = recs[0] || {};
  return `<div class="c rp-m"><h2 style="margin-bottom:6px">Assessment Report: Tes Kandidat</h2><div class="rp-mg"><div><span>Peserta</span><b>${e(r0.name || "-")}</b><em>${e(r0.sex || "")}${r0.age ? " • " + e(r0.age) + " Tahun" : ""}</em></div>${mins ? `<div><span>Durasi</span><b>${mins} Menit</b></div>` : ""}<div><span>Tanggal</span><b>${e(r0.date || "-")}</b></div></div><div class="rp-cs"><span>Kategori</span><div>${chips(ts)}</div></div></div>`;
}
function top(rec, adm) { const S = secs(rec); return meta([rec]) + (adm && window.PRC ? PRC.report(rec) : "") + S.map(renderSec).join("") + (S.length ? `<h2 class="rp-dt">Detail teknis</h2>` : ""); }
function topG(recs, adm) {
  const ts = ORDER.map(t => recs.filter(r => (r.test || "disc") === t).sort((a, b) => String(b.t).localeCompare(String(a.t)))[0]).filter(Boolean);
  const S = ts.flatMap(secs);
  return meta(ts) + (adm && window.PRC ? PRC.reportG(ts) : "") + S.map(renderSec).join("") + (S.length ? `<h2 class="rp-dt">Detail teknis</h2>` : "");
}

/* CSS untuk laporan unduhan (psikotes.css dimuat lewat <link>, jadi disalin teksnya) */
fetch("/psikotes.css?v=11").then(r => r.text()).then(t => { window.CSSTXT = t; }).catch(() => {});

window.RPT = { top, topG, secs, radar, _t: { txt, pctl } };
})();
