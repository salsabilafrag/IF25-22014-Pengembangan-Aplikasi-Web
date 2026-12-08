"use client";

import { useEffect, useState } from "react";

export default function HalamanKrs() {
  const [matkul, setMatkul] = useState([]);
  const [status, setStatus] = useState("Memuat mata kuliah...");

  useEffect(() => {
    fetch("http://localhost:8000/matkul")
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        console.log("Berhasil mengambil data:", data);
        setMatkul(data);
        setStatus("");
      })
      .catch((err) => {
        console.log("Gagal mengambil data:", err.message);
        setStatus("Gagal memuat mata kuliah.");
      });
  }, []);

  return (
    <main>
      <h1>KRS</h1>
      {status && <p role="status">{status}</p>}
      <table>
        <thead>
          <tr><th>Kode</th><th>Nama</th><th>SKS</th></tr>
        </thead>
        <tbody>
          {matkul.map((m) => (
            <tr key={m.kode}><td>{m.kode}</td><td>{m.nama}</td><td>{m.sks}</td></tr>
          ))}
        </tbody>
      </table>
    </main>
  );
}