<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreContentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Aturan validasi berbeda antara tambah konten (POST) dan ubah konten (PATCH/PUT).
     * Pada PATCH/PUT, cover_file bersifat opsional sehingga file lama tetap dipertahankan.
     *
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        $isUpdate = $this->isMethod('PATCH') || $this->isMethod('PUT');

        return [
            'title' => [$isUpdate ? 'sometimes' : 'required', 'required', 'string', 'min:3', 'max:150'],
            'description' => [$isUpdate ? 'sometimes' : 'required', 'required', 'string', 'min:10', 'max:2000'],
            'category' => [$isUpdate ? 'sometimes' : 'required', 'required', 'string', 'in:Video Pendek,Podcast,Tutorial,Musik,Dokumenter,Gaming'],
            'media_type' => ['nullable', 'string', 'in:video,audio,series'],
            'duration' => ['nullable', 'string', 'max:20'],
            'cover_file' => [
                $isUpdate ? 'nullable' : 'required',
                'image',
                'mimes:jpg,jpeg,png,webp',
                'max:2048',
            ],
        ];
    }

    /**
     * Pesan error validasi dalam Bahasa Indonesia agar jelas ditampilkan per field di frontend.
     *
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'Judul konten wajib diisi.',
            'title.min' => 'Judul konten minimal 3 karakter.',
            'title.max' => 'Judul konten maksimal 150 karakter.',
            'description.required' => 'Deskripsi konten wajib diisi.',
            'description.min' => 'Deskripsi konten minimal 10 karakter.',
            'description.max' => 'Deskripsi konten maksimal 2000 karakter.',
            'category.required' => 'Kategori konten wajib dipilih.',
            'category.in' => 'Kategori tidak valid. Pilih salah satu kategori yang tersedia.',
            'media_type.in' => 'Tipe media harus video, audio, atau series.',
            'duration.max' => 'Durasi maksimal 20 karakter.',
            'cover_file.required' => 'Gambar cover wajib diunggah.',
            'cover_file.image' => 'File cover harus berupa gambar.',
            'cover_file.mimes' => 'Format gambar harus JPG, JPEG, PNG, atau WEBP.',
            'cover_file.max' => 'Ukuran gambar cover maksimal 2 MB.',
        ];
    }
}
