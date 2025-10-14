"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Plus, X, Search, ChevronLeft, ChevronRight, Navigation } from "lucide-react"
import { CircularDoubleList } from "@/lib/circular-double-list"

interface TimeZoneData {
  id: string
  city: string
  country: string
  timezone: string
  offset: number
  time: Date
  formattedTime: string
  isDayTime: boolean
}

// Navegador usando Lista Circular Doble
class TimeZoneNavigator {
  private timezones: CircularDoubleList<TimeZoneData>
  private currentIndex: number

  constructor() {
    this.timezones = new CircularDoubleList<TimeZoneData>()
    this.currentIndex = 0
  }

  addTimezone(timezone: TimeZoneData): void {
    this.timezones.append(timezone)
  }

  removeTimezone(timezoneId: string): boolean {
    const timezones = this.getAllTimezones()
    const timezone = timezones.find(tz => tz.id === timezoneId)
    
    if (timezone) {
      const removed = this.timezones.remove(timezone)
      
      if (removed) {
        // Ajustar índice si es necesario
        if (this.currentIndex >= this.getSize()) {
          this.currentIndex = Math.max(0, this.getSize() - 1)
        }
      }
      
      return removed
    }
    
    return false
  }

  getNext(): TimeZoneData | null {
    if (this.getSize() === 0) return null
    
    this.currentIndex = (this.currentIndex + 1) % this.getSize()
    return this.timezones.get(this.currentIndex)
  }

  getPrevious(): TimeZoneData | null {
    if (this.getSize() === 0) return null
    
    this.currentIndex = this.currentIndex === 0 ? this.getSize() - 1 : this.currentIndex - 1
    return this.timezones.get(this.currentIndex)
  }

  getCurrent(): TimeZoneData | null {
    if (this.getSize() === 0) return null
    return this.timezones.get(this.currentIndex)
  }

  getAllTimezones(): TimeZoneData[] {
    return this.timezones.toArray()
  }

  getSize(): number {
    return this.timezones.getSize()
  }

  updateTimezone(updatedTimezone: TimeZoneData): void {
    const timezones = this.getAllTimezones()
    const index = timezones.findIndex(tz => tz.id === updatedTimezone.id)
    
    if (index !== -1) {
      // Remover el antiguo y agregar el actualizado
      this.removeTimezone(updatedTimezone.id)
      this.timezones.append(updatedTimezone)
    }
  }
}

const WORLD_CITIES = [
  { city: "Nueva York", country: "Estados Unidos", timezone: "America/New_York", offset: -5 },
  { city: "Los Angeles", country: "Estados Unidos", timezone: "America/Los_Angeles", offset: -8 },
  { city: "Londres", country: "Reino Unido", timezone: "Europe/London", offset: 0 },
  { city: "París", country: "Francia", timezone: "Europe/Paris", offset: 1 },
  { city: "Tokio", country: "Japón", timezone: "Asia/Tokyo", offset: 9 },
  { city: "Sydney", country: "Australia", timezone: "Australia/Sydney", offset: 11 },
  { city: "Dubai", country: "Emiratos Árabes", timezone: "Asia/Dubai", offset: 4 },
  { city: "São Paulo", country: "Brasil", timezone: "America/Sao_Paulo", offset: -3 },
  { city: "Mumbai", country: "India", timezone: "Asia/Kolkata", offset: 5.5 },
  { city: "Singapur", country: "Singapur", timezone: "Asia/Singapore", offset: 8 },
  { city: "Cairo", country: "Egipto", timezone: "Africa/Cairo", offset: 2 },
  { city: "Moscú", country: "Rusia", timezone: "Europe/Moscow", offset: 3 },
  { city: "Ciudad de México", country: "México", timezone: "America/Mexico_City", offset: -6 },
  { city: "Buenos Aires", country: "Argentina", timezone: "America/Argentina/Buenos_Aires", offset: -3 },
  { city: "Seúl", country: "Corea del Sur", timezone: "Asia/Seoul", offset: 9 },
  { city: "Hong Kong", country: "Hong Kong", timezone: "Asia/Hong_Kong", offset: 8 },
  { city: "Toronto", country: "Canadá", timezone: "America/Toronto", offset: -5 },
  { city: "Vancouver", country: "Canadá", timezone: "America/Vancouver", offset: -8 },
  { city: "Bogotá", country: "Colombia", timezone: "America/Bogota", offset: -5 }
]

export function WorldClock() {
  const [navigator] = useState(() => new TimeZoneNavigator())
  const [selectedCities, setSelectedCities] = useState<TimeZoneData[]>([])
  const [currentTimezone, setCurrentTimezone] = useState<TimeZoneData | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [showAddCity, setShowAddCity] = useState(false)
  const [navigationMode, setNavigationMode] = useState(false)

  const calculateTimeForOffset = (offset: number) => {
    const now = new Date()
    const utc = now.getTime() + (now.getTimezoneOffset() * 60000)
    const cityTime = new Date(utc + (offset * 3600000))
    return cityTime
  }

  const formatTime = (date: Date, is24h: boolean = false) => {
    const options: Intl.DateTimeFormatOptions = {
      hour: '2-digit',
      minute: '2-digit',
      hour12: !is24h
    }
    return date.toLocaleTimeString('es-ES', options)
  }

  const isDayTime = (date: Date) => {
    const hour = date.getHours()
    return hour >= 6 && hour < 20
  }

  const createTimeZoneData = (cityData: typeof WORLD_CITIES[0]): TimeZoneData => {
    const time = calculateTimeForOffset(cityData.offset)
    return {
      id: cityData.city.toLowerCase().replace(/\s+/g, ''),
      city: cityData.city,
      country: cityData.country,
      timezone: cityData.timezone,
      offset: cityData.offset,
      time,
      formattedTime: formatTime(time),
      isDayTime: isDayTime(time)
    }
  }

  const updateTimes = () => {
    const updatedCities = selectedCities.map(city => {
      const newTime = calculateTimeForOffset(city.offset)
      const updatedCity = {
        ...city,
        time: newTime,
        formattedTime: formatTime(newTime),
        isDayTime: isDayTime(newTime)
      }
      
      // Actualizar en el navegador circular
      navigator.updateTimezone(updatedCity)
      
      return updatedCity
    })
    
    setSelectedCities(updatedCities)
    
    // Actualizar timezone actual
    if (currentTimezone) {
      const updated = updatedCities.find(city => city.id === currentTimezone.id)
      if (updated) {
        setCurrentTimezone(updated)
      }
    }
  }

  useEffect(() => {
    // Inicializar con ciudades por defecto
    const defaultCities = [
      WORLD_CITIES.find(city => city.city === "Bogotá")!,
      WORLD_CITIES.find(city => city.city === "Nueva York")!,
      WORLD_CITIES.find(city => city.city === "Londres")!
    ]

    const initialCities = defaultCities.map(createTimeZoneData)
    
    setSelectedCities(initialCities)
    
    // Agregar al navegador circular
    initialCities.forEach(city => navigator.addTimezone(city))
    setCurrentTimezone(navigator.getCurrent())
  }, [])

  useEffect(() => {
    updateTimes()
    const timer = setInterval(updateTimes, 1000)
    return () => clearInterval(timer)
  }, [selectedCities.length])

  const addCity = (cityData: typeof WORLD_CITIES[0]) => {
    const newCity = createTimeZoneData(cityData)

    if (!selectedCities.find(city => city.id === newCity.id)) {
      setSelectedCities(prev => [...prev, newCity])
      navigator.addTimezone(newCity)
      
      if (!currentTimezone) {
        setCurrentTimezone(newCity)
      }
    }
    setShowAddCity(false)
    setSearchQuery("")
  }

  const removeCity = (cityId: string) => {
    setSelectedCities(prev => prev.filter(city => city.id !== cityId))
    navigator.removeTimezone(cityId)
    
    if (currentTimezone?.id === cityId) {
      setCurrentTimezone(navigator.getCurrent())
    }
  }

  const navigateNext = () => {
    const next = navigator.getNext()
    if (next) {
      setCurrentTimezone(next)
    }
  }

  const navigatePrevious = () => {
    const prev = navigator.getPrevious()
    if (prev) {
      setCurrentTimezone(prev)
    }
  }

  const getTimeDifference = (cityOffset: number, baseOffset: number = -5) => {
    const diff = cityOffset - baseOffset
    if (diff === 0) return "Misma hora"
    if (diff > 0) return `+${diff}h`
    return `${diff}h`
  }

  const filteredCities = WORLD_CITIES.filter(city =>
    city.city.toLowerCase().includes(searchQuery.toLowerCase()) ||
    city.country.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-foreground mb-2">Reloj Mundial</h2>
        <p className="text-muted-foreground">
          Navegación circular con Lista Doble - {navigator.getSize()} ciudades
        </p>
      </div>

      {/* Controles de navegación circular */}
      <div className="flex justify-center items-center gap-4 mb-6">
        <Button
          variant={navigationMode ? "default" : "outline"}
          onClick={() => setNavigationMode(!navigationMode)}
          className="gap-2"
        >
          <Navigation className="w-4 h-4" />
          Modo Navegación
        </Button>
        
        {navigationMode && (
          <>
            <Button
              onClick={navigatePrevious}
              disabled={navigator.getSize() === 0}
              variant="outline"
              size="sm"
            >
              <ChevronLeft className="w-4 h-4" />
              Anterior
            </Button>
            
            <div className="text-sm text-muted-foreground">
              {currentTimezone ? `${currentTimezone.city}` : "Sin ciudades"}
            </div>
            
            <Button
              onClick={navigateNext}
              disabled={navigator.getSize() === 0}
              variant="outline"
              size="sm"
            >
              <ChevronRight className="w-4 h-4" />
              Siguiente
            </Button>
          </>
        )}
      </div>

      {/* Zona horaria destacada en modo navegación */}
      {navigationMode && currentTimezone && (
        <div className="mb-6">
          <div className={`mx-auto max-w-md rounded-xl p-6 border-4 transition-all duration-500 ${
            currentTimezone.isDayTime
              ? "bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-400 dark:from-blue-950 dark:to-indigo-950 dark:border-blue-600"
              : "bg-gradient-to-br from-gray-800 to-gray-900 border-gray-500 text-white dark:from-gray-900 dark:to-black"
          }`}>
            <div className="text-center">
              <div className={`text-sm font-medium mb-2 ${
                currentTimezone.isDayTime ? "text-gray-700 dark:text-gray-300" : "text-gray-300"
              }`}>
                Navegación Circular - Zona Actual
              </div>
              <h3 className={`text-2xl font-bold mb-2 ${
                currentTimezone.isDayTime ? "text-gray-900 dark:text-gray-100" : "text-white"
              }`}>
                {currentTimezone.city}
              </h3>
              <div className={`text-4xl font-mono font-bold mb-2 ${
                currentTimezone.isDayTime ? "text-gray-900 dark:text-gray-100" : "text-white"
              }`}>
                {currentTimezone.formattedTime}
              </div>
              <div className={`text-sm ${
                currentTimezone.isDayTime ? "text-gray-600 dark:text-gray-400" : "text-gray-300"
              }`}>
                {currentTimezone.time.toLocaleDateString('es-ES', { 
                  weekday: 'long', 
                  day: 'numeric', 
                  month: 'short' 
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Grid de ciudades (oculto en modo navegación) */}
      {!navigationMode && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {selectedCities.map((city) => (
            <div
              key={city.id}
              className={`relative rounded-xl p-6 border transition-all duration-300 ${
                city.isDayTime
                  ? "bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200 dark:from-blue-950 dark:to-indigo-950 dark:border-blue-800"
                  : "bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 text-white dark:from-gray-900 dark:to-black"
              }`}
            >
              {/* Botón remover */}
              {selectedCities.length > 1 && (
                <button
                  onClick={() => removeCity(city.id)}
                  className="absolute top-2 right-2 p-1 rounded-full bg-red-500 text-white hover:bg-red-600 transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              )}

              {/* Indicador día/noche */}
              <div className="flex items-center gap-2 mb-3">
                <div
                  className={`w-3 h-3 rounded-full ${
                    city.isDayTime ? "bg-yellow-400" : "bg-blue-400"
                  }`}
                />
                <span className={`text-sm font-medium ${
                  city.isDayTime ? "text-gray-700 dark:text-gray-300" : "text-gray-300"
                }`}>
                  {city.isDayTime ? "Día" : "Noche"}
                </span>
              </div>

              {/* Información de la ciudad */}
              <div className="mb-4">
                <h3 className={`text-xl font-bold ${
                  city.isDayTime ? "text-gray-900 dark:text-gray-100" : "text-white"
                }`}>
                  {city.city}
                </h3>
                <p className={`text-sm ${
                  city.isDayTime ? "text-gray-600 dark:text-gray-400" : "text-gray-300"
                }`}>
                  {city.country}
                </p>
              </div>

              {/* Hora */}
              <div className="mb-3">
                <div className={`text-3xl font-mono font-bold ${
                  city.isDayTime ? "text-gray-900 dark:text-gray-100" : "text-white"
                }`}>
                  {city.formattedTime}
                </div>
                <div className={`text-sm ${
                  city.isDayTime ? "text-gray-600 dark:text-gray-400" : "text-gray-300"
                }`}>
                  {city.time.toLocaleDateString('es-ES', { 
                    weekday: 'long', 
                    day: 'numeric', 
                    month: 'short' 
                  })}
                </div>
              </div>

              {/* Diferencia horaria */}
              <div className={`text-xs ${
                city.isDayTime ? "text-gray-500 dark:text-gray-400" : "text-gray-400"
              }`}>
                {getTimeDifference(city.offset)}
              </div>
            </div>
          ))}

          {/* Botón agregar ciudad */}
          <button
            onClick={() => setShowAddCity(true)}
            className="rounded-xl p-6 border-2 border-dashed border-primary/30 hover:border-primary/50 transition-all duration-300 flex flex-col items-center justify-center gap-3 min-h-[200px] group"
          >
            <Plus className="w-8 h-8 text-primary/60 group-hover:text-primary transition-colors" />
            <span className="text-primary/60 group-hover:text-primary transition-colors font-medium">
              Agregar Ciudad
            </span>
          </button>
        </div>
      )}

      {/* Información de la Lista Circular */}
      <div className="bg-card rounded-lg border p-4 text-center">
        <h4 className="font-semibold mb-2">Estado de la Lista Circular Doble</h4>
        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <div className="font-medium text-muted-foreground">Elementos</div>
            <div className="text-2xl font-bold text-primary">{navigator.getSize()}</div>
          </div>
          <div>
            <div className="font-medium text-muted-foreground">Actual</div>
            <div className="text-lg font-semibold">
              {currentTimezone ? currentTimezone.city : "Ninguno"}
            </div>
          </div>
          <div>
            <div className="font-medium text-muted-foreground">Navegación</div>
            <div className="text-lg font-semibold">
              {navigationMode ? "Circular" : "Grid"}
            </div>
          </div>
        </div>
      </div>

      {/* Modal agregar ciudad */}
      {showAddCity && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-card rounded-xl p-6 w-full max-w-md border border-border">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Agregar Ciudad</h3>
              <button
                onClick={() => setShowAddCity(false)}
                className="p-1 rounded-full hover:bg-secondary transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Búsqueda */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Buscar ciudad..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
              />
            </div>

            {/* Lista de ciudades */}
            <div className="max-h-60 overflow-y-auto space-y-2">
              {filteredCities.map((city) => (
                <button
                  key={city.city}
                  onClick={() => addCity(city)}
                  disabled={selectedCities.some(selected => selected.city === city.city)}
                  className="w-full text-left p-3 rounded-lg hover:bg-secondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <div className="font-medium">{city.city}</div>
                  <div className="text-sm text-muted-foreground">{city.country}</div>
                  <div className="text-xs text-muted-foreground">UTC{city.offset >= 0 ? '+' : ''}{city.offset}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}