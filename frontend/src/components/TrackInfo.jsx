import { useState } from "react";
import { separateStems } from "../api";

export default function TrackInfo({ track, onStemsReady }) {
  const [separating, setSeparating] = useState(false);
  const [error, setError] = useState(null);

  async function handleSeparate() {
    setSeparating(true);
    setError(null);
    try {
      const stems = await separateStems(track.track_id);
      onStemsReady(stems);
    } catch (err) {
      setError("Error separando stems. Puede tardar varios minutos la primera vez.");
      console.error(err);
    } finally {
      setSeparating(false);
    }
  }

  return (
    <div className="track-info">
      <h3>{track.filename}</h3>
      <div className="track-stats">
        <span>BPM: {track.bpm}</span>
        <span>Duracion: {track.duration}s</span>
        <span>Compases: {track.total_bars}</span>
      </div>

      <button onClick={handleSeparate} disabled={separating}>
        {separating ? "Separando stems (puede tardar)..." : "Separar en stems"}
      </button>

      {error && <p className="error-text">{error}</p>}
    </div>
  );
}
