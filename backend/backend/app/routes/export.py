import uuid
from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from app.config import EXPORTS_DIR
from app.mixer import build_mix, trim_audio, process_clip
from app.models import ExportRequest, TrimRequest, ProcessRequest

router = APIRouter(prefix="/export", tags=["export"])


@router.post("/mix")
async def export_mix(request: ExportRequest):
    """
    Recibe una lista de segmentos (stems + rangos + posiciones) y
    devuelve el archivo de audio final combinado.

    Este es el endpoint que usaria el "timeline editor" del frontend
    cuando el usuario arma su mezcla y le da a Exportar.
    """
    output_path = EXPORTS_DIR / f"{request.output_name}.mp3"

    segments = [s.model_dump() for s in request.segments]

    try:
        build_mix(segments, str(output_path))
    except ValueError as e:
        raise HTTPException(400, str(e))
    except Exception as e:
        raise HTTPException(500, f"Error al exportar la mezcla: {e}")

    return FileResponse(
        path=output_path,
        media_type="audio/mpeg",
        filename=output_path.name,
    )


@router.post("/trim")
async def export_trim(request: TrimRequest):
    """
    Recorta un solo archivo (la cancion original o un stem) entre
    start_sec y end_sec, y devuelve el resultado como descarga directa.

    Es lo que usa el editor de recorte estilo TikTok del frontend:
    el usuario arrastra los bordes de una region en la waveform y
    este endpoint devuelve solo ese pedazo.
    """
    output_path = EXPORTS_DIR / f"{request.output_name}.mp3"

    try:
        trim_audio(request.path, request.start_sec, request.end_sec, str(output_path))
    except ValueError as e:
        raise HTTPException(400, str(e))
    except Exception as e:
        raise HTTPException(500, f"Error al recortar: {e}")

    return FileResponse(
        path=output_path,
        media_type="audio/mpeg",
        filename=output_path.name,
    )


@router.post("/process")
async def export_process(request: ProcessRequest):
    """
    Aplica volumen y fade in/out a un clip y devuelve la ruta del
    resultado (no fuerza descarga - se usa para actualizar la pista
    en el timeline con el audio ya procesado).
    """
    output_path = EXPORTS_DIR / f"{request.output_name}_{uuid.uuid4().hex[:8]}.wav"

    try:
        process_clip(
            request.path,
            str(output_path),
            volume_db=request.volume_db,
            fade_in_sec=request.fade_in_sec,
            fade_out_sec=request.fade_out_sec,
        )
    except Exception as e:
        raise HTTPException(500, f"Error al procesar: {e}")

    return {"path": str(output_path)}
