"""
Separacion de stems usando Demucs (Meta AI, open source).
No requiere API key - el modelo se descarga una vez y corre localmente.

La primera vez que se ejecuta, Demucs descarga los pesos del modelo
(~80-300MB dependiendo del modelo). Despues de eso, todo corre offline.
"""
import subprocess
import sys
from pathlib import Path

STEM_NAMES = ["vocals", "drums", "bass", "other"]


def separate_stems(input_path: str, output_dir: str, model: str = "htdemucs") -> dict:
    """
    Corre Demucs sobre un archivo de audio y separa en 4 stems:
    vocals, drums, bass, other (melodia/instrumentos restantes).

    Devuelve un diccionario {stem_name: filepath}.
    """
    cmd = [
        sys.executable, "-m", "demucs",
        "-n", model,
        "-o", output_dir,
        input_path,
    ]
    result = subprocess.run(cmd, capture_output=True, text=True)

    if result.returncode != 0:
        raise RuntimeError(f"Demucs fallo separando stems: {result.stderr}")

    track_name = Path(input_path).stem
    result_dir = Path(output_dir) / model / track_name

    stems = {}
    for stem in STEM_NAMES:
        stem_path = result_dir / f"{stem}.wav"
        if stem_path.exists():
            stems[stem] = str(stem_path)

    return stems
