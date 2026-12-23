'use client'

import { useEffect, useId, useState } from 'react'

import { LigeroMark } from '@/components/ligero-mark'

const DEFAULT_MESSAGES = [
  'Carregando seu painel...',
  'Sincronizando agenda...',
  'Preparando atendimentos...',
  'Quase pronto...',
]

interface LoadingScreenProps {
  // Frases que se alternam embaixo da barra de progresso
  messages?: string[]
}

// Tela cheia de carregamento: logo animado, anel girando e frases que se alternam.
export function LoadingScreen({ messages = DEFAULT_MESSAGES }: LoadingScreenProps) {
  const ringGradient = `${useId()}-ring`
  const [index, setIndex] = useState(0)
  const [visible, setVisible] = useState(true)

  // A cada 2,4s a frase some, troca e reaparece
  useEffect(() => {
    if (messages.length < 2) return
    let swap: ReturnType<typeof setTimeout>
    const interval = setInterval(() => {
      setVisible(false)
      swap = setTimeout(() => {
        setIndex((current) => (current + 1) % messages.length)
        setVisible(true)
      }, 260)
    }, 2400)
    return () => {
      clearInterval(interval)
      clearTimeout(swap)
    }
  }, [messages.length])

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#161C24] p-6 text-slate-100"
    >
      <div className="flex w-full max-w-xs flex-col items-center text-center">
        <div className="relative flex h-36 w-36 items-center justify-center">
          {/* Brilho laranja pulsando atrás do logo */}
          <div
            aria-hidden="true"
            className="animate-ligero-glow pointer-events-none absolute h-28 w-28 rounded-full bg-[#FF6500] blur-3xl"
          />

          {/* Anel girando */}
          <svg
            aria-hidden="true"
            viewBox="0 0 120 120"
            fill="none"
            className="animate-ligero-spin absolute inset-0 h-full w-full"
          >
            <defs>
              <linearGradient id={ringGradient} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FF9A00" />
                <stop offset="45%" stopColor="#FF6500" />
                <stop offset="85%" stopColor="#94A3B8" stopOpacity="0.35" />
                <stop offset="100%" stopColor="#64748B" stopOpacity="0" />
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r="54" stroke="#E2E8F0" strokeOpacity="0.12" strokeWidth="2.5" />
            <circle
              cx="60"
              cy="60"
              r="54"
              stroke={`url(#${ringGradient})`}
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="210 140"
            />
          </svg>

          <div className="animate-ligero-float relative z-10 flex h-20 w-20 items-center justify-center">
            <LigeroMark className="h-full w-full drop-shadow-[0_6px_18px_rgba(255,101,0,0.28)]" />
          </div>
        </div>

        <p className="mt-5 pl-[0.26em] text-2xl font-extrabold tracking-[0.26em] text-white">LIGERO</p>

        {/* Barra de progresso sem fim */}
        <div className="relative mt-5 h-1.5 w-48 overflow-hidden rounded-full bg-white/10">
          <div className="animate-ligero-shimmer h-full w-20 rounded-full bg-linear-to-r from-[#E64600] via-[#FF9A00] to-[#FF6500]" />
        </div>

        <p
          className={`mt-3.5 h-5 text-xs font-medium tracking-wide text-slate-400 transition-all duration-300 ${
            visible ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
          }`}
        >
          {messages[index % messages.length]}
        </p>
      </div>
    </div>
  )
}