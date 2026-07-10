# Kowod — Editor de canciones para DJs

Editor multi-pista para preparar sets antes de una presentacion: separa
canciones en stems (vocals, drums, bass, melodia), arma pistas tipo Vocal /
Instrumental / Bass / Drums / FX / Loops / Ambiente / Samples / Grabacion,
recorta, ajusta volumen y fades, y exporta.

No es un reproductor. No es un mezclador en vivo tipo VirtualDJ. Es un
editor pensado para gente sin experiencia en produccion musical.

**No necesitas ninguna API key.** Todo el procesamiento de audio corre
localmente con modelos open source:
- [Demucs](https://github.com/facebookresearch/demucs) (Meta AI) para separar stems.
- [Librosa](https://librosa.org/) para detectar BPM y compases.

## Que hace ahora mismo (v0.2)

1. Subis una cancion — se analiza BPM y compases automaticamente.
2. Separas en stems con un click — aparecen como pistas Vocal, Instrumental,
   Bass y Drums en el timeline, cada una con su propia waveform.
3. Arrastras la cancion original o cualquier stem desde la biblioteca (panel
   izquierdo) a cualquier pista del timeline — o soltas un archivo de tu
   compu directamente sobre una pista vacia.
4. Cada pista se puede: silenciar, bloquear, duplicar, y reordenar
   (arrastrando la fila).
5. Reproduccion conjunta con Play/Pause/Stop/Retroceder/Avanzar, mas zoom
   del timeline.
6. Seleccionas una pista y en el panel inferior ajustas Volumen, Fade In y
   Fade Out con sliders grandes — "Aplicar" reprocesa el audio de esa pista.

## Que esta listo visualmente pero todavia no procesa audio real

Pitch, Tempo, Ganancia, EQ (3 bandas), Reverb y Delay tienen sliders en el
panel de edicion pero estan deshabilitados — son el siguiente paso logico.
Requieren libreria de DSP (ej. pyrubberband para pitch/tempo, un motor de
efectos de audio para reverb/delay). Volumen y Fade In/Out si son 100%
funcionales porque solo necesitan pydub, que ya esta integrado.

## Arquitectura

```
dj-remix-editor/
├── backend/          FastAPI + Demucs + Librosa + pydub
│   ├── main.py
│   └── app/
│       ├── audio_analysis.py    BPM y deteccion de compases
│       ├── stem_separation.py   Wrapper de Demucs
│       ├── mixer.py             Combina, recorta y procesa clips
│       └── routes/              /tracks, /stems, /export
└── frontend/         React + Vite + Wavesurfer.js
    └── src/
        ├── App.jsx               Estado global y layout
        └── components/
            ├── TopBar.jsx         Logo, nombre de proyecto, exportar
            ├── LibraryPanel.jsx   Biblioteca, upload, drag source
            ├── Timeline.jsx       Regla de tiempo + pistas
            ├── TrackRow.jsx       Una pista: waveform, mute, lock, duplicar
            ├── TransportBar.jsx   Play/Pause/Stop/Loop
            └── BottomPanel.jsx    Sliders de edicion + "Aplicar"
```

Ver `docs/ARCHITECTURE.md` para el flujo de datos completo.

## Setup

### Requisitos previos
- Python 3.10+
- Node.js 18+
- **FFmpeg** instalado en el sistema (lo necesita pydub para procesar audio):
  - Windows: `winget install ffmpeg`
  - Mac: `brew install ffmpeg`
  - Linux: `sudo apt install ffmpeg`

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate  # En Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Se abre en `http://localhost:5173`.

## Subir a GitHub

```bash
cd dj-remix-editor
git init
git add .
git commit -m "Kowod: editor multi-pista"
git remote add origin https://github.com/TU_USUARIO/dj-remix-editor.git
git branch -M main
git push -u origin main
```

## Proximos pasos

1. **Pitch/Tempo real** con pyrubberband o una libreria de time-stretching.
2. **EQ de 3 bandas real** con filtros biquad (scipy.signal o pydub filters).
3. **Reverb/Delay** con un motor de efectos (ej. pedalboard de Spotify).
4. **Playhead sincronizado** visual entre todas las pistas (ahora cada
   pista tiene su propio wavesurfer; sincronizar posicion visual exacta
   entre todas es el siguiente detalle a pulir).
5. **Persistencia real**: los tracks viven en memoria (`TRACKS_REGISTRY`).
   Migrar a SQLite para que sobreviva un reinicio del servidor.
6. **Exportar el proyecto completo** mezclando todas las pistas no
   silenciadas en un solo archivo final (el backend ya tiene `build_mix`
   en `mixer.py` listo para esto).

## Licencia

MIT — usalo, modificalo, compartilo como quieras.
