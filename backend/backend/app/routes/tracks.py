import uuid
import shutil
from pathlib import Path
from fastapi import APIRouter, UploadFile, File, HTTPException

from app.config import UPLOADS_DIR
from app.audio_analysis import analyze_track
from app.models import TrackAnalysis

router = APIRouter(prefix="/tracks", tags=["tracks"])

# Registro simple en memoria: track_id -> filepath.
# Para produccion, esto deberia ser una base de datos (SQLite alcanza y sobra).
TRACKS_REGISTRY: dict[str, str] = {}


@router.post("/upload", response_model=TrackAnalysis)
async def upload_track(file: UploadFile = File(...)):
    """
    Sube una cancion, la guarda, y devuelve su analisis (BPM, compases, duracion).
    """
    allowed_ext = {".mp3", ".wav", ".flac", ".m4a"}
    ext = Path(file.filename).suffix.lower()
    if ext not in allowed_ext:
        raise HTTPException(400, f"Formato no soportado: {ext}")

    track_id = str(uuid.uuid4())
    dest_path = UPLOADS_DIR / f"{track_id}{ext}"

    with open(dest_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    TRACKS_REGISTRY[track_id] = str(dest_path)

    analysis = analyze_track(str(dest_path))

    return TrackAnalysis(
        track_id=track_id,
        filename=file.filename,
        path=str(dest_path),
        bpm=analysis["bpm"],
        duration=analysis["duration"],
        total_bars=analysis["total_bars"],
        bar_times=analysis["bar_times"],
    )


@router.get("/{track_id}/path")
async def get_track_path(track_id: str):
    """Utilidad interna para que otras rutas encuentren el archivo original."""
    if track_id not in TRACKS_REGISTRY:
        raise HTTPException(404, "Track no encontrado")
    return {"path": TRACKS_REGISTRY[track_id]}
