import { useRef, useState } from "react";
import TopBar from "./components/TopBar";
import LibraryPanel from "./components/LibraryPanel";
import Timeline from "./components/Timeline";
import TransportBar from "./components/TransportBar";
import BottomPanel from "./components/BottomPanel";
import { processClip } from "./api";
import "./styles.css";

const DEFAULT_TRACKS = [
  { id: "vocal", label: "Vocal", color: "#B98CFF" },
  { id: "instrumental", label: "Instrumental", color: "#8C7CFF" },
  { id: "bass", label: "Bass", color: "#7C6CFF" },
  { id: "drums", label: "Drums", color: "#6C5CFF" },
  { id: "fx", label: "FX", color: "#A88CFF" },
  { id: "loops", label: "Loops", color: "#9C7CFF" },
  { id: "ambiente", label: "Ambiente", color: "#8C6CFF" },
  { id: "samples", label: "Samples", color: "#B08CFF" },
  { id: "grabacion", label: "Grabacion", color: "#C49CFF" },
].map((t) => ({ ...t, path: null, muted: false, locked: false }));

export default function App() {
  const [project, setProject] = useState(null);
  const [stems, setStems] = useState(null);
  const [tracks, setTracks] = useState(DEFAULT_TRACKS);
  const [selectedTrackId, setSelectedTrackId] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [loop, setLoop] = useState(false);
  const [zoom, setZoom] = useState(1);

  const wsRegistry = useRef({});

  function registerWs(trackId, ws) {
    if (ws) {
      wsRegistry.current[trackId] = ws;
    } else {
      delete wsRegistry.current[trackId];
    }
  }

  function handleStemsReady(result) {
    setStems(result);
    setTracks((prev) =>
      prev.map((t) => {
        if (t.id === "vocal") return { ...t, path: result.vocals };
        if (t.id === "instrumental") return { ...t, path: result.other };
        if (t.id === "bass") return { ...t, path: result.bass };
        if (t.id === "drums") return { ...t, path: result.drums };
        return t;
      })
    );
  }

  function handleDropOnTrack(trackId, ref) {
    setTracks((prev) => prev.map((t) => (t.id === trackId ? { ...t, path: ref.path } : t)));
    setSelectedTrackId(trackId);
  }

  function handleToggleMute(trackId) {
    setTracks((prev) => prev.map((t) => (t.id === trackId ? { ...t, muted: !t.muted } : t)));
  }

  function handleToggleLock(trackId) {
    setTracks((prev) => prev.map((t) => (t.id === trackId ? { ...t, locked: !t.locked } : t)));
  }

  function handleDuplicate(trackId) {
    setTracks((prev) => {
      const original = prev.find((t) => t.id === trackId);
      if (!original || !original.path) return prev;
      const copy = { ...original, id: `${original.id}_copia_${Date.now()}`, label: `${original.label} (copia)` };
      const idx = prev.findIndex((t) => t.id === trackId);
      const next = [...prev];
      next.splice(idx + 1, 0, copy);
      return next;
    });
  }

  function handleReorder(fromId, toId) {
    setTracks((prev) => {
      const fromIdx = prev.findIndex((t) => t.id === fromId);
      const toIdx = prev.findIndex((t) => t.id === toId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const next = [...prev];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return next;
    });
  }

  function handlePlayPause() {
    const instances = Object.values(wsRegistry.current);
    if (!instances.length) return;
    if (playing) {
      instances.forEach((ws) => ws.pause());
    } else {
      instances.forEach((ws) => ws.play());
    }
    setPlaying(!playing);
  }

  function handleStop() {
    Object.values(wsRegistry.current).forEach((ws) => ws.stop());
    setPlaying(false);
  }

  function handleRewind() {
    Object.values(wsRegistry.current).forEach((ws) => {
      ws.setTime(Math.max(0, ws.getCurrentTime() - 5));
    });
  }

  function handleForward() {
    Object.values(wsRegistry.current).forEach((ws) => {
      ws.setTime(ws.getCurrentTime() + 5);
    });
  }

  async function handleApplyEffects({ volumeDb, fadeInSec, fadeOutSec }) {
    const track = tracks.find((t) => t.id === selectedTrackId);
    if (!track?.path) return;
    const newPath = await processClip(track.path, { volumeDb, fadeInSec, fadeOutSec });
    setTracks((prev) => prev.map((t) => (t.id === selectedTrackId ? { ...t, path: newPath } : t)));
  }

  const selectedTrack = tracks.find((t) => t.id === selectedTrackId) || null;
  const duration = project?.duration || 0;

  return (
    <div className="kowod-app">
      <TopBar projectName={project?.filename || "Sin titulo"} />

      <div className="kowod-body">
        <LibraryPanel
          project={project}
          onProjectUploaded={setProject}
          stems={stems}
          onStemsReady={handleStemsReady}
        />

        <div className="kowod-main">
          <div className="zoom-control">
            <span>Zoom</span>
            <input
              type="range"
              min="0.5"
              max="3"
              step="0.1"
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
            />
          </div>

          <Timeline
            tracks={tracks}
            duration={duration}
            zoom={zoom}
            onDropOnTrack={handleDropOnTrack}
            onToggleMute={handleToggleMute}
            onToggleLock={handleToggleLock}
            onDuplicate={handleDuplicate}
            onReorder={handleReorder}
            onSelectTrack={setSelectedTrackId}
            selectedTrackId={selectedTrackId}
            registerWs={registerWs}
          />

          <TransportBar
            playing={playing}
            onPlayPause={handlePlayPause}
            onStop={handleStop}
            onRewind={handleRewind}
            onForward={handleForward}
            loop={loop}
            onToggleLoop={() => setLoop(!loop)}
          />
        </div>
      </div>

      <BottomPanel selectedTrack={selectedTrack} onApply={handleApplyEffects} />
    </div>
  );
}
