# DJ Remix Editor

Base de una plataforma para separar canciones en stems (vocals, drums, bass,
melodia), detectar BPM/compases automaticamente, y combinar pedazos de
distintas canciones en una mezcla propia — pensado para DJs que quieren
armar mashups y ediciones sin depender de un DAW completo.

**No necesitas ninguna API key.** Todo el procesamiento de audio corre
localmente con modelos open source:
- [Demucs](https://github.com/facebookresearch/demucs) (Meta AI) para separar stems.
- [Librosa](https://librosa.org/) para detectar BPM y compases.

## Que hace ahora mismo (v0.1)

1. Subis una cancion (MP3/WAV/FLAC).
2. El backend detecta BPM, duracion y compases automaticamente.
3. Le das "Separar en stems" y obtenes vocals/drums/bass/other por separado,
   reproducibles individualmente con mute/play en el navegador.
4. El backend ya tiene un endpoint (`/export/mix`) para combinar segmentos
   de distintos stems en una mezcla final — falta la UI de timeline para
   armar eso visualmente (ver seccion "Proximos pasos").

## Arquitectura

```
dj-remix-editor/
├── backend/          FastAPI + Demucs + Librosa
│   ├── main.py        Punto de entrada de la API
│   └── app/
│       ├── audio_analysis.py    BPM y deteccion de compases
│       ├── stem_separation.py   Wrapper de Demucs
│       ├── mixer.py             Combina segmentos en una mezcla
│       └── routes/              Endpoints de la API
└── frontend/         React + Vite + Wavesurfer.js
    └── src/
        ├── App.jsx               Componente principal
        └── components/           Upload, TrackInfo, StemPlayer
```

Ver `docs/ARCHITECTURE.md` para el flujo de datos completo.

## Setup

### Requisitos previos
- Python 3.10+
- Node.js 18+
- **FFmpeg** instalado en el sistema (lo necesita pydub para procesar audio):
  - Windows: `winget install ffmpeg` o descargar de ffmpeg.org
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

La API queda corriendo en `http://localhost:8000`. La primera vez que
separes stems, Demucs va a descargar los pesos del modelo (~80-300MB) —
solo pasa una vez.

> Nota: instalar `torch` (dependencia de Demucs) puede tardar varios
> minutos y pesa varios cientos de MB. Es normal.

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
git commit -m "Base inicial: stem separation + BPM detection"
```

Despues creas un repo vacio en GitHub (sin README, sin .gitignore — ya
tenemos los nuestros) y corres lo que GitHub te muestra, tipicamente:

```bash
git remote add origin https://github.com/TU_USUARIO/dj-remix-editor.git
git branch -M main
git push -u origin main
```

Para compartirlo con tu amigo, le pasas el link del repo o lo agregas
como colaborador en Settings > Collaborators.

## Proximos pasos (para vos y tu amigo)

Esta es la base pedida — bien estructurada para seguir construyendo. Ideas
de por donde seguir, de mas simple a mas ambicioso:

1. **Selector de compases**: usar `get_bar_range_seconds()` (ya existe en
   `audio_analysis.py`) para que el usuario elija "quiero solo los
   primeros 16 compases" antes de separar o exportar.
2. **Timeline visual**: un componente drag-and-drop (tipo CapCut) donde
   arrastras pedazos de stems a una linea de tiempo comun. El backend
   (`/export/mix`) ya acepta una lista de segmentos posicionados en el
   tiempo — falta la interfaz que arme esa lista visualmente.
3. **Persistencia real**: ahora mismo los tracks se guardan en memoria
   (`TRACKS_REGISTRY` en `tracks.py`). Para que sobreviva un reinicio del
   servidor, migrar a SQLite.
4. **Deteccion de estructura**: identificar automaticamente intro/verse/
   chorus/drop/outro (no solo BPM) para sugerir donde cortar.
5. **Export directo a VirtualDJ**: generar el archivo con metadata/cue
   points en el formato que espera VirtualDJ o Serato.

## Licencia

MIT — usalo, modificalo, compartilo como quieras.
