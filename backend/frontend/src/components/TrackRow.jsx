import { useEffect, useRef, useState } from "react";
import WaveSurfer from "wavesurfer.js";
import { toStorageUrl, uploadTrack } from "../api";

export default function TrackRow({
  track,
  selected,
  pxPerSec,
  onSelect,
  onDropFile,
  onToggleMute,
  onToggleLock,
  onDuplicate,
  registerWs,
  onRowDragStart,
  onRowDrop,
}) {
  const containerRef = useRef(null);
  const wsRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!track.path || !containerRef.current) return;

    const ws = WaveSurfer.create({
      container: containerRef.current,
      waveColor: track.color,
      progressColor: "rgba(255,255,255,0.35)",
      cursorColor: "#B98CFF",
      height: 72,
      minPxPerSec: pxPerSec,
      url: toStorageUrl(track.path),
      interact: !track.locked,
    });
    wsRef.current = ws;
    ws.setMuted(track.muted);
    registerWs(ws);

    return () => {
      ws.destroy();
      registerWs(null);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track.path]);

  useEffect(() => {
    if (wsRef.current) wsRef.current.zoom(pxPerSec);
  }, [pxPerSec]);

  useEffect(() => {
    if (wsRef.current) wsRef.current.setMuted(track.muted);
  }, [track.muted]);

  async function handleDrop(e) {
    e.preventDefault();
    e.stopPropagation();
    const json = e.dataTransfer.getData("application/json");
    if (json) {
      onDropFile(JSON.parse(json));
      return;
    }
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setUploading(true);
      try {
        const uploaded = await uploadTrack(file);
        onDropFile({ path: uploaded.path, label: file.name });
      } finally {
        setUploading(false);
      }
    }
  }

  return (
    <div
      className={`track-row ${selected ? "track-row-selected" : ""} ${track.locked ? "track-row-locked" : ""}`}
      onClick={onSelect}
      draggable
      onDragStart={onRowDragStart}
      onDragOver={(e) => e.preventDefault()}
      onDrop={onRowDrop}
    >
      <div className="track-row-header" style={{ borderLeftColor: track.color }}>
        <span className="track-label">{track.label}</span>
        <div className="track-controls">
          <button
            className={`track-icon-btn ${track.muted ? "track-icon-btn-active" : ""}`}
            onClick={(e) => { e.stopPropagation(); onToggleMute(); }}
            title="Silenciar"
          >
            M
          </button>
          <button
            className={`track-icon-btn ${track.locked ? "track-icon-btn-active" : ""}`}
            onClick={(e) => { e.stopPropagation(); onToggleLock(); }}
            title="Bloquear"
          >
            L
          </button>
          <button
            className="track-icon-btn"
            onClick={(e) => { e.stopPropagation(); onDuplicate(); }}
            title="Duplicar"
          >
            ⧉
          </button>
        </div>
      </div>

      <div className="track-waveform-area" onDragOver={(e) => e.preventDefault()} onDrop={handleDrop}>
        {track.path ? (
          <div ref={containerRef} className="track-waveform" />
        ) : (
          <div className="track-empty">
            {uploading ? "Subiendo..." : "Arrastra un archivo aqui"}
          </div>
        )}
      </div>
    </div>
  );
}
