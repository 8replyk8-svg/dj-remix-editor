"""
Esquemas de datos que usa la API (requests y responses).
"""
from pydantic import BaseModel
from typing import Optional


class TrackAnalysis(BaseModel):
    track_id: str
    filename: str
    path: str
    bpm: float
    duration: float
    total_bars: int
    bar_times: list[float]


class StemSet(BaseModel):
    track_id: str
    vocals: str
    drums: str
    bass: str
    other: str


class MixSegment(BaseModel):
    """
    Un pedazo de un stem que va a formar parte de la mezcla final.

    stem_path: ruta al archivo del stem (ej: uno de los devueltos por /stems/separate)
    start_sec / end_sec: que porcion de ese stem usar
    position_ms: en que momento de la linea de tiempo final se coloca
    volume_db: ganancia opcional (positivo = mas fuerte, negativo = mas bajo)
    """
    stem_path: str
    start_sec: float
    end_sec: float
    position_ms: int
    volume_db: Optional[float] = 0.0


class ExportRequest(BaseModel):
    segments: list[MixSegment]
    output_name: str = "mix_final"


class TrimRequest(BaseModel):
    """Recorta un solo archivo (cancion original o un stem) a un rango."""
    path: str
    start_sec: float
    end_sec: float
    output_name: str = "recorte"


class ProcessRequest(BaseModel):
    """Aplica volumen y fade in/out a un clip (boton 'Aplicar')."""
    path: str
    volume_db: float = 0.0
    fade_in_sec: float = 0.0
    fade_out_sec: float = 0.0
    output_name: str = "procesado"
