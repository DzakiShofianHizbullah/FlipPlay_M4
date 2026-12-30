<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreContentRequest;
use App\Http\Resources\ContentResource;
use App\Models\Content;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\Storage;

class ContentController extends Controller
{
    /**
     * Daftar publik seluruh konten FlipPlay dengan pagination, pencarian, dan filter kategori.
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        $perPage = min(max((int) $request->query('per_page', 8), 1), 50);
        $query = Content::with('user')->latest();

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%")
                    ->orWhere('category', 'like', "%{$search}%");
            });
        }

        if ($category = trim((string) $request->query('category', ''))) {
            $query->where('category', $category);
        }

        return ContentResource::collection($query->paginate($perPage));
    }

    /**
     * Detail satu konten FlipPlay (publik).
     */
    public function show(Content $content): ContentResource
    {
        $content->increment('views_count');

        return new ContentResource($content->load('user'));
    }

    /**
     * Daftar konten milik Creator yang sedang login (atau semua konten untuk Admin).
     */
    public function myContents(Request $request): AnonymousResourceCollection
    {
        /** @var User $user */
        $user = auth('api')->user();
        $perPage = min(max((int) $request->query('per_page', 10), 1), 50);

        $query = Content::with('user')->latest();

        if ($user->role !== 'admin') {
            $query->where('user_id', $user->id);
        }

        return ContentResource::collection($query->paginate($perPage));
    }

    /**
     * Menambahkan konten baru beserta upload cover gambar (FormData).
     */
    public function store(StoreContentRequest $request): JsonResponse
    {
        /** @var User $user */
        $user = auth('api')->user();
        $validated = $request->validated();

        $filePath = $request->file('cover_file')->store('covers', 'public');

        $content = Content::create([
            'user_id' => $user->id,
            'title' => $validated['title'],
            'description' => $validated['description'],
            'category' => $validated['category'],
            'media_type' => $validated['media_type'] ?? 'video',
            'duration' => $validated['duration'] ?? null,
            'file_path' => $filePath,
            'views_count' => 0,
        ]);

        return response()->json([
            'message' => 'Konten FlipPlay berhasil ditambahkan.',
            'data' => new ContentResource($content->load('user')),
        ], 201);
    }

    /**
     * Mengubah konten. Mendukung method spoofing (_method=PATCH) dari FormData.
     * File cover bersifat opsional saat update.
     */
    public function update(StoreContentRequest $request, Content $content): JsonResponse
    {
        /** @var User $user */
        $user = auth('api')->user();

        if ($user->role !== 'admin' && $content->user_id !== $user->id) {
            return response()->json([
                'message' => 'Kamu tidak memiliki izin untuk mengubah konten milik creator lain.',
            ], 403);
        }

        $validated = $request->validated();
        $updateData = collect($validated)->except('cover_file')->all();

        if ($request->hasFile('cover_file')) {
            if ($content->file_path && Storage::disk('public')->exists($content->file_path)) {
                Storage::disk('public')->delete($content->file_path);
            }
            $updateData['file_path'] = $request->file('cover_file')->store('covers', 'public');
        }

        $content->update($updateData);

        return response()->json([
            'message' => 'Konten FlipPlay berhasil diperbarui.',
            'data' => new ContentResource($content->fresh()->load('user')),
        ]);
    }

    /**
     * Menghapus konten beserta file cover dari storage.
     */
    public function destroy(Content $content): JsonResponse
    {
        /** @var User $user */
        $user = auth('api')->user();

        if ($user->role !== 'admin' && $content->user_id !== $user->id) {
            return response()->json([
                'message' => 'Kamu tidak memiliki izin untuk menghapus konten milik creator lain.',
            ], 403);
        }

        if ($content->file_path && Storage::disk('public')->exists($content->file_path)) {
            Storage::disk('public')->delete($content->file_path);
        }

        $content->delete();

        return response()->json([
            'message' => 'Konten FlipPlay berhasil dihapus.',
        ]);
    }
}
