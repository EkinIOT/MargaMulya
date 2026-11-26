<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class TanyaDesaTest extends TestCase
{
    private function konteks(): array
    {
        return [[
            'judul' => 'Alamat kantor desa',
            'isi' => 'Kantor desa berada di Jl. Raya Tanjung Kait.',
            'tautan' => '/profil-desa#peta',
        ]];
    }

    public function test_tanpa_kunci_api_mengembalikan_503(): void
    {
        config(['services.gemini.key' => null]);

        $this->postJson('/tanya-desa', [
            'pertanyaan' => 'Di mana kantor desa?',
            'konteks' => $this->konteks(),
        ])->assertStatus(503);
    }

    public function test_pertanyaan_kosong_ditolak(): void
    {
        $this->postJson('/tanya-desa', ['pertanyaan' => ''])
            ->assertStatus(422);
    }

    public function test_jawaban_ai_dikembalikan_bersama_sumber(): void
    {
        config(['services.gemini.key' => 'kunci-uji', 'services.gemini.model' => 'model-uji']);

        Http::fake([
            'generativelanguage.googleapis.com/*' => Http::response([
                'candidates' => [[
                    'content' => ['parts' => [['text' => 'Kantor desa ada di Jl. Raya Tanjung Kait.']]],
                ]],
            ]),
        ]);

        $this->postJson('/tanya-desa', [
            'pertanyaan' => 'Di mana kantor desa?',
            'konteks' => $this->konteks(),
        ])
            ->assertOk()
            ->assertJsonPath('jawaban', 'Kantor desa ada di Jl. Raya Tanjung Kait.')
            ->assertJsonPath('sumber.0.tautan', '/profil-desa#peta');

        Http::assertSent(fn ($request) => $request->hasHeader('x-goog-api-key', 'kunci-uji')
            && str_contains($request->url(), 'model-uji:generateContent'));
    }
}
