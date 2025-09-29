import { useState, useEffect, useCallback } from 'react';
import { songsAPI, playerAPI, queueAPI, songToTrack, formatTime } from '../services/api';

export const usePlayer = () => {
  // Estados principales
  const [songs, setSongs] = useState([]);
  const [queue, setQueue] = useState([]);
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState([50]);
  const [currentTime, setCurrentTime] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Estados de configuración
  const [isShuffleEnabled, setIsShuffleEnabled] = useState(false);
  const [isLoopEnabled, setIsLoopEnabled] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  // DECLARAR handleNext ANTES DEL useEffect
  const handleNext = useCallback(async () => {
  try {
    const response = await playerAPI.next();
    console.log('Response from next:', response.data); // AGREGAR
    if (response.data.current_song) {
      console.log('Before songToTrack:', response.data.current_song); // AGREGAR
      const trackData = songToTrack(response.data.current_song);
      console.log('After songToTrack:', trackData); // AGREGAR
      setCurrentSong(trackData);
      setCurrentTime(0);
      setIsLiked(response.data.current_song.is_favorite);
    }
    setError(null);
  } catch (error) {
    setError('Error al avanzar canción');
    console.error('Next song error:', error);
  }
}, []);

  // Cargar estado inicial
  useEffect(() => {
    loadInitialData();
  }, []);


  const loadInitialData = async () => {
    setIsLoading(true);
    try {
      const [songsResponse, queueResponse, statusResponse] = await Promise.all([
        songsAPI.getAll(),
        queueAPI.get(),
        playerAPI.getStatus()
      ]);

      const songsData = songsResponse.data.map(songToTrack);
      const queueData = queueResponse.data.map(songToTrack);
      const playerStatus = statusResponse.data;

      setSongs(songsData);
      setQueue(queueData);
      
      if (playerStatus.current_song) {
        setCurrentSong(songToTrack(playerStatus.current_song));
        setIsLiked(playerStatus.current_song.is_favorite);
      }
      
      setIsPlaying(playerStatus.is_playing);
      setVolume([playerStatus.volume]);
      setIsShuffleEnabled(playerStatus.shuffle_enabled);
      setIsLoopEnabled(playerStatus.loop_enabled);
      setCurrentTime(0);
      
    } catch (error) {
      setError('Error al cargar datos del reproductor');
      console.error('Error loading initial data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Resto de funciones de control
  const handlePlay = useCallback(async () => {
    try {
      await playerAPI.play();
      setIsPlaying(true);
      setError(null);
    } catch (error) {
      setError('Error al iniciar reproducción');
    }
  }, []);

  const handlePause = useCallback(async () => {
    try {
      await playerAPI.pause();
      setIsPlaying(false);
      setError(null);
    } catch (error) {
      setError('Error al pausar reproducción');
    }
  }, []);

  const handlePrevious = useCallback(async () => {
    try {
      const response = await playerAPI.previous();
      if (response.data.current_song) {
        setCurrentSong(songToTrack(response.data.current_song));
        setCurrentTime(0);
        setIsLiked(response.data.current_song.is_favorite);
      }
      setError(null);
    } catch (error) {
      setError('Error al retroceder canción');
    }
  }, []);

  const handleVolumeChange = useCallback(async (newVolume) => {
    try {
      setVolume(newVolume);
      await playerAPI.setVolume(newVolume[0]);
      setError(null);
    } catch (error) {
      setError('Error al cambiar volumen');
    }
  }, []);

  const handleToggleShuffle = useCallback(async () => {
    try {
      await playerAPI.toggleShuffle();
      setIsShuffleEnabled(prev => !prev);
      setError(null);
    } catch (error) {
      setError('Error al cambiar modo aleatorio');
    }
  }, []);

  const handleToggleLoop = useCallback(async () => {
    try {
      await playerAPI.toggleLoop();
      setIsLoopEnabled(prev => !prev);
      setError(null);
    } catch (error) {
      setError('Error al cambiar modo bucle');
    }
  }, []);

  const handleToggleFavorite = useCallback(async () => {
    if (!currentSong) return;
    
    try {
      await songsAPI.toggleFavorite(currentSong.id);
      setIsLiked(prev => !prev);
      
      setSongs(prev => prev.map(song => 
        song.id === currentSong.id 
          ? { ...song, is_favorite: !song.is_favorite }
          : song
      ));
      setQueue(prev => prev.map(song => 
        song.id === currentSong.id 
          ? { ...song, is_favorite: !song.is_favorite }
          : song
      ));
      
      setError(null);
    } catch (error) {
      setError('Error al cambiar favorito');
    }
  }, [currentSong]);

  const handleAddSong = useCallback(async (songData) => {
    try {
      const response = await songsAPI.addToEnd(songData);
      const newSong = songToTrack(response.data);
      setSongs(prev => [...prev, newSong]);
      setError(null);
      return newSong;
    } catch (error) {
      setError('Error al agregar canción');
      throw error;
    }
  }, []);

  const handleDeleteSong = useCallback(async (songId) => {
    try {
      await songsAPI.delete(songId);
      setSongs(prev => prev.filter(song => song.id !== songId));
      setQueue(prev => prev.filter(song => song.id !== songId));
      
      if (currentSong && currentSong.id === songId) {
        const statusResponse = await playerAPI.getStatus();
        if (statusResponse.data.current_song) {
          setCurrentSong(songToTrack(statusResponse.data.current_song));
        } else {
          setCurrentSong(null);
          setIsPlaying(false);
        }
        setCurrentTime(0);
      }
      setError(null);
    } catch (error) {
      setError('Error al eliminar canción');
    }
  }, [currentSong]);

  const handleAddToQueue = useCallback(async (songId) => {
    try {
      await queueAPI.add(songId);
      const queueResponse = await queueAPI.get();
      const queueData = queueResponse.data.map(songToTrack);
      setQueue(queueData);
      setError(null);
    } catch (error) {
      setError('Error al agregar canción a la cola');
      console.error('Add to queue error:', error);
    }
  }, []);

  const handleRemoveFromQueue = useCallback(async (songId) => {
  try {
    await queueAPI.remove(songId);
    const queueResponse = await queueAPI.get();
    const queueData = queueResponse.data.map(songToTrack);
    setQueue(queueData);
    setError(null);
  } catch (error) {
    setError('Error al eliminar de la cola');
    console.error('Remove from queue error:', error);
  }
}, []);

  const handlePlayFromQueue = useCallback(async (songId) => {
    try {
      const response = await queueAPI.play(songId);
      if (response.data.current_song) {
        setCurrentSong(songToTrack(response.data.current_song));
        setCurrentTime(0);
        setIsPlaying(true);
        setIsLiked(response.data.current_song.is_favorite);
      }
      setError(null);
    } catch (error) {
      setError('Error al reproducir canción');
    }
  }, []);

  const handleAddAllToQueue = useCallback(async () => {
    try {
      await queueAPI.addAll();
      const queueResponse = await queueAPI.get();
      const queueData = queueResponse.data.map(songToTrack);
      setQueue(queueData);
      
      if (!currentSong && queueData.length > 0) {
        setCurrentSong(queueData[0]);
      }
      setError(null);
    } catch (error) {
      setError('Error al agregar canciones a la cola');
    }
  }, [currentSong]);

  const handleClearQueue = useCallback(async () => {
    try {
      await queueAPI.clear();
      setQueue([]);
      setCurrentSong(null);
      setIsPlaying(false);
      setCurrentTime(0);
      setError(null);
    } catch (error) {
      setError('Error al limpiar cola');
    }
  }, []);

  const handlePlayByIndex = useCallback(async (index) => {
    if (queue[index]) {
      await handlePlayFromQueue(queue[index].id);
    }
  }, [queue, handlePlayFromQueue]);

return {
  // Estados
  songs,
  queue,
  currentSong,
  isPlaying,
  volume,
  currentTime,
  isLoading,
  error,
  isShuffleEnabled,
  isLoopEnabled,
  isLiked,

  // Funciones de control
  handlePlay,
  handlePause,
  handleNext,
  handlePrevious,
  handleVolumeChange,
  handleToggleShuffle,
  handleToggleLoop,
  handleToggleFavorite,

  // Funciones de gestión
  handleAddSong,
  handleDeleteSong,
  handleAddToQueue,
  handleRemoveFromQueue,  // AGREGAR ESTA LÍNEA
  handlePlayFromQueue,
  handlePlayByIndex,
  handleAddAllToQueue,
  handleClearQueue,
  
  // Utilidades
  formatTime,
  setCurrentTime,
  setError,
};
};