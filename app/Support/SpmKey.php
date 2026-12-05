<?php

namespace App\Support;

/**
 * Kunci jawaban dan tabel IQ SPM (Standard Progressive Matrices, 5 set x 12 butir). Sumber: SPM.xls.
 * Soal A1 dan A2 adalah contoh yang sudah terjawab (4 dan 5) dan selalu dihitung benar, sehingga skor mentah
 * minimal 2 dan maksimal 60 (sama dengan berkas Excel). Skor dihitung di server agar kunci tidak terbaca dari kode halaman.
 */
class SpmKey
{
    const KEY = ['A' => [4, 5, 1, 2, 6, 3, 6, 2, 1, 3, 4, 5], 'B' => [2, 6, 1, 2, 1, 3, 5, 6, 4, 3, 4, 5], 'C' => [8, 2, 3, 8, 7, 4, 5, 1, 7, 6, 1, 2], 'D' => [3, 4, 3, 7, 8, 6, 5, 4, 1, 2, 5, 6], 'E' => [7, 6, 8, 2, 1, 5, 1, 6, 3, 2, 4, 5]];

    /** IQ untuk skor mentah 2 sampai 60 (indeks 0 = skor 2). */
    const IQ = [62, 62, 65, 66, 66, 66, 69, 70, 72, 73, 74, 74, 74, 74, 74, 76, 76, 77, 77, 78, 79, 80, 81, 82, 84, 85, 87, 88, 89, 90, 92, 93, 94, 96, 97, 98, 99, 100, 101, 102, 104, 105, 107, 108, 110, 113, 115, 117, 120, 122, 124, 125, 126, 129, 130, 134, 134, 138, 138];

    public static function cat($v)
    {
        if ($v <= 65) {
            return 'Mentally Defective';
        }
        if ($v <= 79) {
            return 'Borderline Defective';
        }
        if ($v <= 90) {
            return 'Low Average';
        }
        if ($v <= 110) {
            return 'Average';
        }
        if ($v <= 119) {
            return 'High Average';
        }
        if ($v <= 127) {
            return 'Superior';
        }
        return $v <= 139 ? 'Very Superior' : 'Genius';
    }

    public static function score(array $A)
    {
        $ok = [];
        $rs = [];
        $tot = 0;
        $p = 0;
        foreach (['A', 'B', 'C', 'D', 'E'] as $s) {
            $n = 0;
            foreach (self::KEY[$s] as $i => $k) {
                $g = ((string) ($A[$p] ?? '') === (string) $k) || ($s === 'A' && $i < 2);
                $ok[] = $g ? 1 : 0;
                if ($g) {
                    $n++;
                }
                $p++;
            }
            $rs[$s] = $n;
            $tot += $n;
        }
        $iq = self::IQ[max($tot, 2) - 2];
        return ['rs' => $rs, 'tot' => $tot, 'iq' => $iq, 'iqc' => self::cat($iq), 'ok' => $ok];
    }
}
