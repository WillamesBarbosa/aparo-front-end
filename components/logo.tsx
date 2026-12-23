import Image from 'next/image'

interface LogoProps {
  // Classes do texto ao lado do símbolo (ex: cor branca no menu escuro)
  className?: string
}

// Símbolo + nome do app. O símbolo vem de public/brand/logo-mark.svg
export function Logo({ className }: LogoProps) {
  return (
    <span className="flex items-center gap-3">
      <Image
        src="/brand/logo-mark.svg"
        alt=""
        width={36}
        height={36}
        unoptimized
        className="size-9 rounded-xl"
      />
      <span className={`text-xl font-semibold tracking-tight ${className ?? ''}`}>Ligero</span>
    </span>
  )
}