"use client"

import { useState } from "react"
import { AnimatedTitle } from "@/components/ui/animated-title"
import { Button } from "@/components/ui/button"
import { RotateCcw, Sliders, Sun, Moon, Type, Sparkles } from "lucide-react"

export default function AnimacionDemoPage() {
  const [resetKey, setResetKey] = useState(0)
  const [text, setText] = useState("Maestros del Brillo\nColección Nezus 2026")
  const [duration, setDuration] = useState(0.8)
  const [stagger, setStagger] = useState(0.04)
  const [ease, setEase] = useState("power3.out")

  const handleReset = () => {
    setResetKey((prev) => prev + 1)
  }

  const easingOptions = [
    { label: "Power 3 Out (Premium Smooth)", value: "power3.out" },
    { label: "Power 4 Out (Strong Ease-out)", value: "power4.out" },
    { label: "Back Out (Playful Bounce)", value: "back.out(1.5)" },
    { label: "Elastic Out (Liquid Wave)", value: "elastic.out(1, 0.4)" },
    { label: "Linear (Steady)", value: "none" },
  ]

  return (
    <div className="min-h-screen bg-[#0d0d0d] text-white flex flex-col font-sans selection:bg-neutral-800 selection:text-white">
      {/* Studio Header */}
      <header className="border-b border-neutral-800 bg-[#0f0f0f] px-6 py-4 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-black" />
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-wider uppercase">Nezus Animation Studio</h1>
            <p className="text-[10px] text-neutral-400">Calibrador de Títulos GSAP (Giro Ventilador)</p>
          </div>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleReset} 
          className="border-neutral-700 bg-neutral-900 hover:bg-neutral-800 text-white hover:text-white flex items-center gap-2 text-xs transition-all active:scale-97"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reiniciar Animación
        </Button>
      </header>

      {/* Main Studio Workspace */}
      <div className="flex-1 grid lg:grid-cols-[380px_1fr] overflow-hidden">
        
        {/* Left Panel: Controls */}
        <aside className="border-r border-neutral-800 bg-[#0f0f0f] p-6 flex flex-col gap-6 overflow-y-auto">
          <div className="flex items-center gap-2 pb-2 border-b border-neutral-800">
            <Sliders className="w-4 h-4 text-neutral-400" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-300">Parámetros de Entrada</h2>
          </div>

          {/* Text Input */}
          <div className="space-y-2">
            <label className="text-xs text-neutral-400 flex items-center gap-1.5">
              <Type className="w-3.5 h-3.5" />
              Texto del Título (usa salto de línea para varias filas)
            </label>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full h-24 bg-neutral-900 border border-neutral-800 rounded-md p-3 text-sm text-neutral-100 placeholder-neutral-600 focus:outline-none focus:border-neutral-700 resize-none font-mono"
            />
          </div>

          {/* Duration Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-neutral-400">Duración por Letra</span>
              <span className="text-white font-mono">{duration}s</span>
            </div>
            <input
              type="range"
              min="0.2"
              max="2.5"
              step="0.1"
              value={duration}
              onChange={(e) => setDuration(parseFloat(e.target.value))}
              className="w-full accent-white bg-neutral-800 h-1 rounded-lg appearance-none cursor-pointer"
            />
            <p className="text-[10px] text-neutral-500">
              Tiempo total de rotación y aparición para cada letra individual.
            </p>
          </div>

          {/* Stagger Slider */}
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-neutral-400">Retraso (Stagger)</span>
              <span className="text-white font-mono">{stagger}s</span>
            </div>
            <input
              type="range"
              min="0.01"
              max="0.2"
              step="0.01"
              value={stagger}
              onChange={(e) => setStagger(parseFloat(e.target.value))}
              className="w-full accent-white bg-neutral-800 h-1 rounded-lg appearance-none cursor-pointer"
            />
            <p className="text-[10px] text-neutral-500">
              Intervalo de retraso antes de que comience el giro de la siguiente letra.
            </p>
          </div>

          {/* Easing Selection */}
          <div className="space-y-2">
            <label className="text-xs text-neutral-400">Curva de Suavizado (Easing)</label>
            <select
              value={ease}
              onChange={(e) => setEase(e.target.value)}
              className="w-full bg-neutral-900 border border-neutral-800 rounded-md p-2.5 text-sm text-neutral-100 focus:outline-none focus:border-neutral-700 cursor-pointer"
            >
              {easingOptions.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-[#0f0f0f]">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Guidelines Tips */}
          <div className="mt-auto border-t border-neutral-800 pt-6 text-[11px] text-neutral-500 space-y-2 leading-relaxed">
            <p className="font-semibold text-neutral-400">💡 Consejos de Diseño (Craft Sensibility):</p>
            <p>• Las letras giran 360 grados a la derecha (sentido horario), como las aspas de un ventilador.</p>
            <p>• Para títulos cortos, un stagger de 0.05s a 0.08s se siente natural y rítmico.</p>
            <p>• Para párrafos o títulos largos, reduce el stagger a 0.02s o 0.03s para no demorar la lectura del usuario.</p>
          </div>
        </aside>

        {/* Right Panel: Showcase Areas */}
        <main className="p-8 flex flex-col gap-8 overflow-y-auto">
          
          {/* Light Theme Environment */}
          <div className="flex-1 min-h-[300px] border border-neutral-800 rounded-lg overflow-hidden bg-[#F9F6F0] flex flex-col relative shadow-lg">
            <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 bg-white/85 backdrop-blur-xs border border-black/5 px-2.5 py-1 rounded-full shadow-xs">
              <Sun className="w-3.5 h-3.5 text-black" />
              <span className="text-[10px] text-black font-semibold uppercase tracking-wider">Entorno Claro (Fondo Arena / Beige)</span>
            </div>
            
            <div className="flex-grow flex items-center justify-center p-12 md:p-16">
              <AnimatedTitle
                text={text}
                theme="light"
                duration={duration}
                stagger={stagger}
                ease={ease}
                resetKey={resetKey}
                enableScrollTrigger={false}
                className="text-4xl md:text-5xl lg:text-6xl font-normal text-center select-none"
              />
            </div>
            
            <div className="bg-white/50 border-t border-black/5 px-6 py-3 text-[11px] text-black/50 flex justify-between">
              <span>Color Final: Negro (#000000)</span>
              <span>Prop: theme="light"</span>
            </div>
          </div>

          {/* Dark Theme Environment */}
          <div className="flex-1 min-h-[300px] border border-neutral-800 rounded-lg overflow-hidden bg-[#111111] flex flex-col relative shadow-lg">
            <div className="absolute top-4 left-4 z-10 flex items-center gap-1.5 bg-black/85 backdrop-blur-xs border border-white/5 px-2.5 py-1 rounded-full shadow-xs">
              <Moon className="w-3.5 h-3.5 text-white" />
              <span className="text-[10px] text-white font-semibold uppercase tracking-wider">Entorno Oscuro (Fondo Carbón / Negro)</span>
            </div>
            
            <div className="flex-grow flex items-center justify-center p-12 md:p-16">
              <AnimatedTitle
                text={text}
                theme="dark"
                duration={duration}
                stagger={stagger}
                ease={ease}
                resetKey={resetKey}
                enableScrollTrigger={false}
                className="text-4xl md:text-5xl lg:text-6xl font-normal text-center select-none"
              />
            </div>
            
            <div className="bg-black/50 border-t border-white/5 px-6 py-3 text-[11px] text-neutral-400 flex justify-between">
              <span>Color Final: Blanco (#FFFFFF)</span>
              <span>Prop: theme="dark"</span>
            </div>
          </div>

        </main>
      </div>
    </div>
  )
}
