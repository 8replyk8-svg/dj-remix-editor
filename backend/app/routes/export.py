from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse

from app.config import EXPORTS_DIR
from app.mixer import build_mix
from app.models import ExportRequest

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
