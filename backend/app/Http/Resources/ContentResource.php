<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ContentResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $fileUrl = null;
        if ($this->file_path) {
            $fileUrl = str_starts_with($this->file_path, 'http')
                ? $this->file_path
                : url('storage/'.ltrim($this->file_path, '/'));
        }

        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'category' => $this->category,
            'media_type' => $this->media_type,
            'duration' => $this->duration,
            'file_path' => $this->file_path,
            'file_url' => $fileUrl,
            'views_count' => $this->views_count,
            'creator' => $this->whenLoaded('user', fn () => [
                'id' => $this->user->id,
                'name' => $this->user->name,
                'email' => $this->user->email,
            ]),
            'user_id' => $this->user_id,
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
