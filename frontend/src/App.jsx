import { useState } from "react";
import UploadZone from "./components/UploadZone";
import TrackInfo from "./components/TrackInfo";
import StemPlayer from "./components/StemPlayer";
import "./styles.css";

const STEM_COLORS = {
  vocals: "#D4537E",
  drums: "#1D9E75",
  bass: "#378ADD",
  other: "#BA7517",
};

export default function App() {
  const [track, setTrack] = useState(null);
  const [stems, setStems] = useState(null);

  function handleNewTrack(newTrack) {
    setTrack(newTrack);
    setStems(null);
  }

  return (
    <div className="app">
      <header>
        <h1>DJ Remix Editor</h1>
        <p className="subtitle">
          Sube una cancion, separala en stems, y arma tu propia mezcla.
        </p>
      </header>

      <UploadZone onTrackUploaded={handleNewTrack} />

      {track && (
        <TrackInfo track={track} onStemsReady={setStems} />
      )}

      {stems && (
        <div className="stems-panel">
          <h2>Stems separados</h2>
          <StemPlayer label="Vocals" filepath={stems.vocals} color={STEM_COLORS.vocals} />
          <StemPlayer label="Drums" filepath={stems.drums} color={STEM_COLORS.drums} />
          <StemPlayer label="Bass" filepath={stems.bass} color={STEM_COLORS.bass} />
          <StemPlayer label="Other (melodia)" filepath={stems.other} color={STEM_COLORS.other} />

          {/*
            TODO (siguiente paso a construir):
            Un timeline editor donde arrastres pedazos de estos stems
            -y de stems de otra cancion- a una linea de tiempo comun,
            para armar mashups. La funcion buildMix() del backend
            (app/mixer.py) ya soporta combinar multiples segmentos
            posicionados en el tiempo - falta la UI para armarlos
            visualmente en vez de a mano via API.
          */}
        </div>
      )}
    </div>
  );
}
