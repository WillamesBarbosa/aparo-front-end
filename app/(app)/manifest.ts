import type { MetadataRoute } from 'next'

// Faz o Ligeiro ser instalável ("Adicionar à tela inicial") e abrir em tela cheia,
// sem a barra do navegador. No iOS, o Web Push só funciona com o app instalado assim.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Ligeiro',
    short_name: 'Ligeiro',
    description: 'Agendamento e gestão para barbearias.',
    lang: 'pt-BR',
    start_url: '/dashboard',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#fafaf9',
    theme_color: '#18181b',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}