# Arquitectura y flujo de datos

## Flujo completo

```
1. Usuario sube cancion.mp3
        |
        v
2. POST /tracks/upload
   - Se guarda en backend/storage/uploads/
   - Librosa analiza: BPM, beats, compases (audio_analysis.py)
   - Devuelve track_id + BPM + compases al frontend
        |
        v
3. POST /stems/separate/{track_id}
   - Demucs procesa el archivo original (stem_separation.py)
   - Genera 4 archivos .wav en backend/storage/stems/
   - Devuelve las rutas de vocals/drums/bass/other
        |
        v
4. Frontend reproduce cada stem con Wavesurfer.js
   - Usuario puede mute/play cada uno por separado
        |
        v
5. (Siguiente feature a construir) Usuario arma una mezcla
   arrastrando pedazos de distintos stems a una timeline
        |
        v
6. POST /export/mix
   - Recibe una lista de "segmentos": que stem, que rango de
     tiempo, en que posicion de la mezcla final (mixer.py)
   - pydub superpone (overlay) todos los segmentos
   - Devuelve el MP3 final listo para descargar
```

## Por que esta separacion

- **audio_analysis.py**: solo se encarga de "entender" el audio (BPM,
  compases). No sabe nada de stems ni de mezclas.
- **stem_separation.py**: solo se encarga de invocar Demucs. Es un wrapper
  fino a proposito, para que si el dia de mañana cambian de Demucs a otro
  modelo (ej. un modelo propio, o una API paga como LALAL.AI), solo hay
  que tocar este archivo.
- **mixer.py**: la logica de "combinar cosas en el tiempo" esta aislada
  aca. Es la pieza que un futuro timeline editor visual va a llamar.

Esta separacion es la que permite que, cuando construyan el editor de
timeline en el frontend, el backend ya tenga todas las piezas necesarias
sin tener que reescribir nada — solo arman la UI que genera la lista de
`segments` que `mixer.py` ya sabe procesar.

## Formato de un "segmento" (la pieza clave para el timeline editor)

```json
{
  "stem_path": "/storage/stems/htdemucs/cancionA/drums.wav",
  "start_sec": 0,
  "end_sec": 16.5,
  "position_ms": 0,
  "volume_db": 0
}
```

Esto dice: "toma el stem de drums de la cancion A, desde el segundo 0
hasta el 16.5, y ponelo al inicio (ms 0) de la mezcla final". Una mezcla
completa es simplemente una lista de estos objetos — por eso el timeline
editor visual, cuando se construya, solo necesita generar esta lista.
