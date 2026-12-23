import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'
import { Providers } from './providers'

export const metadata: Metadata = {
  title: { default: 'Ligeiro | Gestão para barbearias', template: '%s | Ligeiro' },
  description: 'Agendamento e gestão para barbearias modernas.',
  generator: 'Ligeiro',
  // iOS: abre em tela cheia quando instalado na tela inicial e define o nome do ícone
  appleWebApp: { capable: true, title: 'Ligeiro', statusBarStyle: 'default' },
  // Tag antiga do iOS, para versões que ainda não leem só o manifest
  other: { 'apple-mobile-web-app-capable': 'yes' },
}

export const viewport: Viewport = { colorScheme: 'light', themeColor: '#18181b', userScalable: false }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">
        <Providers>{children}</Providers>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}