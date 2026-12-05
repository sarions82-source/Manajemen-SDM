/* RMIB (Rothwell-Miller Interest Blank): minat pekerjaan. 9 kelompok (A-I) x 12 pekerjaan; peserta memberi nomor 1-12
   (1 = paling disukai) pada tiap kelompok. Daftar pekerjaan mengikuti jenis kelamin (kiri = laki-laki, kanan = perempuan).
   Jumlah nomor per 12 bidang minat dihitung di server (app/Support/RmibKey.php); fungsi score() di sini hanya cadangan
   dan memakai rumus yang sama (bidang = (urutan + kelompok) mod 12, sesuai berkas RMIB.xls). */
(function () {
"use strict";
const e = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const GR = "ABCDEFGHI";
const JOB = {"M":[["Petani","Insinyur sipil","Akuntan","Ilmiawan","Manager penjualan","Seniman","Wartawan","Pianis konser","Guru sekolah dasar","Manager bank","Tukang kayu","Dokter"],["Ahli pembuat alat-alat","Ahli statistik","Insinyur kimia industri","Penyiar radio","Artis profesional","Pengarang","Dirigen orkestra","Psikolog pendidikan","Sekretaris perusahaan","Ahli bangunan","Ahli bedah","Ahli kehutanan"],["Auditor","Ahli Meteorologi","Salesman","Arsitek","Penulis drama","Komponis","Kepala sekolah","Pegawai pemerintah daerah","Ahli meubel","Dokter hewan","Juru ukur tanah","Tukang bubut"],["Ahli biologi","Agen biro periklanan","Dekorator interior","Ahli sejarah","Kritikus musik","Pekerja sosial","Pegawai asuransi","Tukang cat","Apoteker","Penjelajah","Tukang listrik","Penilai pajak pendapatan"],["Petugas wawancara","Perancang perhiasan","Ahli perpustakaan","Guru musik","Pembina rohani","Petugas arsip","Tukang batu","Dokter gigi","Prospektor","Montir","Guru ilmu pasti","Ahli pertanian"],["Pemotret","Penulis majalah","Pemain orgel (organ)","Organisasi pramuka","Petugas pengiriman barang","Petugas mesin perkayuan","Ahli kacamata","Ahli sortir kulit","Instalator","Pembantu kasir bank","Ahli botani","Pedagang keliling"],["Kritikus buku","Ahli pustaka musik","Pejabat klub remaja","Pegawai kantor","Tukang plester tembok","Ahli rontgent","Nelayan","Pembuat arloji","Kasir","Ahli astronomi","Juru lelang","Penata panggung"],["Pemimpin band","Ahli penyuluh jabatan","Pegawai pos","Tukang ledeng","Ahli fisioterapi","Sopir angkutan","Montir radio","Juru bayar","Ahli geologi","Petugas hub. Masyarakat","Penata etalase","Penulis sandiwara radio"],["Petugas kesejahteraan sosial","Petugas ekspedisi surat","Tukang sepatu","Paramedik / mantri kesehatan","Petani tanaman hias","Tukang las","Petugas pajak","Asisten laboratorium","Salesman asuransi","Perancang motif tekstil","Penyair","Pramuniaga toko musik"]],"F":[["Pekerjaan pertanian","Sopir kendaraan militer","Akuntan","Ilmiawati","Penjual hasil-hasil mode","Seniwati","Wartawati","Pianis konser","Guru sekolah dasar","Sekretaris pribadi","Modiste","Dokter"],["Petugas perakitan alat","Pegawai urusan gaji","Insinyur kimia industri","Penyiar radio","Artis profesional","Pengarang","Pemain musik orkestra","Psikolog pendidikan","Juru ketik","Pembuat pot keramik","Ahli bedah","Guru pendidikan olahraga"],["Auditor","Ahli meteorologi","Salesgirl","Guru kesenian","Penulis drama","Komponis","Kepala yayasan sosial","Resepsionis","Penata rambut","Dokter hewan","Pramugari","Operator mesin rajut"],["Ahli biologi","Agen biro periklanan","Dekorator interior","Ahli sejarah","Kritikus musik","Pekerja sosial","Penulis steno","Penjilid buku","Apoteker","Ahli pertanaman","Petugas pompa bensin","Petugas mesin hitung"],["Petugas wawancara","Perancang pakaian","Ahli perpustakaan","Guru musik","Penyebar agama","Petugas arsip","Tukang bungkus cokelat","Pelatih rehabilitasi pasien","Pembina keolahragaan","Ahli reparasi jam","Guru ilmu pasti","Ahli pertanian"],["Pemotret","Penulis majalah","Pemain orgel (organ)","Petugas palang merah","Pegawai bank","Pengurus kerumahtanggaan","Perawat","Peternak","Ahli gosok lensa","Kasir","Ahli botani","Pedagang keliling"],["Kritikus buku","Ahli pustaka musik","Pejabat klub remaja","Pegawai kantor","Tukang binatu","Ahli rontgent","Petani bunga","Operator mesin sulam","Ahli tata buku","Ahli astronomi","Peraga alat kosmetika","Penata panggung"],["Pemain musik band","Ahli penyuluh jabatan","Pegawai kantorpos","Penjahit","Ahli fisioterapi","Peternak ayam","Ahli reparasi permata","Juru bayar","Ahli geologi","Petugas hub. Masyarakat","Penata etalase","Penulis sandiwara radio"],["Petugas kesejahteraan sosial","Petugas arsip","Juru masak","Perawat orang2 tua","Tukang kebun","Operator mesin kaos kaki","Petugas pajak","Asisten laboratorium","Peraga barang2/bahan","Perancang motif tekstil","Penyair","Pramuniaga toko musik"]]};
const CAT = [
  { k: "Out", n: "Outdoor", id: "Luar ruang", d: "Pekerjaan yang dilakukan di luar ruangan atau di udara terbuka, atau yang tidak berhubungan dengan hal-hal rutin.", x: "Petani, penjaga hutan, juru ukur, penjelajah, prospektor, ahli sortir kulit, nelayan, sopir pengangkutan, petani tanaman hias" },
  { k: "Me", n: "Mechanical", id: "Mekanik", d: "Pekerjaan yang berhubungan dengan atau menggunakan mesin, alat-alat, dan daya mekanik.", x: "Insinyur sipil, ahli pembuat alat-alat, tukang bubut, tukang listrik, montir, instalator, pembuat arloji, montir radio, tukang las" },
  { k: "Comp", n: "Computational", id: "Hitungan", d: "Pekerjaan yang berhubungan dengan angka-angka.", x: "Akuntan, ahli statistik, auditor, penilai pajak pendapatan, guru matematika, pembantu kasir bank, kasir, juru bayar, petugas pajak" },
  { k: "Sci", n: "Scientific", id: "Ilmiah", d: "Pekerjaan yang berupa analisa, penyelidikan, dan eksperimen, kimia, serta ilmu pengetahuan pada umumnya.", x: "Ilmuwan, insinyur kimia industri, ahli meteorologi, ahli biologi, ahli pertanian, ahli botani, ahli astronomi, ahli geologi, asisten laboratorium" },
  { k: "Prs", n: "Personal Contact", id: "Kontak personal", d: "Pekerjaan yang berhubungan dengan manusia: berdiskusi, membujuk, dan bergaul; pada dasarnya membutuhkan kontak dengan orang lain.", x: "Manajer penjualan, penyiar radio, salesman, agen biro iklan, petugas wawancara, pedagang keliling, juru lelang, petugas hubungan masyarakat, salesman asuransi" },
  { k: "Aesth", n: "Aesthetic", id: "Estetika", d: "Pekerjaan yang berhubungan dengan hal-hal bersifat seni dan menciptakan sesuatu.", x: "Seniman, artis profesional, arsitek, dekorator interior, perancang perhiasan, pemotret, penata panggung, penata etalase, perancang motif tekstil" },
  { k: "Lit", n: "Literary", id: "Sastra", d: "Pekerjaan yang berhubungan dengan buku, kegiatan membaca, dan mengarang.", x: "Wartawan, pengarang, penulis drama, ahli sejarah, ahli perpustakaan, penulis majalah, kritikus buku, penulis sandiwara radio, penyair" },
  { k: "Mus", n: "Musical", id: "Musik", d: "Minat memainkan alat musik, mendengarkan orang lain bermain atau bernyanyi, atau membaca hal yang berhubungan dengan musik; apresiasi terhadap musik.", x: "Pianis konser, dirigen orkestra, komponis, kritikus musik, pemain orgel, ahli pustaka musik, pemain musik band, pramuniaga toko musik" },
  { k: "S.S", n: "Social Service", id: "Pelayanan sosial", d: "Minat terhadap kesejahteraan orang banyak: ingin menolong, membimbing, atau menasihati tentang masalah dan kesulitan mereka, serta ingin memahami orang lain dan memiliki gagasan yang kuat tentang pelayanan.", x: "Guru SD, psikolog pendidikan, kepala sekolah, pekerja sosial, pembina rohani, organisator kepramukaan, pejabat klub remaja, ahli penyuluh jabatan, petugas kesejahteraan sosial" },
  { k: "Cler", n: "Clerical", id: "Administrasi", d: "Minat terhadap tugas rutin yang menuntut ketepatan dan ketelitian.", x: "Manajer bank, sekretaris perusahaan, pegawai pemerintah daerah, pegawai asuransi, petugas arsip, petugas pengiriman barang, pegawai kantor, pegawai pos" },
  { k: "Prac", n: "Practical", id: "Praktis", d: "Minat terhadap pekerjaan praktis, karya pertukangan, dan yang memerlukan keterampilan tangan.", x: "Tukang kayu, ahli bangunan, ahli meubel, tukang cat, tukang batu, petugas mesin perkayuan, tukang plester tembok, tukang ledeng, tukang sepatu" },
  { k: "Med", n: "Medical", id: "Medis", d: "Minat terhadap pengobatan, mengurangi akibat penyakit, penyembuhan, serta bidang medis dan hal biologis pada umumnya.", x: "Dokter, ahli bedah, dokter hewan, apoteker, dokter gigi, ahli kacamata, ahli rontgen, ahli fisioterapi, mantri kesehatan" }
];
const nm = c => CAT[c].n + " (" + CAT[c].id + ")";
const list = sex => JOB[sex === "Perempuan" ? "F" : "M"];

/* cadangan skor di browser: rumus sama dengan RmibKey.php */
function score(A) {
  const tot = Array(12).fill(0), pil = Array(12).fill(0), mn = Array(12).fill(99);
  A.forEach((row, g) => row.forEach((r, p) => { const c = (p + g) % 12; tot[c] += r; if (r <= 3) pil[c]++; if (r < mn[c]) mn[c] = r; }));
  const rank = tot.map(t => 1 + tot.filter(x => x < t).length);
  const ord = [...Array(12).keys()].sort((a, b) => tot[a] - tot[b] || pil[b] - pil[a] || mn[a] - mn[b] || a - b);
  let tie = false;
  for (let c = 0; c < 12; c++) if (rank[c] <= 3 && tot.some((t, j) => j !== c && t === tot[c])) tie = true;
  return { tot, rank, ord, tie };
}
const sc = rec => rec.rmib || (Array.isArray(rec.A) && rec.A.length === 9 ? score(rec.A) : null);
const pct = t => Math.max(0, Math.min(100, Math.round((108 - t) / 99 * 100)));   /* 9 = semua nomor 1 (100%), 108 = semua nomor 12 (0%) */

/* ===================== PENGERJAAN ===================== */
let R = [], g = 0, fav = ["", "", ""];

function begin() {
  R = GR.split("").map(() => Array(12).fill(0)); g = 0; fav = ["", "", ""];
  t0 = Date.now(); clearInterval(tk);
  intro();
}
function intro() {
  const f = (typeof info !== "undefined" && info.sex === "Perempuan");
  V.innerHTML = `<div class="c"><h3>RMIB: Rothwell-Miller Interest Blank</h3>
<p>Anda akan melihat <b>9 kelompok</b> (A sampai I), masing-masing berisi <b>12 pekerjaan</b>. Pilih pekerjaan mana yang <b>ingin Anda lakukan atau Anda sukai</b>, terlepas dari besar gaji dan terlepas dari berhasil atau tidaknya Anda mengerjakannya.</p>
<p>Di setiap kelompok, <b>ketuk pekerjaan dari yang PALING Anda sukai</b> (otomatis bernomor 1), lalu yang berikutnya (nomor 2, 3, dan seterusnya) sampai <b>nomor 12</b> untuk yang paling tidak disukai. Ketuk lagi pekerjaan yang sudah bernomor untuk membatalkannya.</p>
<p>Bekerjalah secepatnya sesuai kesan dan keinginan Anda yang pertama muncul. Tes ini tidak memiliki jawaban benar atau salah. Daftar pekerjaan yang tampil disesuaikan dengan jenis kelamin Anda (<b>${f ? "perempuan" : "laki-laki"}</b>).</p>
<div class="row"><button id="rm_go">Mulai</button></div></div>`;
  document.getElementById("rm_go").onclick = () => { t0 = Date.now(); draw(); };
}
function paint() {
  const r = R[g], n = r.filter(Boolean).length;
  V.querySelectorAll("[data-p]").forEach(b => {
    const v = r[+b.dataset.p];
    b.classList.toggle("on", !!v);
    b.firstElementChild.textContent = v || "";
  });
  document.getElementById("rm_c").textContent = n + " / 12 diberi nomor";
  document.getElementById("rm_pg").style.width = ((g * 12 + n) / 108 * 100) + "%";
  document.getElementById("rm_nx").disabled = n !== 12;
}
function draw() {
  const J = list(info.sex)[g];
  V.innerHTML = `<div class="c"><div class="row m" style="position:sticky;top:0;background:var(--card);padding:6px 0;z-index:5"><span>Kelompok <b>${GR[g]}</b> · ${g + 1} dari 9</span><span id="rm_c"></span></div><div class="bar"><i id="rm_pg" style="width:0"></i></div>
<p class="m">Ketuk pekerjaan mulai dari yang paling disukai (nomor 1) sampai yang paling tidak disukai (nomor 12).</p>
<div>${J.map((j, i) => `<button type="button" class="s rmj" data-p="${i}"><span class="rmn"></span><span>${e(j)}</span></button>`).join("")}</div>
<div class="row" style="margin-top:10px"><button class="s" id="rm_pv" ${g ? "" : "disabled"}>Sebelumnya</button><button class="s" id="rm_rs">Ulangi kelompok</button><button id="rm_nx" disabled>${g === 8 ? "Lanjut" : "Berikutnya"}</button></div></div>`;
  V.querySelectorAll("[data-p]").forEach(b => b.onclick = () => {
    const i = +b.dataset.p, r = R[g], cur = r[i];
    if (cur) { r[i] = 0; for (let k = 0; k < 12; k++) if (r[k] > cur) r[k]--; }
    else r[i] = r.filter(Boolean).length + 1;
    paint();
  });
  document.getElementById("rm_pv").onclick = () => { g--; draw(); };
  document.getElementById("rm_rs").onclick = () => { R[g] = Array(12).fill(0); paint(); };
  document.getElementById("rm_nx").onclick = () => { if (g < 8) { g++; draw(); } else favPage(); };
  paint(); window.scrollTo(0, 0);
}
function favPage() {
  V.innerHTML = `<div class="c"><h3>Tiga pekerjaan favorit</h3><p>Tulislah <b>tiga macam pekerjaan yang paling ingin Anda lakukan</b> atau paling Anda sukai. Tidak harus pekerjaan yang tercantum pada daftar tadi. Bagian ini boleh dikosongkan.</p>
${[0, 1, 2].map(i => `<label>(${i + 1})</label><input id="rm_f${i}" maxlength="100" value="${e(fav[i])}" autocomplete="off">`).join("")}
<div class="row" style="margin-top:10px"><button class="s" id="rm_pv">Sebelumnya</button><button id="rm_end">Selesai</button></div></div>`;
  const grab = () => { fav = [0, 1, 2].map(i => document.getElementById("rm_f" + i).value.trim().slice(0, 100)); };
  document.getElementById("rm_pv").onclick = () => { grab(); g = 8; draw(); };
  document.getElementById("rm_end").onclick = () => { grab(); clearInterval(tk); finish(false); };
  window.scrollTo(0, 0);
}
function rec() { return { A: R.map(r => r.slice()), fav: fav.filter(Boolean) }; }

/* ===================== HASIL ===================== */
function barChart(s) {
  const lab = 150, bw = 280, H = 26;
  let h = `<svg viewBox="0 0 520 ${12 * H + 8}" width="100%" role="img" aria-label="Jumlah nomor per bidang minat">`;
  s.ord.forEach((c, i) => {
    const y = i * H + 4, f = pct(s.tot[c]) / 100, col = s.rank[c] <= 3 ? "#43a047" : s.rank[c] <= 6 ? "#fdd835" : "#9aa4b2";
    h += `<text x="0" y="${y + 15}" fill="currentColor" font-size="12" font-weight="${s.rank[c] <= 3 ? 700 : 400}">${s.rank[c]}. ${e(CAT[c].n)}</text><rect x="${lab}" y="${y + 3}" width="${bw}" height="16" rx="4" fill="#9aa4b2" fill-opacity=".25"/><rect x="${lab}" y="${y + 3}" width="${Math.max(2, f * bw)}" height="16" rx="4" fill="${col}"/><text x="${lab + bw + 8}" y="${y + 15}" fill="currentColor" font-size="12">${s.tot[c]}</text>`;
  });
  return h + "</svg>";
}
function body(rec) {
  const s = sc(rec);
  if (!s) return `<div class="c"><h2>Hasil RMIB</h2><p class="m">Data jawaban RMIB belum tersedia untuk catatan ini. Muat ulang daftar hasil.</p></div>`;
  const top = s.ord.slice(0, 3);
  let h = `<div class="c"><h2>Hasil RMIB</h2><div class="g">${top.map((c, i) => `<div><p class="m" style="margin:0">Minat tertinggi ke-${i + 1}</p><p class="tt" style="font-size:20px;margin:0">${e(CAT[c].n)}</p><p class="m" style="margin:0">${e(CAT[c].id)} · jumlah ${s.tot[c]}</p></div>`).join("")}</div>${s.tie ? `<p class="m">Ada jumlah yang sama pada tiga peringkat teratas. Urutan ditentukan dari banyaknya pilihan bernomor 1 sampai 3, lalu nomor terkecil. Mohon dicermati asesor.</p>` : ""}</div>`;
  h += top.map((c, i) => `<div class="c"><h3>Minat tertinggi ke-${i + 1}: ${e(nm(c))}</h3><p>${e(CAT[c].d)}</p><p class="m">Contoh pekerjaan: ${e(CAT[c].x)}.</p></div>`).join("");
  h += `<div class="c"><h2>Jumlah nomor per bidang minat</h2>${barChart(s)}<p class="m">Jumlah nomor makin kecil berarti makin diminati (terkecil mungkin 9, terbesar 108). Hijau = tiga peringkat teratas, kuning = peringkat 4 sampai 6. Peringkat memakai aturan RANK pada Excel: jumlah yang sama berbagi peringkat.</p></div>`;
  if (Array.isArray(rec.A) && rec.A.length === 9) {
    const J = list(rec.sex);
    const row = (gi, k) => { const p = rec.A[gi].indexOf(k); return p < 0 ? "-" : J[gi][p]; };
    h += `<div class="c"><h2>Pilihan teratas per kelompok</h2><div style="overflow-x:auto"><table class="t" style="width:100%;border-collapse:collapse"><tr><th align="left">Kel.</th><th align="left">Nomor 1</th><th align="left">Nomor 2</th><th align="left">Nomor 3</th><th align="left">Nomor 12</th></tr>${GR.split("").map((l, gi) => `<tr><td><b>${l}</b></td><td>${e(row(gi, 1))}</td><td>${e(row(gi, 2))}</td><td>${e(row(gi, 3))}</td><td>${e(row(gi, 12))}</td></tr>`).join("")}</table></div><p class="m">Daftar pekerjaan mengikuti jenis kelamin peserta (${rec.sex === "Perempuan" ? "perempuan" : "laki-laki"}).</p></div>`;
  }
  if (rec.fav && rec.fav.length) h += `<div class="c"><h2>Pekerjaan favorit menurut peserta</h2><ol>${rec.fav.map(f => `<li>${e(f)}</li>`).join("")}</ol><p class="m">Ditulis bebas oleh peserta; dapat dibandingkan dengan tiga bidang minat tertinggi di atas.</p></div>`;
  h += `<div class="c"><h2>Kesimpulan otomatis</h2><p>Minat pekerjaan paling menonjol: <b>${top.map(c => e(CAT[c].n)).join(", ")}</b>. Minat paling rendah: <b>${s.ord.slice(-2).reverse().map(c => e(CAT[c].n)).join(", ")}</b>.</p><p class="m">Kesimpulan dibuat otomatis dari jumlah nomor dan perlu dipadukan dengan wawancara serta hasil tes lain oleh asesor.</p></div>`;
  return h;
}
const sum = rec => { const s = sc(rec); return s ? `<h3>RMIB</h3><ul><li>Minat tertinggi: <b>${s.ord.slice(0, 3).map(c => e(CAT[c].n)).join(", ")}</b></li></ul>` : ""; };
const ring = rec => { const s = sc(rec); return s ? "Minat: " + s.ord.slice(0, 3).map(c => CAT[c].n).join(", ") : "-"; };
const csv = rec => { const s = sc(rec); return s ? [...s.ord.slice(0, 3).map(c => CAT[c].n), ...s.tot] : Array(15).fill(""); };
const dims = rec => { const s = sc(rec); return s ? s.ord.map(c => ({ c, k: CAT[c].k, n: CAT[c].n, id: CAT[c].id, d: CAT[c].d, x: CAT[c].x, tot: s.tot[c], rank: s.rank[c], p: pct(s.tot[c]) })) : []; };

window.RMIB = { begin, rec, body, sum, ring, csv, dims, _t: { score, pct, CAT, JOB } };
})();
