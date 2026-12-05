<?php

namespace App\Support;

/**
 * Skoring RMIB (Rothwell-Miller Interest Blank): 9 kelompok (A sampai I) x 12 pekerjaan, setiap kelompok diberi
 * nomor urut 1 sampai 12 (1 = paling disukai). Pekerjaan pada urutan ke-p di kelompok ke-g masuk ke bidang
 * minat nomor (p + g) mod 12, sama dengan rumus berkas RMIB.xls (misalnya Out = A1 + B12 + C11 + ... + I5).
 * Jumlah nomor per bidang makin kecil berarti makin diminati. Peringkat memakai aturan RANK Excel (urut naik,
 * nilai sama berbagi peringkat). Hasil tidak rahasia, tetapi dihitung di server agar seragam dengan alat tes lain.
 */
class RmibKey
{
    const BIDANG = ['Out', 'Me', 'Comp', 'Sci', 'Prs', 'Aesth', 'Lit', 'Mus', 'S.S', 'Cler', 'Prac', 'Med'];

    /** Bidang minat untuk pekerjaan urutan ke-$p (0 sampai 11) pada kelompok ke-$g (0 sampai 8). */
    public static function bidang($g, $p)
    {
        return ($p + $g) % 12;
    }

    /**
     * $A = 9 daftar, tiap daftar berisi 12 nomor (nomor untuk pekerjaan urutan 1 sampai 12 pada kelompok itu).
     * Mengembalikan jumlah per bidang (tot), peringkat per bidang (rank), urutan bidang dari yang paling diminati
     * (ord) dan penanda seri pada tiga peringkat teratas (tie).
     */
    public static function score(array $A)
    {
        $tot = array_fill(0, 12, 0);
        $pil = array_fill(0, 12, 0);
        $min = array_fill(0, 12, 99);
        foreach (array_values($A) as $g => $row) {
            foreach (array_values($row) as $p => $r) {
                $c = self::bidang($g, $p);
                $r = (int) $r;
                $tot[$c] += $r;
                if ($r <= 3) {
                    $pil[$c]++;
                }
                if ($r < $min[$c]) {
                    $min[$c] = $r;
                }
            }
        }
        $rank = [];
        for ($c = 0; $c < 12; $c++) {
            $n = 1;
            for ($j = 0; $j < 12; $j++) {
                if ($tot[$j] < $tot[$c]) {
                    $n++;
                }
            }
            $rank[$c] = $n;
        }
        // Urutan: jumlah terkecil lebih dulu. Bila sama: lebih banyak pilihan nomor 1 sampai 3, lalu nomor terkecil, lalu urutan bidang.
        $ord = range(0, 11);
        usort($ord, function ($a, $b) use ($tot, $pil, $min) {
            if ($tot[$a] !== $tot[$b]) {
                return $tot[$a] <=> $tot[$b];
            }
            if ($pil[$a] !== $pil[$b]) {
                return $pil[$b] <=> $pil[$a];
            }
            if ($min[$a] !== $min[$b]) {
                return $min[$a] <=> $min[$b];
            }
            return $a <=> $b;
        });
        $tie = false;
        for ($c = 0; $c < 12; $c++) {
            if ($rank[$c] <= 3) {
                for ($j = 0; $j < 12; $j++) {
                    if ($j !== $c && $tot[$j] === $tot[$c]) {
                        $tie = true;
                    }
                }
            }
        }
        return ['tot' => $tot, 'rank' => $rank, 'ord' => $ord, 'tie' => $tie];
    }
}
