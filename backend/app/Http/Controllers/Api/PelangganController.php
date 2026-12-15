<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Pelanggan;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class PelangganController extends Controller
{
    // 1. Tampilkan Daftar Pelanggan + Pencarian
    public function index(Request $request)
    {
        $query = Pelanggan::query()->latest('id');

        if ($search = trim((string) $request->query('search', ''))) {
            $query->where(function ($q) use ($search) {
                $q->where('nama_pelanggan', 'like', "%{$search}%")
                    ->orWhere('kode_pelanggan', 'like', "%{$search}%")
                    ->orWhere('no_hp', 'like', "%{$search}%");
            });
        }

        $daftarPelanggan = $query->get();

        return response()->json([
            'success' => true,
            'data' => $daftarPelanggan,
        ], 200);
    }

    // 2. Simpan Pelanggan Baru
    public function store(Request $request)
    {
        $validated = $request->validate([
            'kode_pelanggan' => 'required|string|max:50|unique:pelanggan,kode_pelanggan',
            'nama_pelanggan' => 'required|string|max:255',
            'no_hp' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:255',
            'alamat' => 'nullable|string',
        ], [
            'kode_pelanggan.required' => 'Kode pelanggan wajib diisi.',
            'kode_pelanggan.unique' => 'Kode pelanggan ini sudah digunakan.',
            'nama_pelanggan.required' => 'Nama pelanggan wajib diisi.',
            'email.email' => 'Format email tidak valid.',
        ]);

        $pelanggan = Pelanggan::create([
            'kode_pelanggan' => strtoupper(trim($validated['kode_pelanggan'])),
            'nama_pelanggan' => trim($validated['nama_pelanggan']),
            'no_hp' => $validated['no_hp'] ?? null,
            'email' => $validated['email'] ?? null,
            'alamat' => $validated['alamat'] ?? null,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Data pelanggan berhasil disimpan.',
            'data' => $pelanggan,
        ], 201);
    }

    // 3. Detail 1 Pelanggan
    public function show(Pelanggan $pelanggan)
    {
        return response()->json([
            'success' => true,
            'data' => $pelanggan,
        ], 200);
    }

    // 4. Perbarui Data Pelanggan
    public function update(Request $request, Pelanggan $pelanggan)
    {
        $validated = $request->validate([
            'kode_pelanggan' => [
                'required',
                'string',
                'max:50',
                Rule::unique('pelanggan', 'kode_pelanggan')->ignore($pelanggan->id),
            ],
            'nama_pelanggan' => 'required|string|max:255',
            'no_hp' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:255',
            'alamat' => 'nullable|string',
        ], [
            'kode_pelanggan.required' => 'Kode pelanggan wajib diisi.',
            'kode_pelanggan.unique' => 'Kode pelanggan ini sudah dipakai pelanggan lain.',
            'nama_pelanggan.required' => 'Nama pelanggan wajib diisi.',
            'email.email' => 'Format email tidak valid.',
        ]);

        $pelanggan->update([
            'kode_pelanggan' => strtoupper(trim($validated['kode_pelanggan'])),
            'nama_pelanggan' => trim($validated['nama_pelanggan']),
            'no_hp' => $validated['no_hp'] ?? null,
            'email' => $validated['email'] ?? null,
            'alamat' => $validated['alamat'] ?? null,
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Data pelanggan berhasil diperbarui.',
            'data' => $pelanggan->fresh(),
        ], 200);
    }

    // 5. Hapus Pelanggan
    public function destroy(Pelanggan $pelanggan)
    {
        $pelanggan->delete();

        return response()->json([
            'success' => true,
            'message' => 'Data pelanggan berhasil dihapus.',
        ], 200);
    }
}
