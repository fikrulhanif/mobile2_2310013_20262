import { API_ENDPOINTS } from "@/config/api";

export interface PelangganData {
  id: number;
  kode_pelanggan: string;
  nama_pelanggan: string;
  no_hp: string | null;
  email: string | null;
  alamat: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface PelangganListResponse {
  success: boolean;
  data: PelangganData[];
}

export interface PelangganFormPayload {
  kode_pelanggan: string;
  nama_pelanggan: string;
  no_hp?: string;
  email?: string;
  alamat?: string;
}

async function handlePelangganResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    if (data?.errors) {
      const firstKey = Object.keys(data.errors)[0];
      const firstMsg = data.errors[firstKey]?.[0];
      if (firstMsg) throw new Error(firstMsg);
    }
    throw new Error(
      data?.message || `Permintaan gagal (HTTP ${response.status}).`,
    );
  }
  return data as T;
}

// 1. Ambil Daftar Pelanggan (Cari)
export async function fetchPelangganApi(
  token: string,
  search = "",
): Promise<PelangganListResponse> {
  const params = new URLSearchParams();
  if (search.trim()) params.append("search", search.trim());
  const query = params.toString();
  const url = query
    ? `${API_ENDPOINTS.PELANGGAN}?${query}`
    : API_ENDPOINTS.PELANGGAN;

  const response = await fetch(url, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  return await handlePelangganResponse<PelangganListResponse>(response);
}

// 2. Ambil Detail 1 Pelanggan (Untuk Mode Edit)
export async function fetchDetailPelangganApi(
  token: string,
  id: number,
): Promise<{ success: boolean; data: PelangganData }> {
  const response = await fetch(`${API_ENDPOINTS.PELANGGAN}/${id}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  return await handlePelangganResponse(response);
}

// 3. Tambah Pelanggan Baru
export async function createPelangganApi(
  token: string,
  payload: PelangganFormPayload,
): Promise<{ success: boolean; message: string; data: PelangganData }> {
  const response = await fetch(API_ENDPOINTS.PELANGGAN, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return await handlePelangganResponse(response);
}

// 4. Perbarui Data Pelanggan
export async function updatePelangganApi(
  token: string,
  id: number,
  payload: PelangganFormPayload,
): Promise<{ success: boolean; message: string; data: PelangganData }> {
  const response = await fetch(`${API_ENDPOINTS.PELANGGAN}/${id}`, {
    method: "PUT",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
  return await handlePelangganResponse(response);
}

// 5. Hapus Pelanggan
export async function deletePelangganApi(
  token: string,
  id: number,
): Promise<{ success: boolean; message: string }> {
  const response = await fetch(`${API_ENDPOINTS.PELANGGAN}/${id}`, {
    method: "DELETE",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  return await handlePelangganResponse(response);
}
