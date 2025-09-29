from fastapi import FastAPI, HTTPException, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from typing import List, Optional
import shutil
from pathlib import Path
import time

# Imports locales
from models import Song, SongCreate, PlayerStatus, APIResponse
from music_player import MusicPlayer

# Crear carpetas para almacenar archivos
UPLOAD_DIR = Path("uploads/audio")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

# Instancia global del reproductor
player = MusicPlayer()

# Configuración de FastAPI
app = FastAPI(
    title="Music Player API",
    version="1.0.0",
    description="API para reproductor de música usando listas dobles"
)

# Configuración CORS para el frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ================================
# ENDPOINT PARA SUBIR ARCHIVOS
# ================================

@app.post("/songs/upload", response_model=Song)
async def upload_song(
    audio_file: UploadFile = File(...),
    title: str = Form(...),
    artist: str = Form(...),
    album: str = Form("Unknown Album"),
    duration: int = Form(...),
    cover_file: Optional[UploadFile] = File(None)
):
    """Subir archivo de audio y agregar canción a la playlist"""
    try:
        # Guardar archivo de audio
        timestamp = int(time.time())
        audio_extension = Path(audio_file.filename).suffix
        audio_name = f"{timestamp}_{title.replace(' ', '_')}{audio_extension}"
        audio_path = UPLOAD_DIR / audio_name
        
        with audio_path.open("wb") as buffer:
            shutil.copyfileobj(audio_file.file, buffer)
        
        # Guardar portada si existe
        cover_url = "https://via.placeholder.com/300"
        if cover_file:
            COVER_DIR = Path("uploads/covers")
            COVER_DIR.mkdir(parents=True, exist_ok=True)
            
            cover_extension = Path(cover_file.filename).suffix
            cover_name = f"{timestamp}_cover{cover_extension}"
            cover_path = COVER_DIR / cover_name
            
            with cover_path.open("wb") as buffer:
                shutil.copyfileobj(cover_file.file, buffer)
            
            cover_url = f"http://localhost:8000/covers/{cover_name}"
        
        # Crear objeto de canción
        song = SongCreate(
            title=title,
            artist=artist,
            album=album,
            duration=duration,
            file_path=str(audio_path),
            cover_url=cover_url
        )
        
        new_song = player.playlist.add_at_end(song)
        return new_song
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error al subir archivo: {str(e)}")

# ================================
# ENDPOINTS PARA SERVIR ARCHIVOS
# ================================

@app.get("/audio/{filename}")
async def get_audio(filename: str):
    """Servir archivo de audio"""
    file_path = UPLOAD_DIR / filename
    
    if not file_path.exists():
        # Buscar el archivo en todo el directorio
        for file in UPLOAD_DIR.glob("*"):
            if filename in file.name:
                return FileResponse(
                    file, 
                    media_type="audio/mpeg",
                    headers={"Accept-Ranges": "bytes"}
                )
        
        raise HTTPException(status_code=404, detail=f"Archivo no encontrado: {filename}")
    
    return FileResponse(
        file_path, 
        media_type="audio/mpeg",
        headers={"Accept-Ranges": "bytes"}
    )

@app.get("/covers/{filename}")
async def get_cover(filename: str):
    """Servir imagen de portada"""
    COVER_DIR = Path("uploads/covers")
    cover_path = COVER_DIR / filename
    
    if not cover_path.exists():
        raise HTTPException(status_code=404, detail="Portada no encontrada")
    
    return FileResponse(cover_path, media_type="image/jpeg")

# ================================
# ENDPOINTS DE CANCIONES
# ================================

@app.post("/songs/add/beginning", response_model=Song)
async def add_song_beginning(song: SongCreate):
    """Agregar canción al inicio de la playlist"""
    return player.playlist.add_at_beginning(song)

@app.post("/songs/add/end", response_model=Song)
async def add_song_end(song: SongCreate):
    """Agregar canción al final de la playlist"""
    return player.playlist.add_at_end(song)

@app.delete("/songs/{song_id}")
async def delete_song(song_id: int):
    """Eliminar canción de la playlist"""
    if player.playlist.remove_by_id(song_id):
        # También eliminar de la cola si está ahí
        player.queue.remove_by_id(song_id)
        return {"message": f"Canción {song_id} eliminada exitosamente"}
    else:
        raise HTTPException(status_code=404, detail="Canción no encontrada")

@app.delete("/queue/remove/{song_id}")
async def remove_from_queue(song_id: int):
    """Eliminar canción de la cola de reproducción"""
    if player.queue.remove_by_id(song_id):
        return {"message": f"Canción {song_id} eliminada de la cola"}
    else:
        raise HTTPException(status_code=404, detail="Canción no encontrada en la cola")

@app.get("/songs", response_model=List[Song])
async def get_all_songs():
    """Obtener todas las canciones de la playlist"""
    return player.playlist.get_all_songs()

@app.put("/songs/{song_id}/favorite")
async def toggle_favorite(song_id: int):
    """Marcar/desmarcar canción como favorita"""
    song = player.playlist.toggle_favorite(song_id)
    if not song:
        raise HTTPException(status_code=404, detail="Canción no encontrada")
    
    player.queue.toggle_favorite(song_id)
    
    status = "marcada como favorita" if song.is_favorite else "desmarcada como favorita"
    return {"message": f"Canción '{song.title}' {status}"}

# ================================
# ENDPOINTS DEL REPRODUCTOR
# ================================

@app.post("/player/play")
async def play():
    """Iniciar reproducción"""
    player.is_playing = True
    return {"message": "Reproducción iniciada", "status": player.get_status()}

@app.post("/player/pause")
async def pause():
    """Pausar reproducción"""
    player.is_playing = False
    return {"message": "Reproducción pausada", "status": player.get_status()}

@app.post("/player/next")
async def next_song():
    """Avanzar a la siguiente canción"""
    if player.shuffle_enabled:
        song = player.queue.get_random_song()
        message = "Canción aleatoria seleccionada"
    else:
        song = player.queue.next_song()
        if not song and player.loop_enabled and player.queue.head:
            player.queue.current = player.queue.head
            song = player.queue.current.song
            message = "Volviendo al inicio de la lista (loop activado)"
        else:
            message = "Siguiente canción" if song else "No hay siguiente canción"
    
    return {"message": message, "current_song": song, "status": player.get_status()}

@app.post("/player/previous")
async def previous_song():
    """Retroceder a la canción anterior"""
    song = player.queue.prev_song()
    if not song and player.loop_enabled and player.queue.tail:
        player.queue.current = player.queue.tail
        song = player.queue.current.song
        message = "Yendo al final de la lista (loop activado)"
    else:
        message = "Canción anterior" if song else "No hay canción anterior"
    
    return {"message": message, "current_song": song, "status": player.get_status()}

@app.post("/player/shuffle")
async def toggle_shuffle():
    """Activar/desactivar reproducción aleatoria"""
    player.shuffle_enabled = not player.shuffle_enabled
    status = "activada" if player.shuffle_enabled else "desactivada"
    return {"message": f"Reproducción aleatoria {status}", "status": player.get_status()}

@app.post("/player/loop")
async def toggle_loop():
    """Activar/desactivar bucle"""
    player.loop_enabled = not player.loop_enabled
    status = "activado" if player.loop_enabled else "desactivado"
    return {"message": f"Bucle {status}", "status": player.get_status()}

@app.post("/player/volume/{volume}")
async def set_volume(volume: int):
    """Establecer volumen (0-100)"""
    if volume < 0 or volume > 100:
        raise HTTPException(status_code=400, detail="El volumen debe estar entre 0 y 100")
    
    player.volume = volume
    return {"message": f"Volumen establecido a {volume}", "status": player.get_status()}

@app.get("/player/status", response_model=PlayerStatus)
async def get_player_status():
    """Obtener estado actual del reproductor"""
    return player.get_status()

# ================================
# ENDPOINTS DE COLA
# ================================

@app.post("/queue/add/{song_id}")
async def add_to_queue(song_id: int):
    """Agregar canción a la cola de reproducción"""
    song = player.playlist.get_song_by_id(song_id)
    if not song:
        raise HTTPException(status_code=404, detail="Canción no encontrada en la playlist")
    
    song_create = SongCreate(
        title=song.title,
        artist=song.artist,
        duration=song.duration,
        file_path=song.file_path
    )
    
    added_song = player.queue.add_at_end(song_create)
    added_song.is_favorite = song.is_favorite
    
    return {"message": f"Canción '{song.title}' agregada a la cola", "queue_size": player.queue.size}

@app.post("/queue/add-all")
async def add_all_to_queue():
    """Agregar todas las canciones de la playlist a la cola"""
    songs = player.playlist.get_all_songs()
    if not songs:
        raise HTTPException(status_code=400, detail="No hay canciones en la playlist")
    
    from doubly_linked_list import DoublyLinkedList
    player.queue = DoublyLinkedList()
    
    for song in songs:
        song_create = SongCreate(
            title=song.title,
            artist=song.artist,
            duration=song.duration,
            file_path=song.file_path,
            album=song.album,
            cover_url=song.cover_url
        )
        added_song = player.queue.add_at_end(song_create)
        added_song.is_favorite = song.is_favorite
    
    if not player.queue.current and player.queue.head:
        player.queue.current = player.queue.head
    
    return {"message": f"{len(songs)} canciones agregadas a la cola", "queue_size": player.queue.size}

@app.get("/queue", response_model=List[Song])
async def get_queue():
    """Obtener cola de reproducción actual"""
    return player.queue.get_all_songs()

@app.delete("/queue/remove/{song_id}")
async def remove_from_queue(song_id: int):
    """Eliminar canción de la cola de reproducción"""
    if player.queue.remove_by_id(song_id):
        return {"message": f"Canción {song_id} eliminada de la cola"}
    else:
        raise HTTPException(status_code=404, detail="Canción no encontrada en la cola")

@app.post("/queue/play/{song_id}")
async def play_song_from_queue(song_id: int):
    """Reproducir canción específica de la cola"""
    song = player.queue.set_current_by_id(song_id)
    if not song:
        raise HTTPException(status_code=404, detail="Canción no encontrada en la cola")
    
    player.is_playing = True
    return {"message": f"Reproduciendo '{song.title}'", "current_song": song, "status": player.get_status()}

# ================================
# ENDPOINT DE INFORMACIÓN
# ================================

@app.get("/")
async def root():
    """Información básica de la API"""
    return {
        "message": "Music Player API",
        "version": "1.0.0",
        "status": "running"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)