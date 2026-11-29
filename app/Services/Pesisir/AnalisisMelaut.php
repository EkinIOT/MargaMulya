<?php

namespace App\Services\Pesisir;

/**
 * Penilaian layak melaut untuk nelayan Marga Mulya.
 *
 * Aturan pasti (bukan AI), dinilai per jam sepanjang jendela melaut (berangkat s.d. pulang),
 * dan yang dipakai adalah jam TERBURUK:
 * - Satu indikator BAHAYA -> TIDAK LAYAK.
 * - Satu indikator WASPADA -> HATI-HATI.
 * - Data gelombang atau cuaca tidak terbaca, atau jam melaut di luar jangkauan prakiraan ->
 *   paling baik HATI-HATI (tidak pernah LAYAK tanpa data).
 *
 * Batas dan sumbernya ada di config/pesisir.php dan docs/PESISIR.md.
 */
final class AnalisisMelaut
{
    /** Rumus batas gelombang menurut panjang kapal, Jeong & Im (JMSE 2023, 11:1302). */
    public static function batasGelombangPanjang(float $panjangM): float
    {
        return sqrt(1 + 0.352 * $panjangM) - 1;
    }

    /**
     * @param  array<string, mixed>  $k  config('pesisir.melaut') + zona_waktu
     * @param  array<string, mixed>  $perahu  profil perahu terpilih
     * @param  array<string, mixed>  $zona  zona terpilih
     * @param  array<string, mixed>  $data  cuaca, laut, laut_pesisir (DeretJam|null), bmkg_maritim, gempa, mulai, durasi_jam, sekarang, desa
     * @return array<string, mixed>
     */
    public static function jalankan(array $k, array $perahu, array $zona, array $data): array
    {
        $tz = $k['zona_waktu'] ?? 'Asia/Jakarta';
        $mulai = Waktu::awalJam((int) $data['mulai']);
        $durasi = max(1, min(48, (int) $data['durasi_jam']));
        $selesai = $mulai + $durasi * 3600;
        /** @var DeretJam|null $cuaca */
        $cuaca = $data['cuaca'] ?? null;
        /** @var DeretJam|null $laut */
        $laut = $data['laut'] ?? null;
        $adaCuaca = $cuaca !== null && $cuaca->punya('wind_speed_10m');
        $batas = self::batas($k, $perahu);

        // Beberapa model gelombang (seperti aturan dua peta hutan PasporKebun): keputusan memakai
        // yang TERTINGGI per jam, dan perbedaan besar antarmodel dilaporkan sebagai indikator.
        [$laut, $perModel] = self::gabungModelGelombang($laut, $data['laut_model_lain'] ?? null);
        $adaLaut = $laut !== null && $laut->punya('wave_height');

        $perahuOut = [
            'jenis' => $perahu['kunci'] ?? null,
            'nama' => $perahu['nama'],
            'panjang_m' => $perahu['panjang_m'],
            'batas_angin_kn' => $batas['angin_bahaya'],
            'batas_gelombang_m' => $batas['gelombang_bahaya'],
            'waspada_gelombang_m' => round($batas['gelombang_waspada'], 2),
        ];
        $zonaOut = ['kunci' => $zona['kunci'] ?? null, 'nama' => $zona['nama']];
        $jendela = [
            'berangkat' => Waktu::iso($mulai, $tz), 'pulang' => Waktu::iso($selesai, $tz),
            'label' => Waktu::label($mulai, $tz).' s.d. '.Waktu::jam($selesai, $tz).' WIB', 'durasi_jam' => $durasi,
        ];

        if (! $adaCuaca && ! $adaLaut) {
            return [
                'keputusan' => Level::TIDAK_DIKETAHUI,
                'label' => Level::LABEL_MELAUT[Level::TIDAK_DIKETAHUI],
                'ringkasan' => 'Data angin dan gelombang tidak terbaca, jadi kelayakan melaut belum bisa dinilai. Cek Info BMKG atau tanya syahbandar sebelum berangkat.',
                'perahu' => $perahuOut, 'zona' => $zonaOut, 'jendela' => $jendela,
                'indikator' => [], 'jam' => [], 'saran' => null,
                'sumber' => self::sumber($adaCuaca, $adaLaut, $data),
                'catatan' => self::catatan(),
            ];
        }

        // Penilaian per jam di dalam jendela.
        $perJam = [];
        $hilang = 0;

        for ($ts = $mulai; $ts <= $selesai; $ts += 3600) {
            $jam = self::nilaiJam($k, $batas, $zona, $cuaca, $laut, $ts);

            if ($jam === null) {
                $hilang++;

                continue;
            }

            $perJam[$ts] = $jam;
        }

        $totalJam = $durasi + 1;
        $indikator = self::gabungIndikator($perJam, $tz);

        // Indikator tingkat jendela.
        $indikator[] = ['kunci' => 'bmkg', 'nama' => 'Prakiraan resmi BMKG'] + BmkgMaritim::nilai(
            $data['bmkg_maritim'] ?? null, $mulai, $selesai,
            $batas['angin_bahaya'], $batas['gelombang_bahaya'], $batas['gelombang_waspada'], $k['angin_waspada_kn']);
        $desa = $data['desa'];
        $indikator[] = ['kunci' => 'gempa', 'nama' => 'Gempa dan tsunami (BMKG)'] + Gempa::nilai(
            $data['gempa'] ?? null, $desa['lat'], $desa['lon'], (int) $data['sekarang'],
            $k['radius_tsunami_km'], $k['radius_info_gempa_km'], $k['umur_gempa_jam']);

        $ensembel = $data['ensembel'] ?? null;

        if ($ensembel instanceof DeretJam) {
            $ensembel = ['ensembel' => $ensembel];
        }

        if (is_array($ensembel) && array_filter($ensembel) !== []) {
            $indikator[] = self::peluangEnsembel($k, $batas, array_filter($ensembel), $mulai, $selesai, $tz);
        }

        if ($laut !== null && $adaLaut) {
            $indikator[] = self::ombakLebarPerahu($k, $perahu, $zona, $cuaca, $laut, $mulai, $selesai);
            $indikator[] = self::ombakBuritan($k, $batas, $perahu, $zona, $laut, $data['desa'], $mulai, $selesai, $tz);
        }

        if (count($perModel) >= 2) {
            $indikator[] = self::kesepakatanModel($k, $batas, $perModel, $mulai, $selesai);
        }

        if ($laut !== null && $laut->punya('wind_wave_height')) {
            $indikator[] = self::perkembanganCepat($k, $laut, $mulai, $selesai, $tz);
        }

        if ($k['batas_surut_muara_m'] !== null && ($data['laut_pesisir'] ?? null) instanceof DeretJam) {
            $indikator[] = self::muara($k, $data['laut_pesisir'], $mulai, $selesai, $tz);
        }

        $gelap = [];

        foreach ([$mulai => 'berangkat', $selesai => 'pulang'] as $ts => $nama) {
            if ($cuaca?->nilai($ts, 'is_day') === 0.0) {
                $gelap[] = $nama;
            }
        }

        if ($gelap !== []) {
            $indikator[] = ['kunci' => 'gelap', 'nama' => 'Cahaya', 'status' => Level::INFO,
                'pesan' => 'Waktu '.implode(' dan ', $gelap).' saat gelap: nyalakan lampu navigasi dan bawa senter.'];
        }

        // Keputusan.
        $terburuk = Level::OK;

        foreach ($indikator as $i) {
            if (Level::URUTAN_INDIKATOR[$i['status']] > Level::URUTAN_INDIKATOR[$terburuk]) {
                $terburuk = $i['status'];
            }
        }

        $keputusan = match ($terburuk) {
            Level::BAHAYA => Level::TIDAK_LAYAK,
            Level::WASPADA => Level::HATI_HATI,
            default => Level::LAYAK,
        };

        $kurang = [];

        if (! $adaLaut) {
            $kurang[] = 'data gelombang tidak terbaca';
        }

        if (! $adaCuaca) {
            $kurang[] = 'data angin dan hujan tidak terbaca';
        }

        if ($hilang > $totalJam / 4) {
            $kurang[] = "{$hilang} dari {$totalJam} jam melaut di luar jangkauan prakiraan";
        }

        if ($kurang !== [] && $keputusan === Level::LAYAK) {
            $keputusan = Level::HATI_HATI;
        }

        $saran = self::saran($k, $batas, $zona, $cuaca, $laut, (int) $data['sekarang'], $mulai, $durasi, $perJam, $keputusan, $tz);

        // Tanpa data lengkap, jangan menyarankan jam "tenang" yang tidak bisa dibuktikan.
        if ($kurang !== [] && $saran !== null) {
            $saran = array_diff_key($saran, array_flip([
                'berangkat_tenang', 'berangkat_tenang_label', 'berangkat_tanpa_bahaya', 'berangkat_tanpa_bahaya_label', 'tidak_ada_jendela_48_jam',
            ])) ?: null;
        }

        return [
            'keputusan' => $keputusan,
            'label' => Level::LABEL_MELAUT[$keputusan],
            'ringkasan' => self::ringkasan($keputusan, $indikator, $kurang, $saran),
            'perahu' => $perahuOut,
            'zona' => $zonaOut,
            'jendela' => $jendela,
            'data_kurang' => $kurang,
            'indikator' => $indikator,
            'jam' => array_map(fn ($ts) => [
                'waktu' => Waktu::iso($ts, $tz),
                'jam' => Waktu::jam($ts, $tz),
                'status' => $perJam[$ts]['status'],
                'angin_kn' => self::bulat($perJam[$ts]['nilai']['angin'] ?? null, 1),
                'hembusan_kn' => self::bulat($perJam[$ts]['nilai']['hembusan'] ?? null, 1),
                'arah_angin' => Satuan::namaArah($perJam[$ts]['nilai']['arah_angin'] ?? null),
                'arah_angin_derajat' => self::bulat($perJam[$ts]['nilai']['arah_angin'] ?? null, 0),
                'gelombang_m' => self::bulat($perJam[$ts]['nilai']['gelombang'] ?? null, 2),
                'hujan_mm' => self::bulat($perJam[$ts]['nilai']['hujan'] ?? null, 1),
                'suhu_c' => self::bulat($perJam[$ts]['nilai']['suhu'] ?? null, 1),
            ], array_keys($perJam)),
            'saran' => $saran,
            'sumber' => self::sumber($adaCuaca, $adaLaut, $data),
            'catatan' => self::catatan(),
        ];
    }

    /**
     * @param  array<string, mixed>  $k
     * @param  array<string, mixed>  $perahu
     * @return array<string, float>
     */
    public static function batas(array $k, array $perahu): array
    {
        $gBahaya = (float) $perahu['gelombang_bahaya_m'];

        return [
            'angin_bahaya' => (float) $perahu['angin_bahaya_kn'],
            'gelombang_bahaya' => $gBahaya,
            'gelombang_waspada' => min(self::batasGelombangPanjang((float) $perahu['panjang_m']), 0.8 * $gBahaya),
        ];
    }

    /**
     * Status satu jam. Null bila jam itu tidak punya data sama sekali.
     *
     * @param  array<string, mixed>  $k
     * @param  array<string, float>  $batas
     * @param  array<string, mixed>  $zona
     * @return array{status: string, temuan: list<array<string, mixed>>, nilai: array<string, float|null>}|null
     */
    private static function nilaiJam(array $k, array $batas, array $zona, ?DeretJam $cuaca, ?DeretJam $laut, int $ts): ?array
    {
        $v = [
            'angin' => $cuaca?->nilai($ts, 'wind_speed_10m'),
            'hembusan' => $cuaca?->nilai($ts, 'wind_gusts_10m'),
            'arah_angin' => $cuaca?->nilai($ts, 'wind_direction_10m'),
            'hujan' => $cuaca?->nilai($ts, 'precipitation'),
            'suhu' => $cuaca?->nilai($ts, 'temperature_2m'),
            'kode_cuaca' => $cuaca?->nilai($ts, 'weather_code'),
            'jarak_pandang' => $cuaca?->nilai($ts, 'visibility'),
            'cape' => $cuaca?->nilai($ts, 'cape'),
            'gelombang' => $laut?->nilai($ts, 'wave_height', 3 * 3600),
            'periode' => $laut?->nilai($ts, 'wave_period', 3 * 3600),
            'gel_angin' => $laut?->nilai($ts, 'wind_wave_height', 3 * 3600),
            'arah_gel_angin' => $laut?->nilai($ts, 'wind_wave_direction', 3 * 3600),
            'swell' => $laut?->nilai($ts, 'swell_wave_height', 3 * 3600),
            'arah_swell' => $laut?->nilai($ts, 'swell_wave_direction', 3 * 3600),
            'arus' => Satuan::kmhKeKnot($laut?->nilai($ts, 'ocean_current_velocity')),
            'arah_arus' => $laut?->nilai($ts, 'ocean_current_direction'),
        ];

        if ($v['angin'] === null && $v['gelombang'] === null) {
            return null;
        }

        $t = [];
        $tambah = function (string $kunci, string $nama, string $status, ?float $nilai, string $satuan, string $pesan) use (&$t) {
            $t[] = compact('kunci', 'nama', 'status', 'nilai', 'satuan', 'pesan');
        };

        if ($v['angin'] !== null) {
            $s = $v['angin'] > $batas['angin_bahaya'] ? Level::BAHAYA : ($v['angin'] >= $k['angin_waspada_kn'] ? Level::WASPADA : Level::OK);
            $tambah('angin', 'Kecepatan angin', $s, $v['angin'], 'knot', sprintf('Angin %s knot dari %s (batas BMKG perahu ini %s knot).',
                Satuan::angka($v['angin'], 0), Satuan::namaArah($v['arah_angin']) ?? '-', Satuan::angka($batas['angin_bahaya'], 0)));
        }

        if ($v['hembusan'] !== null) {
            $s = $v['hembusan'] >= $k['hembusan_bahaya_kn'] ? Level::BAHAYA : ($v['hembusan'] >= $k['hembusan_waspada_kn'] ? Level::WASPADA : Level::OK);
            $tambah('hembusan', 'Hembusan angin', $s, $v['hembusan'], 'knot', sprintf('Hembusan hingga %s knot.', Satuan::angka($v['hembusan'], 0)));
        }

        if ($v['gelombang'] !== null) {
            $hs = $v['gelombang'];
            $s = $hs > $batas['gelombang_bahaya'] ? Level::BAHAYA : ($hs > $batas['gelombang_waspada'] ? Level::WASPADA : Level::OK);
            $tambah('gelombang', 'Tinggi gelombang', $s, $hs, 'm', sprintf('Gelombang %s m; sesekali ombak bisa setinggi %s m (batas BMKG %s m).',
                Satuan::angka($hs, 1), Satuan::angka(Fisika::tinggiMaksimum($hs), 1), Satuan::angka($batas['gelombang_bahaya'], 2)));

            if ($v['periode'] !== null && $v['periode'] > 0) {
                $kec = Fisika::kecuraman($hs, $v['periode'], (float) $zona['kedalaman_m']);
                $s = ($kec !== null && $kec >= $k['kecuraman_waspada'] && $hs >= 0.5 * $batas['gelombang_waspada']) ? Level::WASPADA : Level::OK;
                $tambah('kecuraman', 'Kecuraman gelombang', $s, $kec, 'Hs/L', sprintf('Periode %s detik%s.',
                    Satuan::angka($v['periode'], 0), $s === Level::WASPADA ? ': ombak pendek dan curam, perahu mudah terhempas' : ''));
            }
        }

        if (($v['gel_angin'] ?? 0) >= 0.3 && ($v['swell'] ?? 0) >= 0.3 && $v['arah_gel_angin'] !== null && $v['arah_swell'] !== null) {
            $beda = Satuan::bedaArah($v['arah_gel_angin'], $v['arah_swell']);
            $s = $beda >= $k['beda_arah_silang_derajat'] ? Level::WASPADA : Level::OK;
            $tambah('silang', 'Gelombang silang', $s, $beda, 'derajat', $s === Level::WASPADA
                ? sprintf('Ombak angin dan alun datang dari arah berbeda %s derajat: laut bergejolak.', Satuan::angka($beda, 0))
                : 'Ombak angin dan alun searah.');
        }

        if ($v['kode_cuaca'] !== null && in_array((int) $v['kode_cuaca'], [95, 96, 99], true)) {
            $tambah('petir', 'Badai petir', Level::BAHAYA, $v['kode_cuaca'], 'kode WMO', 'Prakiraan badai petir: angin ribut mendadak dan sambaran petir di laut terbuka.');
        } elseif ($v['cape'] !== null && $v['cape'] >= $k['cape_waspada'] && ($v['hujan'] ?? 0) >= 0.5) {
            $tambah('petir', 'Badai petir', Level::WASPADA, $v['cape'], 'J/kg', sprintf('Udara labil (CAPE %s J/kg) dan hujan: waspada awan badai.', Satuan::angka($v['cape'], 0)));
        } elseif ($v['kode_cuaca'] !== null) {
            $tambah('petir', 'Badai petir', Level::OK, $v['kode_cuaca'], 'kode WMO', 'Tidak ada prakiraan badai petir.');
        }

        if ($v['hujan'] !== null) {
            $s = $v['hujan'] >= $k['hujan_waspada_mm_jam'] ? Level::WASPADA : Level::OK;
            $tambah('hujan', 'Hujan', $s, $v['hujan'], 'mm/jam', sprintf('Hujan %s mm/jam.', Satuan::angka($v['hujan'], 1)));
        }

        if ($v['jarak_pandang'] !== null) {
            $jp = $v['jarak_pandang'];
            $s = $jp < $k['jarak_pandang_bahaya_m'] ? Level::BAHAYA : ($jp < $k['jarak_pandang_waspada_m'] ? Level::WASPADA : Level::OK);
            $tambah('jarak_pandang', 'Jarak pandang', $s, $jp, 'm', sprintf('Jarak pandang sekitar %s km.', Satuan::angka($jp / 1000, 1)));
        }

        if ($v['arus'] !== null) {
            $s = $v['arus'] >= $k['arus_waspada_kn'] ? Level::WASPADA : Level::OK;
            $pesan = sprintf('Arus %s knot.', Satuan::angka($v['arus'], 1));

            // Angin melawan arus membuat ombak lebih curam.
            if ($s === Level::OK && $v['arus'] >= 1.0 && ($v['angin'] ?? 0) >= $k['angin_waspada_kn']
                && $v['arah_angin'] !== null && $v['arah_arus'] !== null) {
                $arahAnginKe = fmod($v['arah_angin'] + 180, 360);

                if (Satuan::bedaArah($arahAnginKe, $v['arah_arus']) >= 135) {
                    $s = Level::WASPADA;
                    $pesan .= ' Angin berlawanan dengan arus: ombak menjadi curam.';
                }
            }

            $tambah('arus', 'Arus laut', $s, $v['arus'], 'knot', $pesan);
        }

        $status = Level::OK;

        foreach ($t as $temuan) {
            if (Level::URUTAN_INDIKATOR[$temuan['status']] > Level::URUTAN_INDIKATOR[$status]) {
                $status = $temuan['status'];
            }
        }

        return ['status' => $status, 'temuan' => $t, 'nilai' => $v];
    }

    /**
     * Ambil kondisi terburuk tiap indikator di sepanjang jendela.
     *
     * @param  array<int, array<string, mixed>>  $perJam
     * @return list<array<string, mixed>>
     */
    private static function gabungIndikator(array $perJam, string $tz): array
    {
        $terburuk = [];

        foreach ($perJam as $ts => $jam) {
            foreach ($jam['temuan'] as $t) {
                $lama = $terburuk[$t['kunci']] ?? null;
                $lebihBuruk = $lama === null
                    || Level::URUTAN_INDIKATOR[$t['status']] > Level::URUTAN_INDIKATOR[$lama['status']]
                    || (Level::URUTAN_INDIKATOR[$t['status']] === Level::URUTAN_INDIKATOR[$lama['status']]
                        && in_array($t['kunci'], ['angin', 'hembusan', 'gelombang', 'hujan', 'arus', 'kecuraman', 'cape'], true)
                        && ($t['nilai'] ?? 0) > ($lama['nilai'] ?? 0));

                if ($lebihBuruk) {
                    $terburuk[$t['kunci']] = $t + ['waktu' => Waktu::iso($ts, $tz), 'jam' => Waktu::jam($ts, $tz)];
                }
            }
        }

        foreach ($terburuk as &$t) {
            $t['nilai'] = self::bulat($t['nilai'], 2);
        }

        return array_values($terburuk);
    }

    /**
     * Gabungkan model gelombang utama dengan model pembanding (kolom wave_height_<model>).
     *
     * @return array{0: DeretJam|null, 1: array<string, DeretJam>}
     */
    private static function gabungModelGelombang(?DeretJam $utama, ?DeretJam $lain): array
    {
        $perModel = [];

        if ($utama !== null && $utama->punya('wave_height')) {
            $perModel['utama'] = $utama;
        }

        if ($lain === null || $lain->kosong()) {
            return [$utama, $perModel];
        }

        $kolom = [];

        foreach ($lain->baris as $v) {
            foreach (array_keys($v) as $kunci) {
                if (str_starts_with($kunci, 'wave_height_')) {
                    $kolom[$kunci] = true;
                }
            }
        }

        foreach (array_keys($kolom) as $kunci) {
            $nama = substr($kunci, strlen('wave_height_'));
            $baris = [];

            foreach ($lain->baris as $ts => $v) {
                $baris[$ts] = ['wave_height' => $v[$kunci] ?? null];
            }

            $deret = DeretJam::dariBaris($baris);

            if ($deret->punya('wave_height')) {
                $perModel[$nama] = $deret;
            }
        }

        if ($utama === null || ! $utama->punya('wave_height')) {
            // Model utama gagal: pakai model pembanding tertinggi saja.
            $baris = [];

            foreach ($perModel as $deret) {
                foreach ($deret->baris as $ts => $v) {
                    if ($v['wave_height'] !== null) {
                        $baris[$ts]['wave_height'] = max($baris[$ts]['wave_height'] ?? 0, $v['wave_height']);
                    }
                }
            }

            return [$baris === [] ? $utama : DeretJam::dariBaris($baris), $perModel];
        }

        $baris = $utama->baris;

        foreach ($baris as $ts => &$v) {
            foreach ($perModel as $nama => $deret) {
                if ($nama === 'utama') {
                    continue;
                }

                $h = $deret->nilai($ts, 'wave_height', 3 * 3600);

                if ($h !== null && $h > ($v['wave_height'] ?? -1)) {
                    $v['wave_height'] = $h;
                }
            }
        }

        return [DeretJam::dariBaris($baris), $perModel];
    }

    /**
     * Peluang angin dan hembusan melewati batas dari ensembel multi-model.
     * Ambang 20% / 50% mengikuti cara Whisp (FAO) memakai ambang bertingkat: 50% = lebih mungkin terjadi daripada tidak.
     * Peluang gabungan = rata-rata peluang tiap model (bobot model sama).
     *
     * @param  array<string, mixed>  $k
     * @param  array<string, float>  $batas
     * @param  array<string, DeretJam>  $perModel
     * @return array<string, mixed>
     */
    private static function peluangEnsembel(array $k, array $batas, array $perModel, int $mulai, int $selesai, string $tz): array
    {
        $nama = 'Peluang angin kencang (ensembel multi-model)';
        $perJam = [];
        $ringkasModel = [];
        $anggotaTotal = 0;

        foreach ($perModel as $model => $ens) {
            $maksModel = 0.0;
            $anggotaModel = 0;

            foreach ($ens->rentang($mulai, $selesai) as $ts => $v) {
                $angin = [];
                $hembusan = [];

                foreach ($v as $kunci => $x) {
                    if ($x === null) {
                        continue;
                    }

                    if (preg_match('/^wind_speed_10m(_member\d+)?$/', $kunci)) {
                        $angin[] = $x;
                    } elseif (preg_match('/^wind_gusts_10m(_member\d+)?$/', $kunci)) {
                        $hembusan[] = $x;
                    }
                }

                if (count($angin) < 5) {
                    continue;
                }

                $anggotaModel = max($anggotaModel, count($angin));
                $p = count(array_filter($angin, fn ($x) => $x > $batas['angin_bahaya'])) / count($angin);

                if (count($hembusan) >= 5) {
                    $p = max($p, count(array_filter($hembusan, fn ($x) => $x >= $k['hembusan_bahaya_kn'])) / count($hembusan));
                }

                $perJam[$ts][$model] = $p;
                $maksModel = max($maksModel, $p);
            }

            if ($anggotaModel > 0) {
                $anggotaTotal += $anggotaModel;
                $ringkasModel[$model] = ['anggota' => $anggotaModel, 'peluang_maks' => round($maksModel, 2)];
            }
        }

        if ($ringkasModel === []) {
            return ['kunci' => 'ensembel', 'nama' => $nama, 'status' => Level::INFO, 'pesan' => 'Prakiraan ensembel tidak terbaca.'];
        }

        $maks = 0.0;
        $jamMaks = null;

        foreach ($perJam as $ts => $pm) {
            $p = array_sum($pm) / count($pm);

            if ($p > $maks) {
                [$maks, $jamMaks] = [$p, $ts];
            }
        }

        $label = ['ecmwf_ifs025' => 'ECMWF', 'google_weathernext2_ensemble' => 'Google WeatherNext 2', 'gfs025' => 'NOAA GEFS'];
        $rincian = implode(', ', array_map(fn ($m, $r) => ($label[$m] ?? $m).' '.Satuan::angka($r['peluang_maks'] * 100, 0).'%', array_keys($ringkasModel), $ringkasModel));
        $persen = Satuan::angka($maks * 100, 0);
        $status = $maks >= $k['peluang_bahaya'] ? Level::BAHAYA : ($maks >= $k['peluang_waspada'] ? Level::WASPADA : Level::OK);
        $pesan = $maks > 0
            ? 'Peluang angin di atas '.Satuan::angka($batas['angin_bahaya'], 0).' knot atau hembusan di atas '.Satuan::angka($k['hembusan_bahaya_kn'], 0)
                ." knot {$persen}% dari {$anggotaTotal} skenario ".count($ringkasModel).' model ('.$rincian.')'
                .($jamMaks ? ', tertinggi sekitar jam '.Waktu::jam($jamMaks, $tz) : '').'.'
            : "Tidak satu pun dari {$anggotaTotal} skenario ".count($ringkasModel).' model memperkirakan angin di atas batas.';

        return ['kunci' => 'ensembel', 'nama' => $nama, 'status' => $status, 'nilai' => round($maks, 2), 'satuan' => 'peluang',
            'pesan' => $pesan, 'model' => $ringkasModel]
            + ($jamMaks ? ['jam' => Waktu::jam($jamMaks, $tz), 'waktu' => Waktu::iso($jamMaks, $tz)] : []);
    }

    /**
     * Ombak lebih tinggi dari lebar perahu. Pedoman stabilitas kapal kecil MCA (Inggris): monohull di bawah
     * ±24 m bisa terbalik oleh ombak pecah yang tingginya melebihi lebar kapal. Jumlah ombak seperti itu
     * diperkirakan dengan sebaran Rayleigh: tiap ombak melewati tinggi H dengan peluang exp(−2(H/Hs)²),
     * dan jumlah ombak per jam = 3600 / periode. Hanya jam dengan laut curam atau berbuih (ombak cenderung
     * pecah) yang dihitung.
     *
     * @param  array<string, mixed>  $k
     * @param  array<string, mixed>  $perahu
     * @param  array<string, mixed>  $zona
     * @return array<string, mixed>
     */
    private static function ombakLebarPerahu(array $k, array $perahu, array $zona, ?DeretJam $cuaca, DeretJam $laut, int $mulai, int $selesai): array
    {
        $lebar = (float) ($perahu['lebar_m'] ?? 0);
        $nama = 'Ombak pecah setinggi lebar perahu';

        if ($lebar <= 0) {
            return ['kunci' => 'ombak_lebar', 'nama' => $nama, 'status' => Level::INFO, 'pesan' => 'Lebar perahu belum diisi.'];
        }

        $jumlah = 0.0;
        $jumlahSemua = 0.0;

        for ($ts = $mulai; $ts < $selesai; $ts += 3600) {
            $hs = $laut->nilai($ts, 'wave_height', 3 * 3600);
            $t = $laut->nilai($ts, 'wave_period', 3 * 3600);

            if ($hs === null || $t === null || $hs <= 0 || $t <= 0) {
                continue;
            }

            $n = 3600 / $t * exp(-2 * ($lebar / $hs) ** 2);
            $jumlahSemua += $n;
            $kec = Fisika::kecuraman($hs, $t, (float) $zona['kedalaman_m']);
            $angin = $cuaca?->nilai($ts, 'wind_speed_10m') ?? 0;

            if (($kec !== null && $kec >= $k['kecuraman_waspada']) || $angin >= $k['hembusan_waspada_kn']) {
                $jumlah += $n;
            }
        }

        $status = $jumlah >= $k['ombak_lebar_waspada_jumlah'] ? Level::WASPADA : Level::OK;

        return [
            'kunci' => 'ombak_lebar', 'nama' => $nama, 'status' => $status, 'nilai' => round($jumlah, 1), 'satuan' => 'ombak',
            'pesan' => $status === Level::WASPADA
                ? sprintf('Diperkirakan sekitar %s ombak lebih tinggi dari lebar perahu (%s m) saat laut curam/berbuih. Ombak pecah setinggi itu bisa membalikkan perahu bila menghantam lambung: hadapkan haluan ke ombak.',
                    Satuan::angka($jumlah, 0), Satuan::angka($lebar, 1))
                : sprintf('Ombak yang lebih tinggi dari lebar perahu (%s m) sangat jarang selama melaut (perkiraan %s).',
                    Satuan::angka($lebar, 1), Satuan::angka($jumlahSemua, 1)),
        ];
    }

    /**
     * Ombak dari belakang saat pulang (IMO MSC.1/Circ.1228): perahu bisa "berselancar" di muka ombak lalu
     * berbelok mendadak (broaching) dan terbalik. IMO menyarankan kecepatan di bawah 1,8·√L/cos(180°−α) knot,
     * L panjang kapal (m) dan α sudut antara haluan dan arah datang ombak (0° = ombak dari depan).
     * Pantai Marga Mulya menghadap utara, jadi perjalanan pulang hampir selalu membelakangi ombak: saran
     * kecepatan selalu diberikan (info), dan menjadi Waspada bila ombak sudah di atas batas waspada perahu.
     *
     * @param  array<string, mixed>  $k
     * @param  array<string, float>  $batas
     * @param  array<string, mixed>  $perahu
     * @param  array<string, mixed>  $zona
     * @param  array<string, mixed>  $desa
     * @return array<string, mixed>
     */
    private static function ombakBuritan(array $k, array $batas, array $perahu, array $zona, DeretJam $laut, array $desa, int $mulai, int $selesai, string $tz): array
    {
        $nama = 'Ombak dari belakang saat pulang';
        $panjang = (float) $perahu['panjang_m'];
        $kecepatan = (float) ($perahu['kecepatan_kn'] ?? 0);
        $jarakKm = Satuan::haversineKm((float) $zona['lat'], (float) $zona['lon'], (float) $desa['lat'], (float) $desa['lon']);
        // Perairan dekat pantai: arah pulang = menuju darat (berlawanan dengan arah hadap pantai).
        $haluan = $jarakKm < 8
            ? fmod((float) ($desa['arah_hadap_pantai'] ?? 0) + 180, 360)
            : Satuan::arahKe((float) $zona['lat'], (float) $zona['lon'], (float) $desa['lat'], (float) $desa['lon']);
        $jamPulang = $kecepatan > 0 ? max(1, (int) ceil($jarakKm / 1.852 / $kecepatan)) : 1;
        $terburuk = null;

        for ($ts = max($mulai, $selesai - $jamPulang * 3600); $ts <= $selesai; $ts += 3600) {
            $hs = $laut->nilai($ts, 'wave_height', 3 * 3600);
            $dari = $laut->nilai($ts, 'wave_direction', 3 * 3600);
            $t = $laut->nilai($ts, 'wave_period', 3 * 3600);

            if ($hs === null || $dari === null || $t === null || $t <= 0) {
                continue;
            }

            $alfa = Satuan::bedaArah($haluan, $dari);
            $lambda = Fisika::panjangGelombang($t, (float) $zona['kedalaman_m']);

            if ($alfa < $k['buritan_sudut_min'] || $hs < $k['buritan_hs_min_m'] || $lambda < $k['buritan_panjang_gelombang_min_rasio'] * $panjang) {
                continue;
            }

            $kritis = 1.8 * sqrt($panjang) / max(0.5, abs(cos(deg2rad(180 - $alfa))));

            if ($terburuk === null || $kritis < $terburuk['kritis']) {
                $terburuk = ['ts' => $ts, 'kritis' => $kritis, 'hs' => $hs, 'alfa' => $alfa];
            }
        }

        if ($terburuk === null) {
            return ['kunci' => 'buritan', 'nama' => $nama, 'status' => Level::OK, 'pesan' => 'Tidak ada ombak berarti dari belakang pada perjalanan pulang.'];
        }

        $status = $kecepatan >= $terburuk['kritis'] && $terburuk['hs'] > $batas['gelombang_waspada'] ? Level::WASPADA : Level::INFO;

        return [
            'kunci' => 'buritan', 'nama' => $nama, 'status' => $status, 'nilai' => round($terburuk['kritis'], 1), 'satuan' => 'knot',
            'pesan' => sprintf('Saat pulang ombak %s m datang dari belakang perahu. Jaga kecepatan di bawah %s knot agar perahu tidak terseret muka ombak lalu berbelok mendadak (pedoman IMO MSC.1/Circ.1228).',
                Satuan::angka($terburuk['hs'], 1), Satuan::angka($terburuk['kritis'], 1)),
            'jam' => Waktu::jam($terburuk['ts'], $tz), 'waktu' => Waktu::iso($terburuk['ts'], $tz),
        ];
    }

    /**
     * @param  array<string, mixed>  $k
     * @param  array<string, float>  $batas
     * @param  array<string, DeretJam>  $perModel
     * @return array<string, mixed>
     */
    private static function kesepakatanModel(array $k, array $batas, array $perModel, int $mulai, int $selesai): array
    {
        $maks = [];

        foreach ($perModel as $nama => $deret) {
            $h = array_filter(array_column($deret->rentang($mulai - 3 * 3600, $selesai + 3 * 3600), 'wave_height'), fn ($x) => $x !== null);

            if ($h !== []) {
                $maks[$nama] = max($h);
            }
        }

        $teks = implode(', ', array_map(fn ($n, $h) => ($n === 'utama' ? 'model utama' : str_replace('_', ' ', $n)).' '.Satuan::angka($h, 1).' m', array_keys($maks), $maks));

        if (count($maks) < 2) {
            return ['kunci' => 'model', 'nama' => 'Kesepakatan model gelombang', 'status' => Level::INFO, 'pesan' => 'Hanya satu model gelombang terbaca.'];
        }

        $beda = max($maks) - min($maks);
        $melewati = count(array_filter($maks, fn ($h) => $h > $batas['gelombang_bahaya']));
        $berbeda = $beda >= $k['beda_model_gelombang_m'] || ($melewati > 0 && $melewati < count($maks));
        $status = $berbeda ? Level::WASPADA : Level::OK;
        $pesan = $berbeda
            ? "Model gelombang tidak sepakat ({$teks}); dipakai yang tertinggi."
            : "Model gelombang sepakat ({$teks}).";

        return ['kunci' => 'model', 'nama' => 'Kesepakatan model gelombang', 'status' => $status, 'nilai' => round($beda, 2), 'satuan' => 'm', 'pesan' => $pesan];
    }

    /**
     * Laut cepat memburuk: kriteria "rapid development of sea" (MaxWave/JCOMM, dipakai INCOIS SVAS),
     * di sini berupa pertumbuhan tinggi ombak angin dalam 6 jam.
     *
     * @param  array<string, mixed>  $k
     * @return array<string, mixed>
     */
    private static function perkembanganCepat(array $k, DeretJam $laut, int $mulai, int $selesai, string $tz): array
    {
        $terburuk = null;

        foreach ($laut->rentang($mulai, $selesai) as $ts => $v) {
            $kini = $v['wind_wave_height'] ?? null;
            $lalu = $laut->nilai($ts - 6 * 3600, 'wind_wave_height', 3 * 3600);

            if ($kini === null || $lalu === null) {
                continue;
            }

            $naik = $kini - $lalu;

            if ($terburuk === null || $naik > $terburuk[1]) {
                $terburuk = [$ts, $naik, $lalu, $kini];
            }
        }

        $nama = 'Laut cepat memburuk';

        if ($terburuk === null) {
            return ['kunci' => 'perkembangan', 'nama' => $nama, 'status' => Level::INFO, 'pesan' => 'Data ombak angin tidak cukup untuk menilai perubahan 6 jam.'];
        }

        [$ts, $naik, $lalu, $kini] = $terburuk;
        $cepat = $naik >= $k['naik_ombak_6jam_m'] && $kini >= $lalu * (1 + $k['naik_ombak_6jam_rasio']);

        return [
            'kunci' => 'perkembangan', 'nama' => $nama,
            'status' => $cepat ? Level::WASPADA : Level::OK,
            'nilai' => round($naik, 2), 'satuan' => 'm/6 jam',
            'pesan' => $cepat
                ? sprintf('Ombak angin naik dari %s m ke %s m dalam 6 jam: laut cepat memburuk.', Satuan::angka($lalu, 1), Satuan::angka($kini, 1))
                : 'Tidak ada kenaikan ombak yang cepat.',
            'jam' => Waktu::jam($ts, $tz), 'waktu' => Waktu::iso($ts, $tz),
        ];
    }

    /**
     * @param  array<string, mixed>  $k
     * @return array<string, mixed>
     */
    private static function muara(array $k, DeretJam $pesisir, int $mulai, int $selesai, string $tz): array
    {
        $rendah = [];

        foreach (['berangkat' => $mulai, 'pulang' => $selesai] as $nama => $ts) {
            $sl = $pesisir->nilai($ts, 'sea_level_height_msl');

            if ($sl !== null && $sl < $k['batas_surut_muara_m']) {
                $rendah[] = "{$nama} ".Waktu::jam($ts, $tz).' ('.Satuan::angka($sl, 2).' m)';
            }
        }

        return $rendah === []
            ? ['kunci' => 'muara', 'nama' => 'Air di muara', 'status' => Level::OK, 'pesan' => 'Air di muara cukup saat berangkat dan pulang.']
            : ['kunci' => 'muara', 'nama' => 'Air di muara', 'status' => Level::WASPADA,
                'pesan' => 'Air surut di muara saat '.implode(' dan ', $rendah).': perahu bisa kandas, tunggu air naik.'];
    }

    /**
     * Saran waktu: kapan kondisi memburuk, dan jendela aman terdekat dalam 48 jam.
     *
     * @param  array<string, mixed>  $k
     * @param  array<string, float>  $batas
     * @param  array<string, mixed>  $zona
     * @param  array<int, array<string, mixed>>  $perJam
     * @return array<string, mixed>|null
     */
    private static function saran(array $k, array $batas, array $zona, ?DeretJam $cuaca, ?DeretJam $laut, int $sekarang, int $mulai, int $durasi, array $perJam, string $keputusan, string $tz): ?array
    {
        $out = [];

        foreach ($perJam as $ts => $jam) {
            if ($jam['status'] === Level::BAHAYA) {
                if ($ts > $mulai) {
                    $out['pulang_sebelum'] = Waktu::iso($ts, $tz);
                    $out['pulang_sebelum_label'] = Waktu::label($ts, $tz);
                }
                break;
            }
        }

        if ($keputusan === Level::LAYAK) {
            return $out ?: null;
        }

        // Cari waktu berangkat terdekat yang seluruh jendelanya tanpa BAHAYA (dan, bila ada, tanpa WASPADA).
        $awal = Waktu::awalJam($sekarang + 3599);
        $status = [];

        for ($ts = $awal; $ts <= $awal + (48 + $durasi) * 3600; $ts += 3600) {
            $status[$ts] = self::nilaiJam($k, $batas, $zona, $cuaca, $laut, $ts)['status'] ?? null;
        }

        // Jam berangkat yang diminta tidak disarankan ulang.
        $cari = function (array $dilarang) use ($status, $awal, $durasi, $mulai) {
            for ($s = $awal; $s <= $awal + 48 * 3600; $s += 3600) {
                if ($s === $mulai) {
                    continue;
                }

                $ok = true;

                for ($ts = $s; $ts <= $s + $durasi * 3600; $ts += 3600) {
                    if (($status[$ts] ?? null) === null || in_array($status[$ts], $dilarang, true)) {
                        $ok = false;
                        break;
                    }
                }

                if ($ok) {
                    return $s;
                }
            }

            return null;
        };

        $tenang = $cari([Level::BAHAYA, Level::WASPADA]);
        $tanpaBahaya = $cari([Level::BAHAYA]);

        if ($tenang !== null) {
            $out['berangkat_tenang'] = Waktu::iso($tenang, $tz);
            $out['berangkat_tenang_label'] = Waktu::label($tenang, $tz);
        }

        if ($tanpaBahaya !== null && $tanpaBahaya !== $tenang) {
            $out['berangkat_tanpa_bahaya'] = Waktu::iso($tanpaBahaya, $tz);
            $out['berangkat_tanpa_bahaya_label'] = Waktu::label($tanpaBahaya, $tz);
        }

        if ($tenang === null && $tanpaBahaya === null) {
            $out['tidak_ada_jendela_48_jam'] = true;
        }

        return $out ?: null;
    }

    /**
     * @param  list<array<string, mixed>>  $indikator
     * @param  list<string>  $kurang
     * @param  array<string, mixed>|null  $saran
     */
    private static function ringkasan(string $keputusan, array $indikator, array $kurang, ?array $saran): string
    {
        $bahaya = array_values(array_filter($indikator, fn ($i) => $i['status'] === Level::BAHAYA));
        $waspada = array_values(array_filter($indikator, fn ($i) => $i['status'] === Level::WASPADA));
        $alasan = fn (array $daftar) => implode(' ', array_map(fn ($i) => $i['pesan'].(isset($i['jam']) ? " (sekitar jam {$i['jam']})" : ''), array_slice($daftar, 0, 3)));

        $teks = match ($keputusan) {
            Level::TIDAK_LAYAK => 'TIDAK LAYAK MELAUT. '.$alasan($bahaya),
            Level::HATI_HATI => 'HATI-HATI. '.($waspada !== [] ? $alasan($waspada) : 'Kondisi tampak tenang, tetapi '.implode(', ', $kurang).'.'),
            default => 'LAYAK MELAUT. Angin dan gelombang di bawah batas aman sepanjang jam melaut.',
        };

        if ($saran['pulang_sebelum_label'] ?? null) {
            $teks .= " Kondisi memburuk mulai {$saran['pulang_sebelum_label']}.";
        }

        if ($saran['berangkat_tenang_label'] ?? null) {
            $teks .= " Waktu berangkat yang lebih tenang: {$saran['berangkat_tenang_label']}.";
        } elseif ($saran['berangkat_tanpa_bahaya_label'] ?? null) {
            $teks .= " Paling cepat aman berangkat {$saran['berangkat_tanpa_bahaya_label']} (tetap hati-hati).";
        } elseif ($saran['tidak_ada_jendela_48_jam'] ?? false) {
            $teks .= ' Belum ada waktu aman dalam 2 hari ke depan.';
        }

        return $teks;
    }

    /**
     * @param  array<string, mixed>  $data
     * @return list<array<string, string>>
     */
    private static function sumber(bool $cuaca, bool $laut, array $data): array
    {
        return [
            ['nama' => 'Open-Meteo Forecast (angin, hembusan, suhu, hujan, petir, jarak pandang)', 'status' => $cuaca ? 'terbaca' : 'tidak terbaca'],
            ['nama' => 'Open-Meteo Marine (gelombang, alun, arus)', 'status' => $laut ? 'terbaca' : 'tidak terbaca'],
            ['nama' => 'Model gelombang pembanding (ECMWF WAM, NOAA GFS-Wave)', 'status' => ! empty($data['laut_model_lain']) && ! $data['laut_model_lain']->kosong() ? 'terbaca' : 'tidak terbaca'],
            ['nama' => 'Open-Meteo Ensemble (ECMWF IFS 51, Google WeatherNext 2 64, NOAA GEFS 31 anggota)', 'status' => self::adaEnsembel($data['ensembel'] ?? null) ? 'terbaca' : 'tidak terbaca'],
            ['nama' => 'BMKG Prakiraan Perairan Utara Tangerang', 'status' => ! empty($data['bmkg_maritim']) ? 'terbaca' : 'tidak terbaca'],
            ['nama' => 'BMKG Gempa Terkini', 'status' => ! empty($data['gempa']) ? 'terbaca' : 'tidak terbaca'],
        ];
    }

    /** @return list<string> */
    private static function catatan(): array
    {
        return [
            'Keputusan akhir tetap pada nakhoda. Ikuti peringatan resmi BMKG dan arahan syahbandar.',
            'Wajib bawa pelampung untuk setiap awak, radio atau HP dalam kantong kedap air, dan beri tahu keluarga rencana pulang.',
            'Model cuaca laut tidak menangkap badai lokal yang tumbuh cepat: bila awan hitam mendekat, segera menepi.',
        ];
    }

    private static function adaEnsembel(mixed $e): bool
    {
        if ($e instanceof DeretJam) {
            return ! $e->kosong();
        }

        return is_array($e) && array_filter($e, fn ($d) => $d instanceof DeretJam && ! $d->kosong()) !== [];
    }

    private static function bulat(mixed $v, int $d): ?float
    {
        return is_numeric($v) ? round((float) $v, $d) : null;
    }
}
