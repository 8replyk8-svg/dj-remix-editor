"""
DJ Remix Editor - Backend
Punto de entrada de la API. Corre con: uvicorn main:app --reload
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import CORS_ORIGINS, STORAGE_DIR
from app.routes import tracks, stems, export

app = FastAPI(
    title="DJ Remix Editor API",
    description="Separa stems, detecta BPM/compases, y arma mezclas para DJing.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Sirve los archivos de audio (uploads, stems, exports) para que el
# frontend pueda reproducirlos directamente con <audio> o wavesurfer.js
app.mount("/storage", StaticFiles(directory=str(STORAGE_DIR)), name="storage")

app.include_router(tracks.router)
app.include_router(stems.router)
app.include_router(export.router)


@app.get("/")
async def root():
    return {"status": "ok", "message": "DJ Remix Editor API corriendo"}
