"""
Configuracion central del backend.
Define donde se guardan los archivos subidos, los stems separados,
y las mezclas exportadas.
"""
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
STORAGE_DIR = BASE_DIR / "storage"

UPLOADS_DIR = STORAGE_DIR / "uploads"
STEMS_DIR = STORAGE_DIR / "stems"
EXPORTS_DIR = STORAGE_DIR / "exports"

for directory in (UPLOADS_DIR, STEMS_DIR, EXPORTS_DIR):
    directory.mkdir(parents=True, exist_ok=True)

# Modelo de Demucs a usar. "htdemucs" es el modelo default (4 stems,
# buena calidad, rapido). Otras opciones: "htdemucs_ft" (mas lento, mejor calidad)
DEMUCS_MODEL = "htdemucs"

CORS_ORIGINS = ["http://localhost:5173", "http://127.0.0.1:5173"]
