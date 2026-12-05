<?php

namespace App\Support;

/**
 * Kunci jawaban dan tabel IQ CFIT Skala 3 (Bentuk A dan B). Sumber: CFIT_Skala_3A___3B.xls
 * (norma 16 tahun ke atas). Kunci yang sama dipakai untuk bentuk A dan B.
 * Skor dihitung di server agar kunci tidak terbaca dari kode halaman.
 */
class CfitKey
{
    const KEY = ['s1' => ['b', 'c', 'b', 'd', 'e', 'b', 'd', 'b', 'f', 'c', 'b', 'b', 'e'], 's2' => ['be', 'ae', 'ad', 'ce', 'be', 'ad', 'be', 'be', 'ad', 'bd', 'ae', 'cd', 'bc', 'ab'], 's3' => ['e', 'e', 'e', 'b', 'c', 'd', 'e', 'e', 'a', 'a', 'f', 'c', 'c'], 's4' => ['b', 'a', 'd', 'd', 'a', 'b', 'c', 'd', 'a', 'd']];

    const IQ = [38, 40, 43, 45, 47, 48, 52, 55, 57, 60, 63, 67, 70, 72, 75, 78, 81, 85, 88, 91, 94, 96, 100, 103, 106, 109, 113, 116, 119, 121, 124, 128, 131, 133, 137, 140, 142, 145, 149, 152, 155, 157, 161, 165, 167, 169, 173, 176, 179, 183, 183];

    public static function cat($v)
    {
        if ($v <= 69) {
            return 'Mentally Retardation';
        }
        if ($v <= 79) {
            return 'Borderline Defective';
        }
        if ($v <= 89) {
            return 'Low Average';
        }
        if ($v <= 109) {
            return 'Average';
        }
        if ($v <= 119) {
            return 'High Average';
        }
        if ($v <= 139) {
            return 'Superior';
        }
        return $v <= 169 ? 'Very Superior' : 'Genius';
    }

    /** Jawaban dinormalkan: huruf kecil unik terurut (untuk subtes 2 yang memilih dua gambar). */
    private static function norm($a)
    {
        $a = strtolower(preg_replace('/[^a-f]/i', '', (string) $a));
        $c = array_unique(str_split($a));
        sort($c);
        return implode('', $c);
    }

    public static function score(array $A)
    {
        $rs = [];
        $ok = [];
        $tot = 0;
        foreach (['s1', 's2', 's3', 's4'] as $s) {
            $n = 0;
            foreach (self::KEY[$s] as $i => $k) {
                $g = self::norm($A[$s][$i] ?? '') === $k;
                $ok[] = $g ? 1 : 0;
                if ($g) {
                    $n++;
                }
            }
            $rs[$s] = $n;
            $tot += $n;
        }
        $iq = self::IQ[min($tot, 50)];
        return ['rs' => $rs, 'tot' => $tot, 'iq' => $iq, 'iqc' => self::cat($iq), 'ok' => $ok];
    }
}
