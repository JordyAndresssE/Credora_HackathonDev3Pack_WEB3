"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import { DotLottieReact } from '@lottiefiles/dotlottie-react'

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)
  const dotLottieRef = React.useRef<any>(null)

  React.useEffect(() => {
    setMounted(true)
  }, [])

  const handleToggle = () => {
    const isDark = theme === "dark"
    if (dotLottieRef.current) {
      // Intentamos cambiar la dirección o velocidad para que la animación se invierta
      if (typeof dotLottieRef.current.setDirection === 'function') {
        dotLottieRef.current.setDirection(isDark ? -1 : 1)
      } else if (typeof dotLottieRef.current.setSpeed === 'function') {
        dotLottieRef.current.setSpeed(isDark ? -1 : 1)
      }
      
      if (typeof dotLottieRef.current.play === 'function') {
        dotLottieRef.current.play()
      }
    }
    setTheme(isDark ? "light" : "dark")
  }

  if (!mounted) {
    return <div className="h-10 w-10" />
  }

  return (
    <button
      onClick={handleToggle}
      className="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
      aria-label="Toggle theme"
    >
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-1">
        <DotLottieReact
          src="/Toogle.lottie"
          loop={false}
          autoplay={false}
          dotLottieRefCallback={(dotLottie) => {
            if (dotLottie) {
              dotLottieRef.current = dotLottie
              // Opcionalmente podemos saltar al final/inicio si ya está en ese tema
              if (theme === "dark" && typeof dotLottie.setFrame === 'function') {
                 dotLottie.setFrame(100)
              }
            }
          }}
        />
      </div>
    </button>
  )
}
