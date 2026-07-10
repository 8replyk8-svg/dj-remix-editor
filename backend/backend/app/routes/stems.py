from fastapi import APIRouter, HTTPException

from app.config import STEMS_DIR, DEMUCS_MODEL
from app.stem_separation import separate_stems
from app.models import StemSet
from app.routes.tracks import TRACKS_REGISTRY

router = APIRouter(prefix="/stems", tags=["stems"])


@router.post("/separate/{track_id}", response_model=StemSet)
async def separate_track(track_id: str):
    """
    Separa un track ya subido en sus 4 stems: vocals, drums, bass, other.

    OJO: esto corre un modelo de deep learning (Demucs) y puede tardar
    entre 30 segundos y varios minutos dependiendo de la duracion de la
    cancion y si tenes GPU disponible.
    """
    if track_id not in TRACKS_REGISTRY:
        raise HTTPException(404, "Track no encontrado. Subilo primero con /tracks/upload")

    input_path = TRACKS_REGISTRY[track_id]

    try:
        stems = separate_stems(input_path, str(STEMS_DIR), model=DEMUCS_MODEL)
    except RuntimeError as e:
        raise HTTPException(500, str(e))

    if len(stems) < 4:
        raise HTTPException(500, "La separacion de stems no genero los 4 archivos esperados")

    return StemSet(
        track_id=track_id,
        vocals=stems["vocals"],
        drums=stems["drums"],
        bass=stems["bass"],
        other=stems["other"],
    )
