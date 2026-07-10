import { useEffect, useRef, useState } from "react";
import WaveSurfer from "wavesurfer.js";
import { STORAGE_URL } from "../api";

// Convierte una ruta absoluta del backend (ej: /home/.../storage/stems/x.wav)
// en una URL servible (ej: http://localhost:8000/storage/stems/x.wav)
function toStorageUrl(absolutePath) {
  const normalized = absolutePath.replace(/\\/g, "/");
  const marker = "storage/";
  const idx = normalized.indexOf(marker);
  const relative = idx >= 0 ? normalized.slice(idx + marker.length) : normalized;
  return `${STORAGE_URL}/${relative}`;
}

export default function StemPlayer({ label, filepath, color }) {
  const containerRef = useRef(null);
  const wavesurferRef = useRef(null);
  const [muted, setMuted] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const ws = WaveSurfer.create({
      container: containerRef.current,
      waveColor: color || "#7F77DD",
      progressColor: "#3C3489",
      height: 60,
      url: toStorageUrl(filepath),
    });
    wavesurferRef.current = ws;

    return () => ws.destroy();
  }, [filepath, color]);

  function togglePlay() {
    wavesurferRef.current?.playPause();
    setPlaying((p) => !p);
  }

  function toggleMute() {
    const next = !muted;
    wavesurferRef.current?.setVolume(next ? 0 : 1);
    setMuted(next);
  }

  return (
    <div className="stem-player">
      <div className="stem-controls">
        <span className="stem-label">{label}</span>
        <button onClick={togglePlay}>{playing ? "Pausar" : "Play"}</button>
        <button onClick={toggleMute}>{muted ? "Unmute" : "Mute"}</button>
      </div>
      <div ref={containerRef} className="stem-waveform" />
    </div>
  );
}
