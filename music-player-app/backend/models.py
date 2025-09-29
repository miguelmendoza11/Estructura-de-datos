from pydantic import BaseModel, Field
from typing import Optional, List
from enum import Enum

class SongCreate(BaseModel):
    """Modelo para crear una nueva canción"""
    title: str = Field(..., min_length=1, description="Título de la canción")
    artist: str = Field(..., min_length=1, description="Artista de la canción")
    duration: int = Field(..., gt=0, description="Duración en segundos")
    file_path: str = Field(..., min_length=1, description="Ruta del archivo de audio")
    cover_url: str = Field(default="https://via.placeholder.com/300", description="URL de la portada")

class Song(BaseModel):
    """Modelo completo de una canción"""
    id: int
    title: str
    artist: str
    duration: int  # en segundos
    file_path: str
    album: str = "Unknown Album"  # AGREGAR ESTA LÍNEA
    cover_url: str = "https://via.placeholder.com/300"  # AGREGAR ESTA LÍNEA
    is_favorite: bool = False

class SongUpdate(BaseModel):
    """Modelo para actualizar una canción existente"""
    title: Optional[str] = None
    artist: Optional[str] = None
    duration: Optional[int] = None
    file_path: Optional[str] = None

class PlaybackMode(str, Enum):
    """Modos de reproducción disponibles"""
    NORMAL = "normal"
    SHUFFLE = "shuffle"
    LOOP = "loop"

class PlayerStatus(BaseModel):
    """Estado completo del reproductor de música"""
    current_song: Optional[Song] = None
    is_playing: bool = False
    volume: int = Field(50, ge=0, le=100, description="Volumen entre 0 y 100")
    loop_enabled: bool = False
    shuffle_enabled: bool = False
    queue_position: int = Field(0, ge=0, description="Posición actual en la cola")
    total_songs: int = Field(0, ge=0, description="Total de canciones en la cola")

class APIResponse(BaseModel):
    """Respuesta estándar de la API"""
    message: str
    status: Optional[str] = "success"
    data: Optional[dict] = None

class QueueInfo(BaseModel):
    """Información sobre la cola de reproducción"""
    queue_size: int = Field(0, ge=0)
    current_position: int = Field(0, ge=0)
    songs: List[Song] = Field(default_factory=list)