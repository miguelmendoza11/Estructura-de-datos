from typing import Optional, List
import random
from models import Song, SongCreate

class Node:
    """Nodo para la lista doble enlazada"""
    def __init__(self, song: Song):
        self.song = song
        self.next: Optional['Node'] = None
        self.prev: Optional['Node'] = None

class DoublyLinkedList:
    """Implementación de Lista Doble Enlazada para el reproductor de música"""
    
    def __init__(self):
        self.head: Optional[Node] = None
        self.tail: Optional[Node] = None
        self.current: Optional[Node] = None
        self.size = 0
        self._id_counter = 1

    def add_at_beginning(self, song_data: SongCreate) -> Song:
        """Agregar canción al inicio de la lista"""
        song = Song(id=self._id_counter, **song_data.dict())
        self._id_counter += 1
        
        new_node = Node(song)
        
        if not self.head:
            self.head = self.tail = self.current = new_node
        else:
            new_node.next = self.head
            self.head.prev = new_node
            self.head = new_node
        
        self.size += 1
        return song

    def add_at_end(self, song_data: SongCreate) -> Song:
        """Agregar canción al final de la lista"""
        song = Song(id=self._id_counter, **song_data.dict())
        self._id_counter += 1
        
        new_node = Node(song)
        
        if not self.tail:
            self.head = self.tail = self.current = new_node
        else:
            new_node.prev = self.tail
            self.tail.next = new_node
            self.tail = new_node
        
        self.size += 1
        return song

    def add_at_position(self, position: int, song_data: SongCreate) -> Song:
        """Agregar canción en una posición específica"""
        if position < 0 or position > self.size:
            raise ValueError("Posición fuera de rango")
        
        if position == 0:
            return self.add_at_beginning(song_data)
        elif position == self.size:
            return self.add_at_end(song_data)
        
        song = Song(id=self._id_counter, **song_data.dict())
        self._id_counter += 1
        
        new_node = Node(song)
        current = self.head
        
        for _ in range(position):
            current = current.next
        
        new_node.next = current
        new_node.prev = current.prev
        current.prev.next = new_node
        current.prev = new_node
        
        self.size += 1
        return song

    def remove_by_id(self, song_id: int) -> bool:
        """Eliminar canción por ID"""
        current = self.head
        
        while current:
            if current.song.id == song_id:
                # Actualizar current si es la canción que se está eliminando
                if current == self.current:
                    self.current = current.next or current.prev
                
                # Actualizar enlaces
                if current.prev:
                    current.prev.next = current.next
                else:
                    self.head = current.next
                
                if current.next:
                    current.next.prev = current.prev
                else:
                    self.tail = current.prev
                
                self.size -= 1
                
                # Si la lista queda vacía
                if self.size == 0:
                    self.head = self.tail = self.current = None
                
                return True
            
            current = current.next
        
        return False

    def get_all_songs(self) -> List[Song]:
        """Obtener todas las canciones"""
        songs = []
        current = self.head
        while current:
            songs.append(current.song)
            current = current.next
        return songs

    def get_song_by_id(self, song_id: int) -> Optional[Song]:
        """Obtener canción por ID"""
        current = self.head
        while current:
            if current.song.id == song_id:
                return current.song
            current = current.next
        return None

    def next_song(self) -> Optional[Song]:
        """Avanzar a la siguiente canción"""
        if self.current and self.current.next:
            self.current = self.current.next
            return self.current.song
        return None

    def prev_song(self) -> Optional[Song]:
        """Retroceder a la canción anterior"""
        if self.current and self.current.prev:
            self.current = self.current.prev
            return self.current.song
        return None

    def set_current_by_id(self, song_id: int) -> Optional[Song]:
        """Establecer canción actual por ID"""
        current = self.head
        while current:
            if current.song.id == song_id:
                self.current = current
                return current.song
            current = current.next
        return None

    def get_random_song(self) -> Optional[Song]:
        """Obtener canción aleatoria"""
        if self.size == 0:
            return None
        
        random_index = random.randint(0, self.size - 1)
        current = self.head
        for _ in range(random_index):
            current = current.next
        
        self.current = current
        return current.song

    def toggle_favorite(self, song_id: int) -> Optional[Song]:
        """Cambiar estado de favorito de una canción"""
        current = self.head
        while current:
            if current.song.id == song_id:
                current.song.is_favorite = not current.song.is_favorite
                return current.song
            current = current.next
        return None

    def get_current_song(self) -> Optional[Song]:
        """Obtener la canción actual"""
        return self.current.song if self.current else None

    def is_empty(self) -> bool:
        """Verificar si la lista está vacía"""
        return self.size == 0

    def clear(self) -> None:
        """Limpiar toda la lista"""
        self.head = self.tail = self.current = None
        self.size = 0
        self._id_counter = 1