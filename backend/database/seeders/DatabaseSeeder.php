<?php

namespace Database\Seeders;

use App\Models\Content;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Akun demo sesuai kebutuhan Modul 6 (user & creator + admin opsional)
        $viewer = User::updateOrCreate(
            ['email' => 'user@flipplay.test'],
            [
                'name' => 'Dzaki Penonton',
                'password' => Hash::make('password123'),
                'role' => 'user',
            ]
        );

        $creator = User::updateOrCreate(
            ['email' => 'creator@flipplay.test'],
            [
                'name' => 'Dzaki Kreator',
                'password' => Hash::make('password123'),
                'role' => 'creator',
            ]
        );

        $creator2 = User::updateOrCreate(
            ['email' => 'sari@flipplay.test'],
            [
                'name' => 'Sari Studio',
                'password' => Hash::make('password123'),
                'role' => 'creator',
            ]
        );

        User::updateOrCreate(
            ['email' => 'admin@flipplay.test'],
            [
                'name' => 'Admin FlipPlay',
                'password' => Hash::make('password123'),
                'role' => 'admin',
            ]
        );

        Storage::disk('public')->makeDirectory('covers');

        $samples = [
            [
                'user_id' => $creator->id,
                'title' => 'Menjelajah Malang Selatan dalam 24 Jam',
                'description' => 'Perjalanan singkat menyusuri pantai tersembunyi di Malang Selatan, lengkap dengan tips rute, kuliner lokal, dan spot sunset terbaik.',
                'category' => 'Dokumenter',
                'media_type' => 'video',
                'duration' => '14:22',
                'views_count' => 12450,
                'slug' => 'malang-selatan',
                'bg1' => [14, 116, 144],
                'bg2' => [15, 23, 42],
                'accent' => [251, 191, 36],
            ],
            [
                'user_id' => $creator->id,
                'title' => 'Tutorial Cepat REST API Laravel & JWT',
                'description' => 'Panduan praktis membangun autentikasi berbasis JWT, middleware role, dan integrasi CORS agar backend Laravel siap dihubungkan ke frontend.',
                'category' => 'Tutorial',
                'media_type' => 'series',
                'duration' => '22:10',
                'views_count' => 8920,
                'slug' => 'laravel-jwt',
                'bg1' => [234, 88, 12],
                'bg2' => [30, 27, 75],
                'accent' => [254, 215, 170],
            ],
            [
                'user_id' => $creator2->id,
                'title' => 'Podcast Malam: Cerita di Balik Layar Startup',
                'description' => 'Obrolan santai bersama founder muda Indonesia membahas tantangan produk pertama, membangun tim kecil, dan menjaga ritme belajar.',
                'category' => 'Podcast',
                'media_type' => 'audio',
                'duration' => '41:05',
                'views_count' => 6340,
                'slug' => 'podcast-startup',
                'bg1' => [124, 58, 237],
                'bg2' => [17, 24, 39],
                'accent' => [196, 181, 253],
            ],
            [
                'user_id' => $creator->id,
                'title' => 'Lo-Fi Senja Kampus - Mixtape Belajar',
                'description' => 'Kumpulan instrumen lo-fi hangat berdurasi panjang untuk menemani ngoding, mengerjakan laporan praktikum, atau membaca buku.',
                'category' => 'Musik',
                'media_type' => 'audio',
                'duration' => '58:00',
                'views_count' => 24100,
                'slug' => 'lofi-senja',
                'bg1' => [225, 29, 72],
                'bg2' => [24, 24, 27],
                'accent' => [253, 164, 175],
            ],
            [
                'user_id' => $creator2->id,
                'title' => 'Setup Desk Minimalis Mahasiswa Informatika',
                'description' => 'Inspirasi menata meja belajar dan coding yang nyaman dengan anggaran terjangkau, termasuk manajemen kabel dan pencahayaan.',
                'category' => 'Video Pendek',
                'media_type' => 'video',
                'duration' => '08:45',
                'views_count' => 15780,
                'slug' => 'desk-setup',
                'bg1' => [16, 185, 129],
                'bg2' => [15, 23, 42],
                'accent' => [167, 243, 208],
            ],
            [
                'user_id' => $creator->id,
                'title' => 'Membangun Frontend Tanpa Framework dengan Fetch',
                'description' => 'Kupas tuntas pola apiFetch terpusat, penanganan error validasi 422 per field, pencegahan double-submit, dan keamanan dasar XSS.',
                'category' => 'Tutorial',
                'media_type' => 'video',
                'duration' => '18:30',
                'views_count' => 7510,
                'slug' => 'vanilla-fetch',
                'bg1' => [37, 99, 235],
                'bg2' => [15, 23, 42],
                'accent' => [191, 219, 254],
            ],
            [
                'user_id' => $creator2->id,
                'title' => 'Review Indie Game Buatan Developer Lokal',
                'description' => 'Mencoba tiga game indie karya studio Indonesia yang baru rilis tahun ini dengan visual unik dan soundtrack memukau.',
                'category' => 'Gaming',
                'media_type' => 'video',
                'duration' => '16:12',
                'views_count' => 9820,
                'slug' => 'indie-game',
                'bg1' => [217, 70, 239],
                'bg2' => [17, 24, 39],
                'accent' => [245, 208, 254],
            ],
            [
                'user_id' => $creator->id,
                'title' => 'Jejak Kuliner Malam Pasar Besar',
                'description' => 'Berburu makanan legendaris yang buka sejak era 80-an hingga sekarang di sudut kota Malang bersama kru FlipPlay.',
                'category' => 'Dokumenter',
                'media_type' => 'series',
                'duration' => '19:40',
                'views_count' => 11340,
                'slug' => 'kuliner-malam',
                'bg1' => [245, 158, 11],
                'bg2' => [28, 25, 23],
                'accent' => [254, 243, 199],
            ],
            [
                'user_id' => $creator2->id,
                'title' => 'Akustik Ruang Tengah: Cover Lagu Nusantara',
                'description' => 'Sesi live akustik intim dengan aransemen segar lagu daerah yang dipadukan dengan gitar klasik dan cajon.',
                'category' => 'Musik',
                'media_type' => 'video',
                'duration' => '11:08',
                'views_count' => 5430,
                'slug' => 'akustik-nusantara',
                'bg1' => [20, 184, 166],
                'bg2' => [17, 24, 39],
                'accent' => [204, 251, 241],
            ],
            [
                'user_id' => $creator->id,
                'title' => 'Tips Editing Warna Sinematik untuk Pemula',
                'description' => 'Cara mudah memahami color grading dasar agar video vlog dan konten pendek terlihat lebih hidup dan konsisten.',
                'category' => 'Video Pendek',
                'media_type' => 'video',
                'duration' => '09:55',
                'views_count' => 8215,
                'slug' => 'color-grading',
                'bg1' => [79, 70, 229],
                'bg2' => [15, 23, 42],
                'accent' => [199, 210, 254],
            ],
        ];

        foreach ($samples as $index => $item) {
            $relativePath = 'covers/seed-'.$item['slug'].'.png';
            $fullPath = Storage::disk('public')->path($relativePath);

            if (! file_exists($fullPath)) {
                $this->generateCoverImage(
                    $fullPath,
                    $item['category'],
                    $item['title'],
                    $item['bg1'],
                    $item['bg2'],
                    $item['accent']
                );
            }

            Content::updateOrCreate(
                ['title' => $item['title']],
                [
                    'user_id' => $item['user_id'],
                    'description' => $item['description'],
                    'category' => $item['category'],
                    'media_type' => $item['media_type'],
                    'duration' => $item['duration'],
                    'file_path' => $relativePath,
                    'views_count' => $item['views_count'],
                    'created_at' => now()->subHours(count($samples) - $index),
                    'updated_at' => now()->subHours(count($samples) - $index),
                ]
            );
        }

        // Pastikan variabel viewer terpakai untuk dokumentasi
        unset($viewer);
    }

    /**
     * Membuat gambar cover lokal beresolusi 800x450 (16:9) menggunakan ekstensi PHP GD.
     *
     * @param  array<int, int>  $bg1
     * @param  array<int, int>  $bg2
     * @param  array<int, int>  $accent
     */
    private function generateCoverImage(
        string $path,
        string $category,
        string $title,
        array $bg1,
        array $bg2,
        array $accent
    ): void {
        $width = 800;
        $height = 450;
        $img = imagecreatetruecolor($width, $height);

        // Background gradient diagonal
        for ($y = 0; $y < $height; $y++) {
            $t = $y / $height;
            $r = (int) ($bg1[0] * (1 - $t) + $bg2[0] * $t);
            $g = (int) ($bg1[1] * (1 - $t) + $bg2[1] * $t);
            $b = (int) ($bg1[2] * (1 - $t) + $bg2[2] * $t);
            $color = imagecolorallocate($img, $r, $g, $b);
            imageline($img, 0, $y, $width, $y, $color);
        }

        // Ornamen lingkaran dekoratif transparan
        imagealphablending($img, true);
        $circle1 = imagecolorallocatealpha($img, $accent[0], $accent[1], $accent[2], 95);
        imagefilledellipse($img, 690, 95, 300, 300, $circle1);
        $circle2 = imagecolorallocatealpha($img, 255, 255, 255, 112);
        imagefilledellipse($img, 90, 380, 220, 220, $circle2);

        // Ikon play di kanan atas
        $playBg = imagecolorallocatealpha($img, 255, 255, 255, 90);
        imagefilledellipse($img, 700, 355, 76, 76, $playBg);
        $white = imagecolorallocate($img, 255, 255, 255);
        $triangle = [
            690, 336,
            690, 374,
            722, 355,
        ];
        imagefilledpolygon($img, $triangle, $white);

        // Label brand & kategori
        $accentColor = imagecolorallocate($img, $accent[0], $accent[1], $accent[2]);
        imagestring($img, 5, 48, 42, 'FLIPPLAY', $accentColor);
        imagestring($img, 4, 48, 72, strtoupper($category), $white);

        // Judul (wordwrap sederhana agar rapi)
        $lines = explode("\n", wordwrap($title, 34, "\n", true));
        $y = 215;
        foreach (array_slice($lines, 0, 3) as $line) {
            imagestring($img, 5, 48, $y, $line, $white);
            $y += 28;
        }

        // Garis aksen bawah
        imagefilledrectangle($img, 48, 365, 160, 371, $accentColor);

        imagepng($img, $path);
        imagedestroy($img);
    }
}
