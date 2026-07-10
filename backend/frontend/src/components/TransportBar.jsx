export default function TransportBar({ playing, onPlayPause, onStop, onRewind, onForward, loop, onToggleLoop }) {
  return (
    <div className="transport-bar">
      <button className="transport-btn" onClick={onRewind} title="Retroceder 5s">⏮</button>
      <button className="transport-btn transport-btn-main" onClick={onPlayPause}>
        {playing ? "⏸" : "▶"}
      </button>
      <button className="transport-btn" onClick={onStop} title="Detener">⏹</button>
      <button className="transport-btn" onClick={onForward} title="Avanzar 5s">⏭</button>
      <button
        className={`transport-btn ${loop ? "transport-btn-active" : ""}`}
        onClick={onToggleLoop}
        title="Loop"
      >
        🔁
      </button>
    </div>
  );
}
