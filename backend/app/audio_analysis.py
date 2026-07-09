"""
Analisis de audio con Librosa: detecta BPM, beats y compases (bars).

No requiere ninguna API key - todo el procesamiento es local.
"""
import librosa


def analyze_track(filepath: str) -> dict:
    """
    Carga un archivo de audio y devuelve BPM, duracion y los tiempos
    (en segundos) donde empieza cada compas, asumiendo 4/4.
    """
    y, sr = librosa.load(filepath, sr=None, mono=True)

    tempo, beat_frames = librosa.beat.beat_track(y=y, sr=sr)
    beat_times = librosa.frames_to_time(beat_frames, sr=sr)
    duration = librosa.get_duration(y=y, sr=sr)

    # Asumimos compas de 4/4 -> cada 4 beats es un compas nuevo.
    # NOTA: esto es una aproximacion. Para deteccion de downbeats mas precisa
    # se podria integrar un modelo dedicado (ej. madmom) mas adelante.
    bar_times = beat_times[::4]

    return {
        "bpm": round(float(tempo), 1),
        "duration": round(float(duration), 2),
        "beat_times": beat_times.tolist(),
        "bar_times": bar_times.tolist(),
        "total_bars": len(bar_times),
    }


def get_bar_range_seconds(bar_times: list[float], start_bar: int, num_bars: int, duration: float):
    """
    Convierte un rango de compases (ej: "los primeros 16 compases")
    a un rango de segundos (start_sec, end_sec) que se puede usar
    para recortar el audio o un stem.
    """
    if not bar_times:
        return 0.0, duration

    start = bar_times[start_bar] if start_bar < len(bar_times) else 0.0
    end_index = start_bar + num_bars
    end = bar_times[end_index] if end_index < len(bar_times) else duration

    return start, end
