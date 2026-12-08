from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import Matkul

app = FastAPI(title="API KRS dengan PostgreSQL")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


class MatkulIn(BaseModel):
    kode: str = Field(..., max_length=12)
    nama: str
    sks: int = Field(..., ge=1, le=6)
    deskripsi: str | None = None


class MatkulOut(MatkulIn):
    id: int

    model_config = ConfigDict(from_attributes=True)


@app.get("/matkul", response_model=list[MatkulOut])
def get_all_matkul(db: Session = Depends(get_db)):
    stmt = select(Matkul).order_by(Matkul.id)
    return db.scalars(stmt).all()


@app.post("/matkul", response_model=MatkulOut, status_code=status.HTTP_201_CREATED)
def create_matkul(payload: MatkulIn, db: Session = Depends(get_db)):
    matkul_baru = Matkul(**payload.model_dump())
    db.add(matkul_baru)
    try:
        db.commit()
        db.refresh(matkul_baru)
        return matkul_baru
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Mata kuliah dengan kode '{payload.kode}' sudah terdaftar.",
        )
