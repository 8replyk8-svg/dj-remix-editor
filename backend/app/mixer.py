"""
Combina multiples segmentos de stems (de una o varias canciones) en
una sola pista final, respetando la posicion en el tiempo de cada uno.

Este es el corazon del "editor de timeline": recibe una lista de
segmentos y los superpone (overlay) para crear la mezcla.
"""
from pydub import AudioSegment


def build_mix(segments: list[dict], output_path: str) -> str:
    """
    segments: lista de dicts con:
      stem_path    -> archivo de audio del stem (ej: drums.wav de la cancion A)
      start_sec    -> desde donde cortar ese stem
      end_sec      -> hasta donde cortar ese stem
      position_ms  -> en que punto de la mezcla final se coloca
      volume_db    -> ajuste de volumen opcional

    Ejemplo de uso: tomar los drums de la Cancion A (compases 0-32) y
    superponerlos con los vocals de la Cancion B (compases 0-32) al
    mismo tiempo -> asi se arma un mashup.
    """
    if not segments:
        raise ValueError("No se recibieron segmentos para mezclar")

    total_length_ms = max(
        s["position_ms"] + int((s["end_sec"] - s["start_sec"]) * 1000)
        for s in segments
    )
    mix = AudioSegment.silent(duration=total_length_ms)

    for s in segments:
        clip = AudioSegment.from_file(s["stem_path"])
        start_ms = int(s["start_sec"] * 1000)
        end_ms = int(s["end_sec"] * 1000)
        clip = clip[start_ms:end_ms]

        if s.get("volume_db"):
            clip = clip + s["volume_db"]

        mix = mix.overlay(clip, position=s["position_ms"])

    mix.export(output_path, format="mp3", bitrate="320k")
    return output_path
