"use client"

import { useState } from "react"
import { ClockDisplay } from "@/components/clock-display"
import { Stopwatch } from "@/components/stopwatch"
import { WorldClock } from "@/components/world-clock"
import { Button } from "@/components/ui/button"
import { Clock, Timer, Globe } from "lucide-react"

export default function Home() {
  const [activeTab, setActiveTab] = useState<"clock" | "stopwatch" | "worldclock">("clock")

  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-4">
      {/* Navegación de tabs */}
      <div className="flex gap-4 mb-8">
        <Button
          variant={activeTab === "clock" ? "default" : "outline"}
          onClick={() => setActiveTab("clock")}
          className="gap-2"
        >
          <Clock className="w-5 h-5" />
          Reloj
        </Button>
        <Button
          variant={activeTab === "stopwatch" ? "default" : "outline"}
          onClick={() => setActiveTab("stopwatch")}
          className="gap-2"
        >
          <Timer className="w-5 h-5" />
          Cronómetro
        </Button>
        <Button
          variant={activeTab === "worldclock" ? "default" : "outline"}
          onClick={() => setActiveTab("worldclock")}
          className="gap-2"
        >
          <Globe className="w-5 h-5" />
          Reloj Mundial
        </Button>
      </div>

      {/* Contenido dinámico */}
      {activeTab === "clock" && <ClockDisplay />}
      {activeTab === "stopwatch" && <Stopwatch />}
      {activeTab === "worldclock" && <WorldClock />}
    </main>
  )
}