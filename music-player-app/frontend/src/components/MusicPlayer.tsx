import React, { useState, useEffect, useRef } from "react";
import { VinylRecord } from "./vinyl-record";
import { AddTrackModal } from "./add-track-modal";
import { usePlayer } from "../hooks/usePlayer";
import { trackToSongCreate } from "../services/api";
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Volume2, 
  Heart, 
  Shuffle, 
  Repeat, 
  Plus, 
  Trash2 
} from "lucide-react";

// Tipos TypeScript
interface Track {
  id: string;
  title: string;
  artist: string;
  album: string;
  cover: string;
  duration: number;
  colors: string[];
  is_favorite?: boolean;
  file_path?: string;
}

// Componentes UI temporales
const Button: React.FC<any> = ({ children, onClick, className, variant, size, disabled, ...props }) => {
  const baseClasses = "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50";
  
  const variants = {
    ghost: "hover:bg-gray-100",
    outline: "border border-gray-200 hover:bg-gray-100",
    default: "bg-primary text-white hover:bg-primary/90"
  };
  
  const sizes = {
    icon: "h-10 w-10",
    sm: "h-9 px-3",
    default: "h-10 px-4 py-2"
  };
  
  return (
    <button 
      onClick={onClick} 
      disabled={disabled}
      className={`${baseClasses} ${variants[variant as keyof typeof variants] || ''} ${sizes[size as keyof typeof sizes] || sizes.default} ${className || ''}`} 
      {...props}
    >
      {children}
    </button>
  );
};

const Card: React.FC<any> = ({ children, className }) => (
  <div className={`rounded-lg border bg-white shadow-sm ${className || ''}`}>
    {children}
  </div>
);

const CardContent: React.FC<any> = ({ children, className }) => (
  <div className={`p-6 ${className || ''}`}>
    {children}
  </div>
);

const Slider: React.FC<any> = ({ value, max, onValueChange, className }) => {
  const percentage = ((value?.[0] || 0) / (max || 100)) * 100;
  
  return (
    <input
      type="range"
      min="0"
      max={max || 100}
      value={value?.[0] || 0}
      onChange={(e) => onValueChange([parseInt(e.target.value)])}
      className={`w-full cursor-pointer ${className || ''}`}
      style={{
        background: `linear-gradient(to right, #3b82f6 0%, #3b82f6 ${percentage}%, #e5e7eb ${percentage}%, #e5e7eb 100%)`
      }}
    />
  );
};

// Función helper para formatear tiempo
const formatTime = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

// Función cn simple
const cn = (...classes: (string | undefined | false)[]) => {
  return classes.filter(Boolean).join(' ');
};

export function MusicPlayer() {
  const playerData = usePlayer() as any;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [audioCurrentTime, setAudioCurrentTime] = useState(0);
  
  // Referencia al elemento de audio HTML5
  const audioRef = useRef<HTMLAudioElement>(null);
  
  // Variables con valores por defecto
  const tracks = playerData?.songs || [];
  const queueTracks = playerData?.queue || [];
  const currentTrack = playerData?.currentSong || null;
  const isPlaying = playerData?.isPlaying || false;
  const volume = playerData?.volume?.[0] || 50;
  const isShuffled = playerData?.isShuffleEnabled || false;
  const isLooping = playerData?.isLoopEnabled || false;
  const loading = playerData?.isLoading || false;
  const error = playerData?.error || null;
  
  // Funciones - mapear correctamente desde usePlayer
  const togglePlay = isPlaying 
    ? (playerData?.handlePause || (() => {}))
    : (playerData?.handlePlay || (() => {}));
  const nextTrack = playerData?.handleNext || (() => {});
  const previousTrack = playerData?.handlePrevious || (() => {});
  const handleVolumeChange = playerData?.handleVolumeChange || (() => {});
  const toggleShuffle = playerData?.handleToggleShuffle || (() => {});
  const toggleLoop = playerData?.handleToggleLoop || (() => {});
  const deleteTrack = playerData?.handleDeleteSong || (() => {});
  const addToQueue = playerData?.handleAddToQueue || (() => {});
  const removeFromQueue = playerData?.handleRemoveFromQueue || (() => {});
  const toggleFavorite = playerData?.handleToggleFavorite || (() => {});

  // Función para agregar track
  const handleAddTrack = async (track: Track) => {
    if (playerData?.handleAddSong) {
      const songData = trackToSongCreate(track);
      await playerData.handleAddSong(songData);
    }
  };

  // Efecto para cargar y controlar el audio
  useEffect(() => {
    if (!audioRef.current || !currentTrack?.file_path) return;
    
    let filePath = currentTrack.file_path.replace(/\\/g, '/');
    let fileName = filePath.split('/').pop();
    
    const newSrc = `http://localhost:8000/audio/${fileName}`;
    if (audioRef.current.src !== newSrc) {
      console.log('Cargando nueva canción:', fileName);
      audioRef.current.src = newSrc;
      audioRef.current.load();
      setAudioCurrentTime(0);
    }
    
    if (isPlaying) {
      audioRef.current.play().catch(err => {
        console.error('Error al reproducir:', err);
      });
    } else {
      audioRef.current.pause();
    }
  }, [currentTrack?.id, isPlaying]);

  // Efecto para el volumen
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume / 100;
    }
  }, [volume]);

  // Sincronizar tiempo con el audio usando intervalo manual
  useEffect(() => {
    if (!currentTrack) return;
    
    const interval = setInterval(() => {
      if (audioRef.current && isPlaying) {
        const currentTime = Math.floor(audioRef.current.currentTime);
        setAudioCurrentTime(currentTime);
        
        // Si llegó al final, pasar a la siguiente
        if (audioRef.current.currentTime >= audioRef.current.duration - 0.5) {
          setAudioCurrentTime(0);
          if (playerData?.handleNext) {
            playerData.handleNext();
          }
        }
      }
    }, 1000);
    
    return () => clearInterval(interval);
  }, [isPlaying, currentTrack, playerData]);

  // Manejar teclas del teclado
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        return;
      }

      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      }
      if (e.code === "ArrowRight") {
        nextTrack();
      }
      if (e.code === "ArrowLeft") {
        previousTrack();
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="text-2xl font-semibold text-gray-700">Cargando reproductor...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-white">
        <div className="text-xl text-red-600">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-4xl font-bold text-gray-800">MusicVinyl</h1>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleShuffle}
              className={cn(isShuffled && "text-purple-600")}
            >
              <Shuffle className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleLoop}
              className={cn(isLooping && "text-purple-600")}
            >
              <Repeat className="h-5 w-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsModalOpen(true)}
            >
              <Plus className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Columna izquierda - Vinilo y controles */}
          <div className="lg:col-span-2">
            <Card className="p-8">
              <CardContent className="flex flex-col items-center">
                {/* Disco de vinilo */}
                <VinylRecord
  albumCover={currentTrack?.cover_url || currentTrack?.cover || "/placeholder.svg"}
  isPlaying={isPlaying}
  albumColors={currentTrack?.colors || ["#ff6b6b", "#ff8787", "#ffa8a8"]}
  className="mb-8"
/>

                {/* Información de la canción */}
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">
                    {currentTrack?.title || "No hay canción"}
                  </h2>
                  <p className="text-lg text-gray-600">
                    {currentTrack?.artist || "Artista desconocido"}
                  </p>
                  <p className="text-sm text-gray-500">
                    {currentTrack?.album || "Álbum desconocido"}
                  </p>
                </div>

                {/* Controles de reproducción */}
                <div className="flex items-center gap-4 mb-6">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={previousTrack}
                    disabled={!currentTrack}
                  >
                    <SkipBack className="h-5 w-5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={togglePlay}
                    disabled={!currentTrack}
                    className="h-12 w-12"
                  >
                    {isPlaying ? (
                      <Pause className="h-6 w-6" />
                    ) : (
                      <Play className="h-6 w-6 ml-1" />
                    )}
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={nextTrack}
                    disabled={!currentTrack}
                  >
                    <SkipForward className="h-5 w-5" />
                  </Button>
                </div>

                {/* Barra de progreso */}
                <div className="w-full max-w-md mb-6">
                  <Slider
                    value={[audioCurrentTime]}
                    max={currentTrack?.duration || 100}
                    onValueChange={(value: number[]) => {
                      if (audioRef.current) {
                        audioRef.current.currentTime = value[0];
                        setAudioCurrentTime(value[0]);
                      }
                    }}
                    className="mb-2"
                  />
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>{formatTime(audioCurrentTime)}</span>
                    <span>{formatTime(currentTrack?.duration || 0)}</span>
                  </div>
                </div>

                {/* Control de volumen */}
                <div className="flex items-center gap-3 w-full max-w-xs">
                  <Volume2 className="h-5 w-5 text-gray-600" />
                  <Slider
                    value={[volume]}
                    max={100}
                    onValueChange={handleVolumeChange}
                    className="flex-1"
                  />
                  <span className="text-sm text-gray-600 w-10 text-right">
                    {volume}%
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Columna derecha - Lista de reproducción y cola */}
          <div className="space-y-6">
            {/* Lista de reproducción */}
            <Card className="max-h-96 overflow-y-auto">
              <CardContent className="p-4">
                <h3 className="text-lg font-semibold mb-4 text-gray-800">Lista de reproducción</h3>
                <div className="space-y-2">
                  {tracks.length === 0 ? (
                    <p className="text-sm text-gray-500">No hay canciones en la lista</p>
                  ) : (
                    tracks.map((track: any) => (
                      <div
                        key={track.id}
                        className={cn(
                          "flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors",
                          currentTrack?.id === track.id && "bg-purple-50"
                        )}
                      >
                        <div className="flex-1">
                          <p className="font-medium text-sm text-gray-800">{track.title}</p>
                          <p className="text-xs text-gray-500">{track.artist}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-400">
                            {formatTime(track.duration)}
                          </span>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => toggleFavorite(track.id)}
                            className="h-8 w-8"
                          >
                            <Heart
                              className={cn(
                                "h-4 w-4",
                                track.is_favorite && "fill-current text-red-500"
                              )}
                            />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => addToQueue(track.id)}
                            className="h-8 w-8"
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteTrack(track.id)}
                            className="h-8 w-8"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Cola de reproducción */}
            <Card className="max-h-64 overflow-y-auto">
              <CardContent className="p-4">
                <h3 className="text-lg font-semibold mb-4 text-gray-800">Cola de reproducción</h3>
                {queueTracks.length === 0 ? (
                  <p className="text-sm text-gray-500">La cola está vacía</p>
                ) : (
                  <div className="space-y-2">
                    {queueTracks.map((track: any) => (
                      <div
                        key={track.id}
                        className="flex items-center justify-between p-2 rounded hover:bg-gray-50 cursor-pointer"
                        onClick={() => {
                          if (playerData?.handlePlayFromQueue) {
                            playerData.handlePlayFromQueue(track.id);
                          }
                        }}
                      >
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-800">{track.title}</p>
                          <p className="text-xs text-gray-500">{track.artist}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-gray-400">
                            {formatTime(track.duration)}
                          </span>
                          <Button
  variant="ghost"
  size="icon"
  onClick={(e: React.MouseEvent) => {
    e.stopPropagation();
    removeFromQueue(track.id);
  }}
  className="h-7 w-7"
>
  <Trash2 className="h-3 w-3" />
</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Modal para agregar canciones */}
      <AddTrackModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAddTrack={handleAddTrack}
      />
      
      {/* Elemento de audio HTML5 oculto */}
      <audio ref={audioRef} />
    </div>
  );
}