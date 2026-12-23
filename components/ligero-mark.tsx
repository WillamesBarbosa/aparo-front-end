import { useId } from 'react'

// Símbolo do Ligero em SVG (prata + laranja). Os ids dos gradientes são únicos por
// instância, para duas marcas na mesma página não "emprestarem" o gradiente uma da outra.
export function LigeroMark({ className }: { className?: string }) {
  const id = useId()
  const orange = `${id}-orange`
  const silver = `${id}-silver`

  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={orange} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FF9A00" />
          <stop offset="50%" stopColor="#FF6500" />
          <stop offset="100%" stopColor="#E64600" />
        </linearGradient>
        <linearGradient id={silver} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E2E8F0" />
          <stop offset="45%" stopColor="#94A3B8" />
          <stop offset="100%" stopColor="#64748B" />
        </linearGradient>
      </defs>
      <g transform="translate(-8, -2) scale(0.96)">
        <path d="M56 26 L104 16 L88 94 L118 76 L104 98 L82 112 L78 130 L166 130 L154 164 L40 164 L54 102 L44 108 L56 26 Z" fill={`url(#${silver})`} />
        <path d="M62 32 L96 25 L80 96 L52 110 Z" fill={`url(#${orange})`} />
        <path d="M52 134 L156 134 L148 158 L46 158 Z" fill={`url(#${orange})`} />
        <path d="M18 118 L188 18 L142 74 L168 68 L112 106 L132 100 L66 134 L88 114 L32 146 Z" fill={`url(#${silver})`} />
        <path d="M28 114 L180 26 L136 66 L74 98 Z" fill={`url(#${orange})`} />
        <path d="M126 78 L160 72 L120 96 Z" fill={`url(#${orange})`} />
        <path d="M12 152 L98 98 L84 118 L34 152 Z" fill={`url(#${orange})`} />
      </g>
    </svg>
  )
}