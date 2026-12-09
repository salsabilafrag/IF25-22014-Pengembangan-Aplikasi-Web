"use client";
import { useState, useRef } from "react";

export default function Ringkas() {
  const [teks, setTeks] = useState("");
  const [memuat, setMemuat] = useState(false);
  const [status, setStatus] = useState("");
  const [galat, setGalat] = useState("");
  const [kategori, setKategori] = useState("");
  const [hasilEdit, setHasilEdit] = useState("");
  const abortRef = useRef(null);

  async function handleRingkas(e) {
    e.preventDefault();
    setGalat("");
    setStatus("Sedang meringkas pengumuman (perkiraan waktu 3–5 detik)...");
    setMemuat(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("http://127.0.0.1:8000/ringkas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ teks }),
        signal: controller.signal,
      });

      if (res.status === 502) {
        setGalat("Layanan AI sedang bermasalah atau gagal memproses respons (502 Bad Gateway). Silakan coba lagi.");
        setStatus("");
        return;
      }

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setGalat(errData.detail ? JSON.stringify(errData.detail) : `Terjadi kesalahan (${res.status}).`);
        setStatus("");
        return;
      }

      const data = await res.json();
      setKategori(data.kategori);
      setHasilEdit(data.poin.map((p) => `- ${p}`).join("\n"));
      setStatus("Ringkasan selesai dibuat.");
    } catch (err) {
      if (err.name === "AbortError") {
        setStatus("Proses ringkasan dibatalkan.");
      } else {
        setGalat("Gagal terhubung ke server API. Pastikan backend FastAPI berjalan di port 8000.");
        setStatus("");
      }
    } finally {
      setMemuat(false);
      abortRef.current = null;
    }
  }

  function handleBatalkan() {
    if (abortRef.current) {
      abortRef.current.abort();
    }
  }

  return (
    <main style={{ maxWidth: 680, margin: "2rem auto", padding: "0 1rem", fontFamily: "sans-serif" }}>
      <h1>Ringkas pengumuman</h1>

      <form onSubmit={handleRingkas}>
        <label htmlFor="teks-pengumuman" style={{ display: "block", marginBottom: 8 }}>
          Teks Pengumuman (50 – 10.900 karakter):
        </label>
        <textarea
          id="teks-pengumuman"
          rows={7}
          value={teks}
          onChange={(e) => setTeks(e.target.value)}
          placeholder="Tempel isi pengumuman di sini (minimal 50 karakter)..."
          required
          minLength={50}
          maxLength={10900}
          style={{ width: "100%", padding: 10, marginBottom: 12, border: "1px solid #999", borderRadius: 4 }}
        />

        <div style={{ display: "flex", gap: 8 }}>
          <button
            type="submit"
            disabled={memuat}
            style={{ padding: "8px 16px", cursor: memuat ? "not-allowed" : "pointer" }}
          >
            {memuat ? "Memuat..." : "Ringkas"}
          </button>

          {memuat && (
            <button type="button" onClick={handleBatalkan} style={{ padding: "8px 16px" }}>
              Batalkan
            </button>
          )}
        </div>
      </form>

      {status && <p style={{ marginTop: 12, color: "#0f5132" }}>{status}</p>}

      {galat && (
        <p role="alert" style={{ marginTop: 12, color: "#842029", background: "#f8d7da", padding: 10 }}>
          {galat}
        </p>
      )}

      {hasilEdit && (
        <section style={{ marginTop: 20, border: "1px solid #ccc", padding: 14, borderRadius: 6 }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <strong>Kategori: {kategori}</strong>
            <span style={{ background: "#e2e3e5", padding: "2px 8px", borderRadius: 4, fontSize: 12 }}>
              Dibuat AI
            </span>
          </div>

          <label htmlFor="hasil-edit" style={{ display: "block", marginBottom: 6 }}>
            Hasil Ringkasan (dapat diedit sebelum digunakan):
          </label>
          <textarea
            id="hasil-edit"
            rows={5}
            value={hasilEdit}
            onChange={(e) => setHasilEdit(e.target.value)}
            style={{ width: "100%", padding: 10, border: "1px solid #999", borderRadius: 4 }}
          />
        </section>
      )}
    </main>
  );
}