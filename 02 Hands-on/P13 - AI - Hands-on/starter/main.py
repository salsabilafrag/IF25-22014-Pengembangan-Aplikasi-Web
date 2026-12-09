import os
from typing import Literal
import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, ValidationError

load_dotenv()
MODE = os.environ.get("LLM_MODE", "tiruan")
LLM_BASE_URL = os.environ.get("LLM_BASE_URL", "http://localhost:11434/v1").rstrip("/")
LLM_MODEL = os.environ.get("LLM_MODEL", "llama3.2")
LLM_API_KEY = os.environ.get("LLM_API_KEY", "")

app = FastAPI(title="API Ringkas")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# TODO 1: model TeksIn (teks 50 sampai 4000 + 100A karakter -> NIM 124140069, A = 69 -> max 10900)
#         dan Ringkasan (poin 1..3, kategori Literal)
#         POST /ringkas: bila MODE == "tiruan", kembalikan Ringkasan contoh
class TeksIn(BaseModel):
    teks: str = Field(..., min_length=50, max_length=10900)


class Ringkasan(BaseModel):
    poin: list[str] = Field(..., min_length=1, max_length=3)
    kategori: Literal["Akademik", "Kemahasiswaan", "Beasiswa", "Umum"]


SISTEM_PROMPT = (
    "Kamu adalah asisten ringkasan pengumuman kampus. "
    "Ringkas teks pengumuman yang diberikan menjadi 1 sampai 3 poin inti yang singkat dan jelas, "
    "serta tentukan satu kategori yang paling sesuai dari pilihan berikut: "
    "'Akademik', 'Kemahasiswaan', 'Beasiswa', atau 'Umum'. "
    "Balas HANYA dengan JSON murni tanpa blok markdown dengan format persis seperti ini: "
    '{"poin": ["poin 1", "poin 2"], "kategori": "Akademik"}'
)


# TODO 2: fungsi async tanya_llm(sistem, isi) dengan httpx ke LLM_BASE_URL/chat/completions,
#         prompt sistem yang meminta JSON, validasi dengan Ringkasan.model_validate_json, 502 bila gagal
async def tanya_llm(sistem: str, isi: str) -> Ringkasan:
    headers = {"Content-Type": "application/json"}
    if LLM_API_KEY:
        headers["Authorization"] = f"Bearer {LLM_API_KEY}"

    payload = {
        "model": LLM_MODEL,
        "messages": [
            {"role": "system", "content": sistem},
            {"role": "user", "content": isi},
        ],
        "temperature": 0.2,
    }

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(
                f"{LLM_BASE_URL}/chat/completions",
                headers=headers,
                json=payload,
            )
            resp.raise_for_status()
            data = resp.json()

        konten = data["choices"][0]["message"]["content"].strip()
        if konten.startswith("```"):
            konten = konten.strip("`")
            if konten.startswith("json"):
                konten = konten[4:].strip()

        return Ringkasan.model_validate_json(konten)
    except (httpx.HTTPError, KeyError, IndexError, ValidationError, ValueError) as e:
        raise HTTPException(
            status_code=502,
            detail=f"Gagal memproses respons dari layanan LLM: {e}",
        )


@app.post("/ringkas", response_model=Ringkasan)
async def ringkas_pengumuman(body: TeksIn):
    if MODE == "tiruan":
        return Ringkasan(
            poin=[
                "Pengumuman telah diterima dan diringkas dalam mode tiruan.",
                "Pastikan memeriksa tanggal penting dan ketentuan yang berlaku.",
            ],
            kategori="Akademik",
        )
    return await tanya_llm(SISTEM_PROMPT, body.teks)