"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Clock, Sun, Moon, Watch } from "lucide-react"

export function ClockDisplay() {
  const [time, setTime] = useState(new Date())
  const [showSeconds, setShowSeconds] = useState(true)
  const [format24h, setFormat24h] = useState(false)
  const [isDark, setIsDark] = useState(false)
  const [isAnalog, setIsAnalog] = useState(true)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    const timer = setInterval(() => {
      setTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark")
    } else {
      document.documentElement.classList.remove("dark")
    }
  }, [isDark])

  // No renderizar hasta que el componente esté montado en el cliente
  if (!mounted) {
    return <div className="flex items-center justify-center min-h-screen">
      <div className="w-80 h-80 md:w-96 md:h-96 rounded-full bg-gray-200 animate-pulse"></div>
    </div>
  }

  const formatTime = () => {
    let hours = time.getHours()
    const minutes = time.getMinutes()
    const seconds = time.getSeconds()
    let period = ""

    if (!format24h) {
      period = hours >= 12 ? "PM" : "AM"
      hours = hours % 12 || 12
    }

    const hoursStr = String(hours).padStart(2, "0")
    const minutesStr = String(minutes).padStart(2, "0")
    const secondsStr = String(seconds).padStart(2, "0")

    return {
      hours: hoursStr,
      minutes: minutesStr,
      seconds: secondsStr,
      period,
    }
  }

  const getHandAngles = () => {
    const hours = time.getHours() % 12
    const minutes = time.getMinutes()
    const seconds = time.getSeconds()

    return {
      hourAngle: hours * 30 + minutes * 0.5,
      minuteAngle: minutes * 6,
      secondAngle: seconds * 6,
    }
  }

  const { hours, minutes, seconds, period } = formatTime()
  const { hourAngle, minuteAngle, secondAngle } = getHandAngles()

  return (
    <div className="flex flex-col items-center gap-12">
      <div className="relative">
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 blur-2xl" />

        <div className="relative w-80 h-80 md:w-96 md:h-96 rounded-full bg-card border-4 border-primary/30 shadow-2xl flex items-center justify-center">
          <div className="absolute inset-8 rounded-full border-2 border-primary/10" />
          <div className="absolute inset-16 rounded-full border border-primary/5" />

          {!isAnalog ? (
            <>
              <div className="flex flex-col items-center gap-2 z-10">
                <div className="flex items-center gap-2 font-mono">
                  <span className="text-6xl md:text-7xl font-bold text-foreground tabular-nums">{hours}</span>
                  <span className="text-6xl md:text-7xl font-bold text-primary animate-pulse">:</span>
                  <span className="text-6xl md:text-7xl font-bold text-foreground tabular-nums">{minutes}</span>
                  {showSeconds && (
                    <>
                      <span className="text-6xl md:text-7xl font-bold text-primary animate-pulse">:</span>
                      <span className="text-6xl md:text-7xl font-bold text-foreground tabular-nums">{seconds}</span>
                    </>
                  )}
                </div>
                {!format24h && <span className="text-2xl font-semibold text-muted-foreground">{period}</span>}
              </div>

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
            </>
          ) : (
            <>
              {[...Array(12)].map((_, i) => (
                <div
                  key={i}
                  className="absolute"
                  style={{
                    top: "50%",
                    left: "50%",
                    transform: `rotate(${i * 30}deg) translate(-50%, -50%)`,
                    transformOrigin: "0 0",
                  }}
                >
                  <div
                    className={`${i % 3 === 0 ? "w-2 h-6 bg-primary/50" : "w-1 h-4 bg-primary/30"} rounded-full`}
                    style={{
                      transform: `translateY(-${i % 3 === 0 ? "150px" : "155px"})`,
                    }}
                  />
                </div>
              ))}

              {[12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((num, i) => {
                const angle = i * 30 - 90
                const radius = 130
                const x = Math.cos((angle * Math.PI) / 180) * radius
                const y = Math.sin((angle * Math.PI) / 180) * radius

                return (
                  <div
                    key={num}
                    className="absolute text-2xl font-bold text-foreground/70"
                    style={{
                      left: `calc(50% + ${x}px)`,
                      top: `calc(50% + ${y}px)`,
                      transform: "translate(-50%, -50%)",
                    }}
                  >
                    {num}
                  </div>
                )
              })}

              <div className="absolute w-4 h-4 bg-primary rounded-full z-30 shadow-lg" />

              <div
                className="absolute w-2 h-20 bg-foreground rounded-full origin-bottom z-20 shadow-md"
                style={{
                  bottom: "50%",
                  left: "calc(50% - 4px)",
                  transform: `rotate(${hourAngle}deg)`,
                  transition: "transform 0.5s cubic-bezier(0.4, 0.0, 0.2, 1)",
                }}
              />

              <div
                className="absolute w-1.5 h-28 bg-foreground rounded-full origin-bottom z-20 shadow-md"
                style={{
                  bottom: "50%",
                  left: "calc(50% - 3px)",
                  transform: `rotate(${minuteAngle}deg)`,
                  transition: "transform 0.5s cubic-bezier(0.4, 0.0, 0.2, 1)",
                }}
              />

              {showSeconds && (
                <div
                  className="absolute w-0.5 h-32 bg-accent rounded-full origin-bottom z-20"
                  style={{
                    bottom: "50%",
                    left: "calc(50% - 1px)",
                    transform: `rotate(${secondAngle}deg)`,
                    transition: "transform 0.1s linear",
                  }}
                />
              )}

              {!format24h && (
                <div className="absolute bottom-16 left-1/2 -translate-x-1/2 text-sm font-semibold text-muted-foreground bg-card/80 px-3 py-1 rounded-full border border-primary/20">
                  {period}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-4">
        <Button
          variant={isAnalog ? "default" : "outline"}
          size="lg"
          onClick={() => setIsAnalog(!isAnalog)}
          className="gap-2 min-w-[180px]"
        >
          <Watch className="w-5 h-5" />
          {isAnalog ? "Vista digital" : "Vista analógica"}
        </Button>

        <Button
          variant={showSeconds ? "default" : "outline"}
          size="lg"
          onClick={() => setShowSeconds(!showSeconds)}
          className="gap-2 min-w-[180px]"
        >
          <Clock className="w-5 h-5" />
          {showSeconds ? "Ocultar segundos" : "Mostrar segundos"}
        </Button>

        <Button
          variant={format24h ? "default" : "outline"}
          size="lg"
          onClick={() => setFormat24h(!format24h)}
          className="gap-2 min-w-[180px]"
        >
          <Clock className="w-5 h-5" />
          {format24h ? "Formato 12h" : "Formato 24h"}
        </Button>

        <Button
          variant={isDark ? "default" : "outline"}
          size="lg"
          onClick={() => setIsDark(!isDark)}
          className="gap-2 min-w-[180px]"
        >
          {isDark ? (
            <>
              <Moon className="w-5 h-5" />
              Tema oscuro
            </>
          ) : (
            <>
              <Sun className="w-5 h-5" />
              Tema claro
            </>
          )}
        </Button>
      </div>
    </div>
  )
}