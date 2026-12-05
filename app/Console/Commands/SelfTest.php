<?php

namespace App\Console\Commands;

use App\Support\Psikotes;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use PDO;

class SelfTest extends Command
{
    protected $signature = 'psikotes:selftest';

    protected $description = 'Menguji logika psikotes (akun, peran, hasil, log) pada database MySQL khusus uji (SELFTEST_DB, nama harus berakhiran _test; isinya dikosongkan)';

    public function handle()
    {
        $nama = (string) env('SELFTEST_DB', '');
        if ($nama === '' || substr($nama, -5) !== '_test' || $nama === config('database.connections.mysql.database')) {
            $this->error('Uji ini memakai database MySQL KHUSUS uji yang akan DIKOSONGKAN. Buat database kosong berakhiran _test (mis. psikotes_test), lalu jalankan: SELFTEST_DB=psikotes_test php artisan psikotes:selftest');
            return 1;
        }
        config(['database.connections.selftest' => array_merge(config('database.connections.mysql'), ['database' => $nama])]);
        $pdo = DB::connection('selftest')->getPdo();
        foreach (['iq_files', 'links', 'alumni_sessions', 'alumni', 'attempts', 'settings', 'logs', 'results', 'sessions', 'users'] as $t) {
            $pdo->exec("DROP TABLE IF EXISTS $t");
        }
        $s = new Psikotes($pdo, 'KUNCI');
        $s->ensureSchema();

        $ok = 0;
        $fail = 0;
        $cek = function ($nama, $kondisi) use (&$ok, &$fail) {
            if ($kondisi) {
                $ok++;
                $this->line("  [OK]    $nama");
            } else {
                $fail++;
                $this->error("  [GAGAL] $nama");
            }
        };
        $panggil = function ($a, $body = null) use ($s) {
            return $s->handle($a, $body === null ? 'GET' : 'POST', $body === null ? '' : json_encode($body), 'http', 8000);
        };

        $this->info('Menguji logika psikotes...');
        $st = $panggil('status');
        $cek('status awal: belum ada akun', $st['ok'] && $st['setup'] === true);
        $cek('daftar Super Admin dengan kunci salah ditolak', ($panggil('setup', ['key' => 'x', 'u' => 'owner', 'n' => 'Owner', 'p' => 'rahasia1'])['err'] ?? '') === 'kunci');
        $cek('password pendek ditolak', ($panggil('setup', ['key' => 'KUNCI', 'u' => 'owner', 'n' => 'Owner', 'p' => '123'])['err'] ?? '') === 'pw');
        $cek('daftar Super Admin pertama berhasil', $panggil('setup', ['key' => 'KUNCI', 'u' => 'owner', 'n' => 'Owner', 'p' => 'rahasia1'])['ok'] === true);
        $cek('Super Admin kedua lewat setup ditolak', ($panggil('setup', ['key' => 'KUNCI', 'u' => 'hax', 'n' => 'Hax', 'p' => 'rahasia1'])['err'] ?? '') === 'sudah');
        $cek('login lewat tombol peran yang salah ditolak', ($panggil('login', ['role' => 'admin', 'u' => 'owner', 'p' => 'rahasia1'])['err'] ?? '') === 'login');
        $l = $panggil('login', ['role' => 'super', 'u' => 'owner', 'p' => 'rahasia1']);
        $cek('login Super Admin berhasil', $l['ok'] === true && strlen($l['token']) === 48);
        $tk = $l['token'];
        $cek('daftar hasil tanpa token ditolak', ($panggil('list', [])['err'] ?? '') === 'auth');
        $cek('daftar hasil dengan token berhasil', $panggil('list', ['token' => $tk])['ok'] === true);

        $cek('Register mandiri masuk antrean', $panggil('register', ['u' => 'dewi', 'n' => 'Dewi', 'p' => 'dewi1234', 'r' => 'super'])['ok'] === true);
        $cek('pendaftar belum bisa login (menunggu persetujuan)', ($panggil('login', ['role' => 'employee', 'u' => 'dewi', 'p' => 'dewi1234'])['err'] ?? '') === 'pending');
        $cek('Super Admin menyetujui sebagai Admin', $panggil('saveuser', ['token' => $tk, 'u' => 'dewi', 'n' => 'Dewi', 'r' => 'admin', 'p' => '', 'on' => true])['ok'] === true);
        $d = $panggil('login', ['role' => 'admin', 'u' => 'dewi', 'p' => 'dewi1234']);
        $cek('Dewi login sebagai Admin', $d['ok'] === true);
        $cek('Admin tidak boleh membuka daftar pengguna', ($panggil('users', ['token' => $d['token']])['err'] ?? '') === 'izin');
        $cek('Admin boleh mengatur durasi', $panggil('savecfg', ['token' => $d['token'], 'cfg' => ['disc' => 7, 'papi' => 45, 'krp' => ['kolom' => 5, 'angka' => 30, 'detik' => 9]]])['ok'] === true);
        $cfg = $panggil('cfg');
        $cek('durasi tersimpan dan terbaca publik', ($cfg['cfg']['disc'] ?? 0) === 7 && ($cfg['cfg']['krp']['detik'] ?? 0) === 9);

        $disc = $panggil('save', ['token' => $tk, 'test' => 'disc', 'name' => 'Rina', 'age' => '24', 'sex' => 'Perempuan', 'date' => '2026-01-01', 'minutes' => 3.5, 'P' => array_fill(0, 24, 0), 'K' => array_fill(0, 24, 1)]);
        $cek('kandidat mengirim hasil DISC (tanpa login)', $disc['ok'] === true);
        $cek('hasil dengan data tidak valid ditolak', $panggil('save', ['token' => $tk, 'test' => 'papi', 'name' => 'X', 'A' => [0, 1]])['ok'] === false);
        $kr = $panggil('save', ['token' => $tk, 'test' => 'kraepelin', 'name' => 'Rina', 'C' => [['d' => '1234567890', 'a' => '5791']]]);
        $cek('kandidat mengirim hasil Kraepelin', $kr['ok'] === true);
        $ls = $panggil('list', ['token' => $d['token']]);
        $cek('daftar hasil berisi 2 data dengan jawaban', $ls['ok'] === true && count($ls['entries']) === 2 && count($ls['entries'][0]['P']) === 24 && $ls['entries'][1]['C'][0]['a'] === '5791');

        $cek('info jaringan bisa dibaca Admin', $panggil('info', ['token' => $d['token']])['ok'] === true);
        $cek('Admin tidak boleh mengarsipkan hasil', ($panggil('clear', ['token' => $d['token']])['err'] ?? '') === 'izin');
        $ri = $panggil('save', ['token' => $tk, 'test' => 'iq', 'name' => 'IQ Uji', 'A' => array_fill(0, 40, -1), 'edu' => 'S1/D4', 'field' => 'Hukum']);
        $cek('simpan tes penalaran (skor dari server)', ($ri['ok'] ?? false) === true && ($ri['iq']['s'] ?? -1) === 0);
        $asm = ['token' => $tk, 'test' => 'asesmen', 'name' => 'Asesmen Uji', 'M' => array_fill(0, 60, 0), 'L' => array_fill(0, 7, [10, 0, 0, 0, 0, 0, 0, 0]), 'O' => ['n' => array_fill(0, 6, [25, 25, 25, 25]), 'e' => array_fill(0, 6, [40, 20, 20, 20])], 'S' => array_fill(0, 20, ['r' => 3, 'm' => ''])];
        $cek('simpan asesmen gabungan (MBTI, LI, OCHAI, Self Assessment)', ($panggil('save', $asm)['ok'] ?? false) === true);
        $asm['M'] = [0, 1];
        $cek('asesmen dengan data tidak valid ditolak', ($panggil('save', $asm)['ok'] ?? true) === false);
        $ist = ['token' => $tk, 'test' => 'ist', 'name' => 'IST Uji', 'age' => '25', 'edu' => 'S1/D4', 'A' => ['SE' => array_fill(0, 20, 0), 'WA' => array_fill(0, 20, 0), 'AN' => array_fill(0, 20, 0), 'FA' => array_fill(0, 20, 0), 'WU' => array_fill(0, 20, 0), 'ME' => array_fill(0, 20, 0), 'GE' => array_fill(0, 16, 'zzz'), 'RA' => array_fill(0, 20, '35'), 'ZR' => array_fill(0, 20, '')]];
        $r = $panggil('save', $ist);
        $cek('simpan IST dan skor dihitung di server', ($r['ok'] ?? false) === true && isset($r['ist']['rw']['SE']) && $r['ist']['rw']['RA'] === 1);
        $ist['A']['SE'] = [0];
        $cek('IST dengan data tidak valid ditolak', ($panggil('save', $ist)['ok'] ?? true) === false);
        $wp = ['token' => $tk, 'test' => 'wpt', 'name' => 'WPT Uji', 'A' => array_fill(0, 50, '4')];
        $r = $panggil('save', $wp);
        $cek('simpan WPT dan skor dihitung di server', ($r['ok'] ?? false) === true && ($r['wpt']['rs'] ?? -1) === 2);
        $wp['A'] = ['4'];
        $cek('WPT dengan data tidak valid ditolak', ($panggil('save', $wp)['ok'] ?? true) === false);
        $cf = ['token' => $tk, 'test' => 'cfit3b', 'name' => 'CFIT Uji', 'A' => ['s1' => array_fill(0, 13, 'b'), 's2' => array_fill(0, 14, 'be'), 's3' => array_fill(0, 13, 'e'), 's4' => array_fill(0, 10, 'a')]];
        $r = $panggil('save', $cf);
        $cek('simpan CFIT dan skor dihitung di server', ($r['ok'] ?? false) === true && ($r['cfit']['tot'] ?? -1) === 18);
        $cf['A']['s2'] = ['zz'];
        $cek('CFIT dengan data tidak valid ditolak', ($panggil('save', $cf)['ok'] ?? true) === false);
        $sp = ['token' => $tk, 'test' => 'spm', 'name' => 'SPM Uji', 'A' => array_fill(0, 60, '1')];
        $r = $panggil('save', $sp);
        $cek('simpan SPM dan skor dihitung di server', ($r['ok'] ?? false) === true && ($r['spm']['tot'] ?? -1) === 11);
        $sp['A'][30] = '9';
        $cek('SPM dengan nomor pilihan tidak valid ditolak', ($panggil('save', $sp)['ok'] ?? true) === false);
        $rm = ['token' => $tk, 'test' => 'rmib', 'name' => 'RMIB Uji', 'sex' => 'Laki-laki', 'A' => array_fill(0, 9, range(1, 12)), 'fav' => ['Guru', 'Dokter']];
        $r = $panggil('save', $rm);
        $cek('simpan RMIB dan jumlah per bidang dihitung di server', ($r['ok'] ?? false) === true && ($r['rmib']['tot'][0] ?? -1) === 69 && array_sum($r['rmib']['tot'] ?? []) === 702);
        $rm['A'][3][0] = 2;
        $cek('RMIB dengan nomor ganda ditolak', ($panggil('save', $rm)['ok'] ?? true) === false);
        $pid = bin2hex(random_bytes(12));
        $jpg = base64_encode("\xFF\xD8\xFF\xE0" . str_repeat('x', 400));
        $r = $panggil('ppic', ['token' => $tk, 'psid' => $pid, 'img' => 'data:image/jpeg;base64,' . $jpg]);
        $cek('foto pengawasan tersimpan', ($r['ok'] ?? false) === true);
        $cek('foto yang bukan JPEG ditolak', ($panggil('ppic', ['token' => $tk, 'psid' => $pid, 'img' => base64_encode(str_repeat('a', 400))])['ok'] ?? true) === false);
        $cek('foto tanpa login ditolak', ($panggil('ppic', ['psid' => $pid, 'img' => $jpg])['err'] ?? '') === 'auth');
        $cek('penilai dapat memuat foto sesi', count($panggil('pphotos', ['token' => $tk, 'psid' => $pid])['photos'] ?? []) === 1);
        $mn = ['token' => $tk, 'test' => 'wpt', 'name' => 'Pantau Uji', 'A' => array_fill(0, 50, '4'), 'mon' => ['psid' => $pid, 'tab' => 2, 'blur' => 1, 'act' => 3, 'cam' => 1, 'ev' => [['k' => 'tab', 's' => 40, 'd' => 5], ['k' => 'BAD!', 's' => 1]]]];
        $panggil('save', $mn);
        $ls = $panggil('list', ['token' => $tk])['entries'] ?? [];
        $mm = null;
        foreach ($ls as $x) {
            if (($x['name'] ?? '') === 'Pantau Uji') {
                $mm = $x['mon'] ?? null;
            }
        }
        $cek('catatan pengawasan tersimpan bersama hasil', is_array($mm) && ($mm['tab'] ?? -1) === 2 && count($mm['ev'] ?? []) === 1);
        $md = ['token' => $tk, 'test' => 'msdt', 'name' => 'MSDT Uji', 'A' => array_fill(0, 64, 'A')];
        $r = $panggil('save', $md);
        $cek('simpan MSDT dan skor dihitung di server', ($r['ok'] ?? false) === true && ($r['msdt']['gaya'] ?? '') === 'Ds' && ($r['msdt']['ans'] ?? 0) === 64 && ($r['msdt']['j'][0] ?? 0) === 9);
        // Contoh "Bunga" pada MSDT-FIX.xls: jumlah per gaya 13, 9, 9, 4, 7, 9, 6, 9 dan TO/RO/E/O = 28, 31, 31, 13
        $bunga = 'BAAAAAAABAABBBABAAAAABBBBBBABBABBBBBABABABBAAAAABBAAAAABAAAAAAAB';
        $rb = $panggil('save', ['token' => $tk, 'test' => 'msdt', 'name' => 'MSDT Bunga', 'A' => str_split($bunga)]);
        $cek('MSDT contoh Bunga cocok dengan Excel', ($rb['msdt']['j'] ?? []) === [13, 9, 9, 4, 7, 9, 6, 9] && ($rb['msdt']['sum'] ?? []) === [28, 31, 31, 13]);
        $md['A'][5] = 'C';
        $cek('MSDT dengan pilihan selain A atau B ditolak', ($panggil('save', $md)['ok'] ?? true) === false);
        $cek('simpan hasil tanpa login ditolak', ($panggil('save', ['test' => 'papi', 'name' => 'X', 'A' => [0, 1]])['err'] ?? '') === 'auth');
        $im = $panggil('aimport', ['token' => $tk, 'text' => "2023001;Budi;\n2023002;Siti;Rahasia123"]);
        $cek('impor alumni berhasil', ($im['ok'] ?? false) === true && ($im['n'] ?? 0) === 2 && count($im['made']) === 1);
        $al = $panggil('alogin', ['u' => '2023002', 'p' => 'Rahasia123']);
        $cek('alumni dapat masuk', ($al['ok'] ?? false) === true && strlen($al['token']) === 48);
        $cek('alumni salah password ditolak', ($panggil('alogin', ['u' => '2023002', 'p' => 'salahsalah'])['err'] ?? '') === 'alogin');
        $cek('token alumni lolos gerbang simpan', ($panggil('save', ['token' => $al['token'], 'test' => 'papi', 'name' => 'X', 'A' => [0, 1]])['err'] ?? '') !== 'auth');
        $cek('Super Admin terakhir tidak boleh dinonaktifkan', ($panggil('saveuser', ['token' => $tk, 'u' => 'owner', 'n' => 'Owner', 'r' => 'super', 'p' => '', 'on' => false])['err'] ?? '') === 'last');
        $cek('tidak bisa menghapus akun sendiri', ($panggil('deluser', ['token' => $tk, 'u' => 'owner'])['err'] ?? '') === 'self');
        $cek('Super Admin mengarsipkan hasil', $panggil('clear', ['token' => $tk])['ok'] === true && count($panggil('list', ['token' => $tk])['entries']) === 0);
        $lg = $panggil('log', ['token' => $tk]);
        $cek('log aktivitas tercatat', $lg['ok'] === true && count($lg['log']) >= 6);
        $cek('keluar menghapus sesi', $panggil('logout', ['token' => $d['token']])['ok'] === true && ($panggil('list', ['token' => $d['token']])['err'] ?? '') === 'auth');

        $this->newLine();
        if ($fail === 0) {
            $this->info("SEMUA LULUS ($ok pemeriksaan).");
            return self::SUCCESS;
        }
        $this->error("Ada $fail pemeriksaan yang gagal dari " . ($ok + $fail) . '.');
        return self::FAILURE;
    }
}
