<?php

namespace App\Support;

/**
 * Skoring MSDT (Management Style Diagnosis Test, W.J. Reddin): 64 pasangan pernyataan A/B yang disusun pada
 * kisi 8 x 8 (soal nomor 8*baris + kolom + 1). Aturan mengikuti berkas MSDT-FIX.xls (sheet "Otomatis Scoring"):
 *  - skor A gaya ke-k = jumlah jawaban "A" pada baris ke-k; skor B gaya ke-k = jumlah jawaban "B" pada kolom ke-k;
 *  - jumlah gaya = A + B + koreksi (1, 2, 1, 0, 3, -1, 0, -4);
 *  - urutan gaya: Ds, Mi, Au, Co, Bu, Dv, Ba, E (huruf A sampai H pada Excel);
 *  - TO = Au + Co + Ba + E, RO = Mi + Co + Dv + E, E = Bu + Dv + Ba + E, O = Ds;
 *  - tiap jumlah dikonversi ke 0 sampai 4 dengan tabel yang sama; konversi di atas 2 dianggap tinggi.
 */
class MsdtKey
{
    const GAYA = ['Ds', 'Mi', 'Au', 'Co', 'Bu', 'Dv', 'Ba', 'E'];
    const KOREKSI = [1, 2, 1, 0, 3, -1, 0, -4];
    /** Urutan hasil menurut (TO tinggi?, RO tinggi?, E tinggi?) = HHH, HHL, HLH, HLL, LHH, LHL, LLH, LLL. */
    const HASIL = ['E', 'Co', 'Ba', 'Au', 'Dv', 'Mi', 'Bu', 'Ds'];

    public static function konv($x)
    {
        if ($x < 30) {
            return 0.0;
        }
        if ($x < 32) {
            return 0.6;
        }
        if ($x === 32) {
            return 1.2;
        }
        if ($x === 33) {
            return 1.8;
        }
        if ($x === 34) {
            return 2.4;
        }
        if ($x === 35) {
            return 3.0;
        }
        return $x < 38 ? 3.6 : 4.0;
    }

    /** $A = 64 jawaban "A", "B", atau "" (belum dijawab). */
    public static function score(array $A)
    {
        $a = array_fill(0, 8, 0);
        $b = array_fill(0, 8, 0);
        $n = 0;
        $A = array_values($A);
        for ($i = 0; $i < 64; $i++) {
            $v = $A[$i] ?? '';
            if ($v === 'A') {
                $a[intdiv($i, 8)]++;
                $n++;
            } elseif ($v === 'B') {
                $b[$i % 8]++;
                $n++;
            }
        }
        $j = [];
        for ($k = 0; $k < 8; $k++) {
            $j[$k] = $a[$k] + $b[$k] + self::KOREKSI[$k];
        }
        // indeks gaya: 0 Ds, 1 Mi, 2 Au, 3 Co, 4 Bu, 5 Dv, 6 Ba, 7 E
        $sum = [$j[2] + $j[3] + $j[6] + $j[7], $j[1] + $j[3] + $j[5] + $j[7], $j[4] + $j[5] + $j[6] + $j[7], $j[0]];
        $cv = [self::konv($sum[0]), self::konv($sum[1]), self::konv($sum[2]), self::konv($sum[3])];
        $i = ($cv[0] > 2 ? 0 : 4) + ($cv[1] > 2 ? 0 : 2) + ($cv[2] > 2 ? 0 : 1);
        return ['a' => $a, 'b' => $b, 'j' => $j, 'sum' => $sum, 'cv' => $cv, 'gaya' => self::HASIL[$i], 'ans' => $n];
    }
}
