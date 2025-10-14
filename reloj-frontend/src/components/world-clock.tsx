"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, RefreshCw, Info } from "lucide-react"

interface TimeZone {
  id: string
  city: string
  country: string
  offset: number
}

interface ApiResponse {
  timezones: TimeZone[]
  current: TimeZone
  size: number
  structure_type: string
  is_circular: boolean
}

export function WorldClock() {
  const [currentZone, setCurrentZone] = useState<TimeZone | null>(null)
  const [allZones, setAllZones] = useState<TimeZone[]>([])
  const [listSize, setListSize] = useState(0)
  const [currentTime, setCurrentTime] = useState(new Date())
  const [isNavigationMode, setIsNavigationMode] = useState(true)
  const [loading, setLoading] = useState(false)

  // Calcular tiempo para una zona específica
  const calculateTimeForOffset = (offset: number) => {
    const now = new Date()
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000)
    const zoneTime = new Date(utc + (offset * 3600000))
    return zoneTime
  }

  // Formatear tiempo
  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    })
  }

  // Formatear fecha
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('es-ES', {
      weekday: 'long',
      day: 'numeric',
      month: 'short'
    })
  }

  // Cargar datos iniciales desde el backend
  const loadTimezones = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/timezones')
      if (response.ok) {
        const data: ApiResponse = await response.json()
        setCurrentZone(data.current)
        setAllZones(data.timezones)
        setListSize(data.size)
      }
    } catch (error) {
      console.error('Error cargando zonas horarias:', error)
    }
  }

  // Navegar a la siguiente zona (circular)
  const navigateNext = async () => {
    if (loading) return
    setLoading(true)
    
    try {
      const response = await fetch('http://localhost:5000/api/timezones/next', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })
      
      if (response.ok) {
        const data = await response.json()
        setCurrentZone(data.current)
      }
    } catch (error) {
      console.error('Error navegando a siguiente:', error)
    } finally {
      setLoading(false)
    }
  }

  // Navegar a la zona anterior (circular)
  const navigatePrev = async () => {
    if (loading) return
    setLoading(true)
    
    try {
      const response = await fetch('http://localhost:5000/api/timezones/prev', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })
      
      if (response.ok) {
        const data = await response.json()
        setCurrentZone(data.current)
      }
    } catch (error) {
      console.error('Error navegando a anterior:', error)
    } finally {
      setLoading(false)
    }
  }

  // Actualizar tiempo cada segundo
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  // Cargar datos al montar el componente
  useEffect(() => {
    loadTimezones()
  }, [])

  // Obtener tiempo actual de la zona seleccionada
  const getCurrentZoneTime = () => {
    if (!currentZone) return new Date()
    return calculateTimeForOffset(currentZone.offset)
  }

  const zoneTime = getCurrentZoneTime()
  const isDayTime = zoneTime.getHours() >= 6 && zoneTime.getHours() < 20

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Reloj Mundial</h2>
        <p className="text-muted-foreground">
          Navegación circular con Lista Doble - {listSize} ciudades
        </p>
      </div>

      {/* Controles de modo */}
      <div className="flex justify-center mb-6">
        <Button
          variant={isNavigationMode ? "default" : "outline"}
          onClick={() => setIsNavigationMode(!isNavigationMode)}
          className="gap-2"
        >
          <RefreshCw className="w-4 h-4" />
          Modo Navegación
        </Button>
      </div>

      {isNavigationMode && (
        <div className="space-y-6">
          {/* Navegación circular */}
          <div className="flex items-center justify-center gap-4">
            <Button
              variant="outline"
              onClick={navigatePrev}
              disabled={loading}
              className="gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              Anterior
            </Button>
            
            <div className="text-center min-w-[120px]">
              <div className="font-medium text-muted-foreground text-sm">
                {currentZone?.city || "Cargando..."}
              </div>
            </div>
            
            <Button
              variant="outline"
              onClick={navigateNext}
              disabled={loading}
              className="gap-2"
            >
              Siguiente
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          {/* Display principal de la zona actual */}
          {currentZone && (
            <div className={`rounded-2xl p-8 transition-all duration-500 ${
              isDayTime
                ? "bg-gradient-to-br from-blue-50 to-indigo-100 border-2 border-blue-200 dark:from-blue-950 dark:to-indigo-950 dark:border-blue-800"
                : "bg-gradient-to-br from-gray-800 to-gray-900 border-2 border-gray-600 text-white"
            }`}>
              <div className="text-center">
                <div className={`text-sm font-medium mb-2 ${
                  isDayTime ? "text-gray-600 dark:text-gray-300" : "text-gray-300"
                }`}>
                  Navegación Circular - Zona Actual
                </div>
                
                <h3 className={`text-4xl font-bold mb-2 ${
                  isDayTime ? "text-gray-900 dark:text-gray-100" : "text-white"
                }`}>
                  {currentZone.city}
                </h3>
                
                <div className={`text-5xl font-mono font-bold mb-3 ${
                  isDayTime ? "text-gray-900 dark:text-gray-100" : "text-white"
                }`}>
                  {formatTime(zoneTime)}
                </div>
                
                <div className={`text-lg mb-4 ${
                  isDayTime ? "text-gray-700 dark:text-gray-300" : "text-gray-200"
                }`}>
                  {formatDate(zoneTime)}
                </div>
                
                <div className={`text-sm ${
                  isDayTime ? "text-gray-600 dark:text-gray-400" : "text-gray-400"
                }`}>
                  {currentZone.country} • UTC{currentZone.offset >= 0 ? '+' : ''}{currentZone.offset}
                </div>
              </div>
            </div>
          )}

          {/* Estado de la Lista Circular Doble */}
          <div className="bg-card rounded-lg border border-border p-6">
            <div className="flex items-center gap-2 mb-4">
              <Info className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold">Estado de la Lista Circular Doble</h3>
            </div>
            
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-muted-foreground text-sm">Elementos</div>
                <div className="text-2xl font-bold text-primary">{listSize}</div>
              </div>
              <div>
                <div className="text-muted-foreground text-sm">Actual</div>
                <div className="text-lg font-medium">{currentZone?.city || "N/A"}</div>
              </div>
              <div>
                <div className="text-muted-foreground text-sm">Navegación</div>
                <div className="text-lg font-medium text-green-600">Circular</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Vista de todas las zonas (modo alternativo) */}
      {!isNavigationMode && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {allZones.map((zone) => {
            const zoneTime = calculateTimeForOffset(zone.offset)
            const isDayTime = zoneTime.getHours() >= 6 && zoneTime.getHours() < 20
            
            return (
              <div
                key={zone.id}
                className={`p-4 rounded-lg border transition-all ${
                  zone.id === currentZone?.id 
                    ? 'border-primary bg-primary/5' 
                    : 'border-border bg-card hover:bg-secondary/50'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h3 className="font-semibold text-lg">{zone.city}</h3>
                    <p className="text-sm text-muted-foreground">{zone.country}</p>
                  </div>
                  <div className={`w-3 h-3 rounded-full ${
                    isDayTime ? 'bg-yellow-400' : 'bg-blue-400'
                  }`} />
                </div>
                
                <div className="text-2xl font-mono font-bold mb-1">
                  {formatTime(zoneTime)}
                </div>
                
                <div className="text-sm text-muted-foreground">
                  {formatDate(zoneTime)}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Información adicional */}
      <div className="text-center text-sm text-muted-foreground">
        <p>Estructura de datos: Lista Circular Doble implementada en Python</p>
        <p>Operaciones: O(n) navegación, O(1) inserción</p>
      </div>
    </div>
  )
}