import { useRef, useState } from "react";
import { uploadTrack, separateStems } from "../api";

const TABS = ["Canciones", "Loops", "Samples", "Grabaciones", "Favoritos"];

export default function LibraryPanel({ project, onProjectUploaded, stems, onStemsReady }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [separating, setSeparating] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState("Canciones");

  async function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const track = await uploadTrack(file);
      onProjectUploaded(track);
    } catch (err) {
      setError("Error subiendo la cancion");
      console.error(err);
    } finally {
      setUploading(false);
    }
  }

  async function handleSeparate() {
    if (!project) return;
    setSeparating(true);
    setError(null);
    try {
      const result = await separateStems(project.track_id);
      onStemsReady(result);
    } catch (err) {
      setError("Error separando stems (puede tardar varios minutos)");
      console.error(err);
    } finally {
      setSeparating(false);
    }
  }

  function handleDragStart(e, item) {
    e.dataTransfer.setData("application/json", JSON.stringify(item));
  }

  return (
    <aside className="library-panel">
      <input className="library-search" type="text" placeholder="Buscar..." />

      <div className="library-tabs">
        {TABS.map((tab) => (
          <span
            key={tab}
            className={`library-tab ${activeTab === tab ? "library-tab-active" : ""}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab}
          </span>
        ))}
      </div>

      <button className="btn-upload" onClick={() => fileInputRef.current.click()} disabled={uploading}>
        {uploading ? "Subiendo..." : "+ Subir cancion"}
      </button>
      <input
        ref={fileInputRef}
        type="file"
        accept=".mp3,.wav,.flac,.m4a"
        hidden
        onChange={handleFile}
      />

      {error && <p className="library-error">{error}</p>}

      {project && (
        <div className="library-item-group">
          <div
            className="library-item"
            draggable
            onDragStart={(e) => handleDragStart(e, { path: project.path, label: project.filename })}
            title="Arrastra esto a una pista del timeline"
          >
            <span className="library-item-dot" />
            {project.filename}
          </div>
          <div className="library-meta">
            {project.bpm} BPM &middot; {project.total_bars} compases
          </div>

          {!stems && (
            <button className="btn-secondary" onClick={handleSeparate} disabled={separating}>
              {separating ? "Separando..." : "Separar en stems"}
            </button>
          )}
        </div>
      )}

      {stems && (
        <div className="library-item-group">
          <p className="library-group-label">Stems</p>
          {[
            ["Vocal", stems.vocals],
            ["Instrumental", stems.other],
            ["Bass", stems.bass],
            ["Drums", stems.drums],
          ].map(([label, path]) => (
            <div
              key={label}
              className="library-item"
              draggable
              onDragStart={(e) => handleDragStart(e, { path, label })}
              title="Arrastra esto a una pista del timeline"
            >
              <span className="library-item-dot library-item-dot-stem" />
              {label}
            </div>
          ))}
        </div>
      )}

      {!project && (
        <p className="library-hint">
          Subi una cancion para empezar. Despues podes arrastrar la cancion
          original o sus stems directamente a cualquier pista del timeline.
        </p>
      )}
    </aside>
  );
}
