import { useState } from "react";
import { uploadTrack } from "../api";

export default function UploadZone({ onTrackUploaded }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function handleFileChange(e) {
    const file = e.target.files[0];
    if (!file) return;

    setLoading(true);
    setError(null);
    try {
      const track = await uploadTrack(file);
      onTrackUploaded(track);
    } catch (err) {
      setError("Error subiendo la cancion. Revisa que el backend este corriendo.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="upload-zone">
      <label className="upload-label">
        {loading ? "Analizando cancion..." : "Subir cancion (MP3, WAV, FLAC)"}
        <input
          type="file"
          accept=".mp3,.wav,.flac,.m4a"
          onChange={handleFileChange}
          disabled={loading}
          hidden
        />
      </label>
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}
