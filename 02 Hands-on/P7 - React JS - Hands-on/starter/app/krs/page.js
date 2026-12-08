"use client";

import { useEffect, useState } from "react";

const API_URL = "http://localhost:8000";
const BATAS_SKS = 20 + 6;

export default function HalamanKrs() {
  const [matkul, setMatkul] = useState([]);
  const [status, setStatus] = useState("Memuat mata kuliah...");

  const [kode, setKode] = useState("");
  const [nama, setNama] = useState("");
  const [sks, setSks] = useState("");
  const [galatForm, setGalatForm] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    fetch(`${API_URL}/matkul`)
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

  const totalSks = matkul.reduce((jumlah, m) => jumlah + m.sks, 0);

  async function handleSubmit(e) {
    e.preventDefault();
    setGalatForm("");
    setFieldErrors({}); 

    try {
      const res = await fetch(`${API_URL}/matkul`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kode: kode.trim(),
          nama: nama.trim(),
          sks: Number(sks),
        }),
      });

      if (res.status === 201) {
        const baru = await res.json();
        setMatkul((lama) => [...lama, baru]);
        setKode("");
        setNama("");
        setSks("");
        return;
      }
      if (res.status === 409) {
        setGalatForm("Kode mata kuliah sudah ada.");
        return;
      }
    
      if (res.status === 422) {
        const { detail } = await res.json();
        const errors = {};
        for (const err of detail) {
          const field = err.loc?.[err.loc.length - 1];
          if (field && !errors[field]) errors[field] = err.msg;
        }
        setFieldErrors(errors);
        return;
      }
      setGalatForm("Data tidak valid.");
    } catch (err) {
      console.log("Gagal mengirim data:", err.message);
      setGalatForm("Gagal terhubung ke server.");
    }
  }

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

      <p>
        Total SKS: {totalSks} / {BATAS_SKS}
        {totalSks > BATAS_SKS && " (melebihi batas)"}
      </p>
      
      <form onSubmit={handleSubmit} noValidate>
        <h2>Tambah Mata Kuliah</h2>

        <div>
          <input
            id="kode"
            value={kode}
            onChange={(e) => setKode(e.target.value)}
            placeholder="Kode (IF25-22030)"
          />
          {fieldErrors.kode && <p role="alert">{fieldErrors.kode}</p>}
        </div>

        <div>
          <input
            id="nama"
            value={nama}
            onChange={(e) => setNama(e.target.value)}
            placeholder="Nama"
          />
          {fieldErrors.nama && <p role="alert">{fieldErrors.nama}</p>}
        </div>

        <div>
          <input
            id="sks"
            value={sks}
            onChange={(e) => setSks(e.target.value)}
            placeholder="SKS"
          />
          {fieldErrors.sks && <p role="alert">{fieldErrors.sks}</p>}
        </div>

        <button type="submit">Tambah</button>
        {galatForm && <p role="alert">{galatForm}</p>}
      </form>
    </main>
  );
}