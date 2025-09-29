import React, { useState, useEffect } from "react";

interface VinylRecordProps {
  albumCover: string;
  isPlaying: boolean;
  albumColors: string[];
  className?: string;
}

export function VinylRecord({ albumCover, isPlaying, albumColors, className }: VinylRecordProps) {
  const [dominantColor, setDominantColor] = useState(albumColors[0] || "#ff4444");

  useEffect(() => {
    if (albumColors.length > 0) {
      setDominantColor(albumColors[0]);
    }
  }, [albumColors]);

  const gradientStyle = {
    background: `conic-gradient(from 0deg, ${dominantColor}, ${albumColors[1] || dominantColor}aa, ${albumColors[2] || dominantColor}66, ${dominantColor})`,
  };

  return (
    <div className={`relative ${className || ''}`}>
      {/* Resplandor exterior */}
      <div
        className={`absolute inset-0 rounded-full blur-xl opacity-60 ${isPlaying ? "vinyl-glow" : ""}`}
        style={{
          background: `radial-gradient(circle, ${dominantColor}44, transparent 70%)`,
        }}
      />
      
      {/* Disco de vinilo */}
      <div
        className={`relative w-80 h-80 rounded-full border-4 border-black/20 shadow-2xl ${isPlaying ? "vinyl-spin" : ""}`}
        style={gradientStyle}
      >
        {/* Surcos del vinilo */}
        <div className="absolute inset-4 rounded-full border border-black/10" />
        <div className="absolute inset-8 rounded-full border border-black/10" />
        <div className="absolute inset-12 rounded-full border border-black/10" />
        <div className="absolute inset-16 rounded-full border border-black/10" />
        
        {/* Etiqueta central */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-black rounded-full shadow-inner">
          <div className="absolute inset-2 rounded-full overflow-hidden">
            <img
              src={albumCover || "/placeholder.svg"}
              alt="Portada del álbum"
              className="w-full h-full object-cover rounded-full"
            />
          </div>
          {/* Agujero central */}
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-black rounded-full shadow-inner" />
        </div>
        
        {/* Reflejo */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-white/20 via-transparent to-transparent" />
      </div>
    </div>
  );
}