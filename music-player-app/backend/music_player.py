from doubly_linked_list import DoublyLinkedList
from models import PlayerStatus, Song, SongCreate

class MusicPlayer:
    """Clase principal del reproductor de música"""
    
    def __init__(self):
        self.playlist = DoublyLinkedList()
        self.queue = DoublyLinkedList()
        self.is_playing = False
        self.volume = 50  # Volumen inicial 50%
        self.loop_enabled = False
        self.shuffle_enabled = False

    def get_status(self) -> PlayerStatus:
        """Obtener estado actual del reproductor"""
        current_song = None
        queue_position = 0
        
        if self.queue.current:
            current_song = self.queue.current.song
            # Calcular posición en la cola
            temp = self.queue.head
            while temp and temp != self.queue.current:
                queue_position += 1
                temp = temp.next
        
        return PlayerStatus(
            current_song=current_song,
            is_playing=self.is_playing,
            volume=self.volume,
            loop_enabled=self.loop_enabled,
            shuffle_enabled=self.shuffle_enabled,
            queue_position=queue_position,
            total_songs=self.queue.size
        )

    def play(self) -> dict:
        """Iniciar reproducción"""
        if self.queue.is_empty():
            return {"success": False, "message": "No hay canciones en la cola"}
        
        self.is_playing = True
        return {"success": True, "message": "Reproducción iniciada"}

    def pause(self) -> dict:
        """Pausar reproducción"""
        self.is_playing = False
        return {"success": True, "message": "Reproducción pausada"}

    def stop(self) -> dict:
        """Detener reproducción"""
        self.is_playing = False
        # Opcional: volver al inicio de la canción
        return {"success": True, "message": "Reproducción detenida"}

    def next_song(self) -> dict:
        """Avanzar a la siguiente canción"""
        if self.shuffle_enabled:
            song = self.queue.get_random_song()
            message = "Canción aleatoria seleccionada"
        else:
            song = self.queue.next_song()
            if not song and self.loop_enabled and self.queue.head:
                # Si llegamos al final y el loop está activado, volver al inicio
                self.queue.current = self.queue.head
                song = self.queue.current.song
                message = "Volviendo al inicio de la lista (loop activado)"
            else:
                message = "Siguiente canción" if song else "No hay siguiente canción"
        
        return {
            "success": song is not None,
            "message": message,
            "current_song": song
        }

    def prev_song(self) -> dict:
        """Retroceder a la canción anterior"""
        song = self.queue.prev_song()
        if not song and self.loop_enabled and self.queue.tail:
            # Si estamos al inicio y el loop está activado, ir al final
            self.queue.current = self.queue.tail
            song = self.queue.current.song
            message = "Yendo al final de la lista (loop activado)"
        else:
            message = "Canción anterior" if song else "No hay canción anterior"
        
        return {
            "success": song is not None,
            "message": message,
            "current_song": song
        }

    def set_volume(self, volume: int) -> dict:
        """Establecer volumen (0-100)"""
        if volume < 0 or volume > 100:
            return {"success": False, "message": "El volumen debe estar entre 0 y 100"}
        
        self.volume = volume
        return {"success": True, "message": f"Volumen establecido a {volume}"}

    def toggle_shuffle(self) -> dict:
        """Activar/desactivar reproducción aleatoria"""
        self.shuffle_enabled = not self.shuffle_enabled
        status = "activada" if self.shuffle_enabled else "desactivada"
        return {"success": True, "message": f"Reproducción aleatoria {status}"}

    def toggle_loop(self) -> dict:
        """Activar/desactivar bucle"""
        self.loop_enabled = not self.loop_enabled
        status = "activado" if self.loop_enabled else "desactivado"
        return {"success": True, "message": f"Bucle {status}"}

    def add_to_queue(self, song_id: int) -> dict:
        """Agregar canción de la playlist a la cola de reproducción"""
        song = self.playlist.get_song_by_id(song_id)
        if not song:
            return {"success": False, "message": "Canción no encontrada en la playlist"}
        
        song_create = SongCreate(
            title=song.title,
            artist=song.artist,
            duration=song.duration,
            file_path=song.file_path
        )
        
        added_song = self.queue.add_at_end(song_create)
        # Mantener el estado de favorito
        added_song.is_favorite = song.is_favorite
        
        return {
            "success": True,
            "message": f"Canción '{song.title}' agregada a la cola",
            "queue_size": self.queue.size
        }

    def add_all_to_queue(self) -> dict:
        """Agregar todas las canciones de la playlist a la cola"""
        songs = self.playlist.get_all_songs()
        if not songs:
            return {"success": False, "message": "No hay canciones en la playlist"}
        
        # Limpiar cola actual
        self.queue.clear()
        
        for song in songs:
            song_create = SongCreate(
                title=song.title,
                artist=song.artist,
                duration=song.duration,
                file_path=song.file_path
            )
            added_song = self.queue.add_at_end(song_create)
            added_song.is_favorite = song.is_favorite
        
        # Establecer la primera canción como actual si no hay ninguna
        if not self.queue.current and self.queue.head:
            self.queue.current = self.queue.head
        
        return {
            "success": True,
            "message": f"{len(songs)} canciones agregadas a la cola",
            "queue_size": self.queue.size
        }

    def clear_queue(self) -> dict:
        """Limpiar cola de reproducción"""
        self.queue.clear()
        self.is_playing = False
        return {"success": True, "message": "Cola de reproducción limpiada"}

    def play_song_from_queue(self, song_id: int) -> dict:
        """Reproducir canción específica de la cola"""
        song = self.queue.set_current_by_id(song_id)
        if not song:
            return {"success": False, "message": "Canción no encontrada en la cola"}
        
        self.is_playing = True
        return {
            "success": True,
            "message": f"Reproduciendo '{song.title}'",
            "current_song": song
        }