import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000",
});

// URL base del storage, para reproducir los archivos de audio servidos
// por el backend (uploads, stems, exports).
export const STORAGE_URL = "http://localhost:8000/storage";

// Convierte una ruta absoluta del backend (funciona con rutas de Windows
// tipo C:\... y de Linux/Mac tipo /home/...) en una URL reproducible.
export function toStorageUrl(absolutePath) {
  const normalized = absolutePath.replace(/\\/g, "/");
  const marker = "storage/";
  const idx = normalized.indexOf(marker);
  const relative = idx >= 0 ? normalized.slice(idx + marker.length) : normalized;
  return `${STORAGE_URL}/${relative}`;
}

// Dispara la descarga de un blob en el navegador con un nombre de archivo dado.
export function downloadBlob(blob, filename) {
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}

export async function uploadTrack(file) {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await api.post("/tracks/upload", formData);
  return data;
}

export async function separateStems(trackId) {
  const { data } = await api.post(`/stems/separate/${trackId}`);
  return data;
}

export async function exportMix(segments, outputName = "mix_final") {
  const response = await api.post(
    "/export/mix",
    { segments, output_name: outputName },
    { responseType: "blob" }
  );
  return response.data;
}

export async function trimAudio(path, startSec, endSec, outputName = "recorte") {
  const response = await api.post(
    "/export/trim",
    { path, start_sec: startSec, end_sec: endSec, output_name: outputName },
    { responseType: "blob" }
  );
  return response.data;
}

export async function processClip(path, { volumeDb = 0, fadeInSec = 0, fadeOutSec = 0 } = {}) {
  const { data } = await api.post("/export/process", {
    path,
    volume_db: volumeDb,
    fade_in_sec: fadeInSec,
    fade_out_sec: fadeOutSec,
  });
  return data.path;
}

export default api;
