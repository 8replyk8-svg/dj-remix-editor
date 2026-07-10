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


def trim_audio(input_path: str, start_sec: float, end_sec: float, output_path: str) -> str:
    """
    Recorta un solo archivo de audio (la cancion original o un stem)
    entre start_sec y end_sec, y lo exporta como mp3.

    Es el equivalente simple a "arrastrar los bordes" en un editor
    tipo TikTok: el usuario elige un rango y se descarga solo eso.
    """
    audio = AudioSegment.from_file(input_path)

    start_ms = int(start_sec * 1000)
    end_ms = int(end_sec * 1000)

    if end_ms <= start_ms:
        raise ValueError("El final del recorte debe ser mayor al inicio")

    trimmed = audio[start_ms:end_ms]
    trimmed.export(output_path, format="mp3", bitrate="320k")
    return output_path


def process_clip(input_path: str, output_path: str, volume_db: float = 0.0,
                  fade_in_sec: float = 0.0, fade_out_sec: float = 0.0) -> str:
    """
    Aplica ajustes basicos a un clip: volumen y fade in/out.
    Es lo que dispara el boton "Aplicar" del panel de edicion.

    NOTA: pitch, tempo, EQ, reverb y delay todavia no estan implementados
    aca - son el siguiente paso logico (requieren libreria de DSP como
    pyrubberband para pitch/tempo, o un procesador de efectos de audio).
    """
    audio = AudioSegment.from_file(input_path)

    if volume_db:
        audio = audio + volume_db
    if fade_in_sec:
        audio = audio.fade_in(int(fade_in_sec * 1000))
    if fade_out_sec:
        audio = audio.fade_out(int(fade_out_sec * 1000))

    audio.export(output_path, format="wav")
    return output_path
