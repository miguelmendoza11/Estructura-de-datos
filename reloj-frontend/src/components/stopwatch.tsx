"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Play, Pause, RotateCcw, Flag } from "lucide-react"

interface LapTime {
  id: number
  time: number
  formattedTime: string
}

export function Stopwatch() {
  const [time, setTime] = useState(0)
  const [isRunning, setIsRunning] = useState(false)
  const [laps, setLaps] = useState<LapTime[]>([])
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const startTimeRef = useRef<number | null>(null)

  useEffect(() => {
    if (isRunning) {
      startTimeRef.current = Date.now() - time
      intervalRef.current = setInterval(() => {
        setTime(Date.now() - startTimeRef.current!)
      }, 10)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isRunning, time])

  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000)
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    const centiseconds = Math.floor((ms % 1000) / 10)

    return `${minutes.toString().padStart(2, '0')}:${seconds
      .toString()
      .padStart(2, '0')}.${centiseconds.toString().padStart(2, '0')}`
  }

  const handleStart = () => {
    setIsRunning(true)
  }

  const handlePause = () => {
    setIsRunning(false)
  }

  const handleReset = () => {
    setIsRunning(false)
    setTime(0)
    setLaps([])
  }

  const handleLap = () => {
    if (isRunning) {
      const newLap: LapTime = {
        id: laps.length + 1,
        time,
        formattedTime: formatTime(time)
      }
      setLaps(prev => [newLap, ...prev])
    }
  }

  const getFastestLap = () => {
    if (laps.length === 0) return null
    return Math.min(...laps.map(lap => lap.time))
  }

  const getSlowestLap = () => {
    if (laps.length === 0) return null
    return Math.max(...laps.map(lap => lap.time))
  }

  const fastestTime = getFastestLap()
  const slowestTime = getSlowestLap()

  return (
    <div className="flex flex-col items-center gap-8 w-full max-w-md mx-auto">
      {/* Display principal del cronómetro */}
      <div className="relative">
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 blur-2xl" />
        
        <div className="relative w-80 h-80 md:w-96 md:h-96 rounded-full bg-card border-4 border-primary/30 shadow-2xl flex items-center justify-center">
          <div className="absolute inset-8 rounded-full border-2 border-primary/10" />
          <div className="absolute inset-16 rounded-full border border-primary/5" />
          
          <div className="text-center z-10">
            <div className="text-5xl md:text-6xl font-mono font-bold text-foreground tabular-nums mb-2">
              {formatTime(time)}
            </div>
            <div className="text-sm text-muted-foreground">
              {isRunning ? "Corriendo..." : time > 0 ? "Pausado" : "Listo"}
            </div>
          </div>

          {/* Marcas decorativas */}
          {[...Array(12)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-3 bg-primary/30 rounded-full"
              style={{
                top: "50%",
                left: "50%",
                transform: `rotate(${i * 30}deg) translateY(-150px)`,
                transformOrigin: "0 0",
              }}
            />
          ))}
        </div>
      </div>

      {/* Controles principales */}
      <div className="flex gap-4">
        {!isRunning ? (
          <Button
            onClick={handleStart}
            size="lg"
            className="gap-2 min-w-[120px]"
          >
            <Play className="w-5 h-5" />
            {time === 0 ? "Iniciar" : "Reanudar"}
          </Button>
        ) : (
          <Button
            onClick={handlePause}
            variant="secondary"
            size="lg"
            className="gap-2 min-w-[120px]"
          >
            <Pause className="w-5 h-5" />
            Pausar
          </Button>
        )}

        <Button
          onClick={handleLap}
          variant="outline"
          size="lg"
          disabled={!isRunning}
          className="gap-2 min-w-[120px]"
        >
          <Flag className="w-5 h-5" />
          Vuelta
        </Button>

        <Button
          onClick={handleReset}
          variant="outline"
          size="lg"
          className="gap-2 min-w-[120px]"
        >
          <RotateCcw className="w-5 h-5" />
          Reset
        </Button>
      </div>

      {/* Lista de vueltas */}
      {laps.length > 0 && (
        <div className="w-full bg-card rounded-lg border border-border p-4">
          <h3 className="text-lg font-semibold mb-4 text-center">
            Vueltas ({laps.length})
          </h3>
          
          <div className="max-h-60 overflow-y-auto space-y-2">
            {laps.map((lap, index) => (
              <div
                key={lap.id}
                className={`flex justify-between items-center p-3 rounded-lg transition-colors ${
                  lap.time === fastestTime && laps.length > 1
                    ? "bg-green-50 border border-green-200 dark:bg-green-950 dark:border-green-800"
                    : lap.time === slowestTime && laps.length > 1
                    ? "bg-red-50 border border-red-200 dark:bg-red-950 dark:border-red-800"
                    : "bg-secondary/50"
                }`}
              >
                <span className="font-medium">
                  Vuelta {lap.id}
                  {lap.time === fastestTime && laps.length > 1 && (
                    <span className="ml-2 text-xs text-green-600 dark:text-green-400">
                      MEJOR
                    </span>
                  )}
                  {lap.time === slowestTime && laps.length > 1 && (
                    <span className="ml-2 text-xs text-red-600 dark:text-red-400">
                      PEOR
                    </span>
                  )}
                </span>
                <span className="font-mono text-lg font-bold">
                  {lap.formattedTime}
                </span>
              </div>
            ))}
          </div>

          {/* Estadísticas */}
          {laps.length > 1 && (
            <div className="mt-4 pt-4 border-t border-border">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="text-center">
                  <div className="text-muted-foreground">Mejor tiempo</div>
                  <div className="font-mono font-bold text-green-600 dark:text-green-400">
                    {formatTime(fastestTime!)}
                  </div>
                </div>
                <div className="text-center">
                  <div className="text-muted-foreground">Peor tiempo</div>
                  <div className="font-mono font-bold text-red-600 dark:text-red-400">
                    {formatTime(slowestTime!)}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}