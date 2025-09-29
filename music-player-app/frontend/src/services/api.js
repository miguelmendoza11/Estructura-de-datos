import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Manejo de errores global
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// =====================================
// SONGS API (Playlist)
// =====================================

export const songsAPI = {
  // Obtener todas las canciones
  getAll: () => api.get('/songs'),

  // Obtener canción por ID
  getById: (id) => api.get(`/songs/${id}`),

  // Agregar canción al inicio
  addToBeginning: (songData) => api.post('/songs/add/beginning', songData),

  // Agregar canción al final
  addToEnd: (songData) => api.post('/songs/add/end', songData),

  // Agregar canción en posición específica
  addAtPosition: (position, songData) => api.post(`/songs/add/position/${position}`, songData),

  // Eliminar canción
  delete: (id) => api.delete(`/songs/${id}`),

  // Marcar/desmarcar como favorita
  toggleFavorite: (id) => api.put(`/songs/${id}/favorite`),
};

// =====================================
// PLAYER API (Control de reproducción)
// =====================================

export const playerAPI = {
  // Obtener estado del reproductor
  getStatus: () => api.get('/player/status'),

  // Control de reproducción
  play: () => api.post('/player/play'),
  pause: () => api.post('/player/pause'),
  next: () => api.post('/player/next'),
  previous: () => api.post('/player/previous'),

  // Configuración
  setVolume: (volume) => api.post(`/player/volume/${volume}`),
  toggleShuffle: () => api.post('/player/shuffle'),
  toggleLoop: () => api.post('/player/loop'),
};

// =====================================
// QUEUE API (Cola de reproducción)
// =====================================

export const queueAPI = {
  // Obtener cola
  get: () => api.get('/queue'),

  // Agregar canción a la cola
  add: (songId) => api.post(`/queue/add/${songId}`),

  // Eliminar canción de la cola - AGREGAR ESTA LÍNEA
  remove: (songId) => api.delete(`/queue/remove/${songId}`),

  // Agregar todas las canciones a la cola
  addAll: () => api.post('/queue/add-all'),

  // Limpiar cola
  clear: () => api.delete('/queue/clear'),

  // Reproducir canción específica de la cola
  play: (songId) => api.post(`/queue/play/${songId}`),
};

// =====================================
// UTILS
// =====================================

// Formatear tiempo de segundos a mm:ss
export const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

// Generar colores aleatorios para una canción
export const generateColors = () => {
  const colors = [
    ['#ff4444', '#ff6b6b', '#ff8e8e'], // Rojo
    ['#8b5cf6', '#a855f7', '#c084fc'], // Púrpura
    ['#3b82f6', '#60a5fa', '#93c5fd'], // Azul
    ['#10b981', '#34d399', '#6ee7b7'], // Verde
    ['#f59e0b', '#fbbf24', '#fcd34d'], // Amarillo
    ['#ef4444', '#f87171', '#fca5a5'], // Rojo claro
    ['#8b5cf6', '#a78bfa', '#c4b5fd'], // Púrpura claro
  ];
  return colors[Math.floor(Math.random() * colors.length)];
};

// Convertir Song del backend a Track del frontend
export const songToTrack = (song) => ({
  id: song.id.toString(),
  title: song.title,
  artist: song.artist,
  album: song.album || "Unknown Album",
  cover: song.cover_url,
  duration: song.duration,
  colors: ["#ff6b6b", "#ff8787", "#ffa8a8"],
  file_path: song.file_path,
  is_favorite: song.is_favorite
});

// Convertir Track del frontend a SongCreate del backend
export const trackToSongCreate = (track) => ({
  title: track.title,
  artist: track.artist,
  duration: parseInt(track.duration),
  file_path: track.file_path || `/music/${track.artist}/${track.title}.mp3`,
});

export default api;