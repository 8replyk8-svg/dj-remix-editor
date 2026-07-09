import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000",
});

// URL base del storage, para reproducir los archivos de audio servidos
// por el backend (uploads, stems, exports).
export const STORAGE_URL = "http://localhost:8000/storage";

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

export default api;
