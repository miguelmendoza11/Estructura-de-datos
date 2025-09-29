import React, { useState } from "react";

interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  cover: string;
  duration: number;
  colors: string[];
  file_path?: string;
}

interface AddTrackModalProps {
  onAddTrack: (track: Track) => void;
  isOpen: boolean;
  onClose: () => void;
}

export function AddTrackModal({ onAddTrack, isOpen, onClose }: AddTrackModalProps) {
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [album, setAlbum] = useState("");
  const [duration, setDuration] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAudioFile(file);
      
      const audio = new Audio();
      audio.src = URL.createObjectURL(file);
      audio.addEventListener('loadedmetadata', () => {
        setDuration(Math.floor(audio.duration).toString());
      });
    }
  };

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setCoverFile(file);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    e.stopPropagation();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (title && artist && duration && audioFile) {
      setIsUploading(true);
      
      const formData = new FormData();
      formData.append('audio_file', audioFile);
      formData.append('title', title);
      formData.append('artist', artist);
      formData.append('album', album || "Unknown Album");
      formData.append('duration', duration);
      
      if (coverFile) {
        formData.append('cover_file', coverFile);
      }

      try {
        const response = await fetch('http://localhost:8000/songs/upload', {
          method: 'POST',
          body: formData,
        });

        if (response.ok) {
          const newTrack = await response.json();
          onAddTrack(newTrack);
          
          // Agregar automáticamente a la cola de reproducción
          try {
            await fetch(`http://localhost:8000/queue/add/${newTrack.id}`, {
              method: 'POST'
            });
          } catch (err) {
            console.error('Error al agregar a la cola:', err);
            // No mostramos alerta para no interrumpir, solo log
          }
          
          setTitle("");
          setArtist("");
          setAlbum("");
          setDuration("");
          setAudioFile(null);
          setCoverFile(null);
          onClose();
        } else {
          alert('Error al subir la canción');
        }
      } catch (error) {
        console.error('Error:', error);
        alert('Error al conectar con el servidor');
      } finally {
        setIsUploading(false);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-gray-800">Agregar nueva canción</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
          >
            ✕
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Archivo de audio */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Archivo de audio *
            </label>
            <input
              type="file"
              accept="audio/*"
              onChange={handleFileChange}
              onKeyDown={handleKeyDown}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
              required
            />
            {audioFile && (
              <p className="text-sm text-gray-600 mt-1">
                Archivo: {audioFile.name}
              </p>
            )}
          </div>

          {/* Portada del álbum */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Portada del álbum (opcional)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleCoverChange}
              onKeyDown={handleKeyDown}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
            />
            {coverFile && (
              <p className="text-sm text-gray-600 mt-1">
                Imagen: {coverFile.name}
              </p>
            )}
          </div>

          {/* Título */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Título *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
              required
            />
          </div>
          
          {/* Artista */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Artista *
            </label>
            <input
              type="text"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
              required
            />
          </div>
          
          {/* Álbum */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Álbum
            </label>
            <input
              type="text"
              value={album}
              onChange={(e) => setAlbum(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
            />
          </div>
          
          {/* Duración */}
          <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
              Duración (segundos) *
            </label>
            <input
              type="number"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              onKeyDown={handleKeyDown}
              min="1"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
              required
              readOnly={!!audioFile}
            />
            {audioFile && (
              <p className="text-xs text-gray-500 mt-1">
                Duración detectada automáticamente
              </p>
            )}
          </div>
          
          {/* Botones */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
              disabled={isUploading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:bg-blue-300"
              disabled={isUploading}
            >
              {isUploading ? 'Subiendo...' : 'Agregar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}