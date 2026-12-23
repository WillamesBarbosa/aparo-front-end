// Gera os ícones PNG do app instalável a partir do SVG mestre.
//
// Uso:   npm run icons
// Entrada: public/brand/icon-source.svg  (quadrado, com o fundo já pintado)
// Saída:   public/icons/icon-192.png, icon-512.png, icon-maskable-512.png
//          app/apple-icon.png (180x180, o ícone da tela inicial do iOS)
//
// Ajuste BACKGROUND para a cor de fundo do seu logo: ela preenche as bordas do
// ícone "maskable" e o fundo do apple-icon (o iOS troca transparência por preto).
import { mkdir } from 'node:fs/promises'
import sharp from 'sharp'

const SOURCE = 'public/brand/icon-source.svg'
const BACKGROUND = '#F97316'

await mkdir('public/icons', { recursive: true })

// Ícones normais: o logo ocupa o quadrado inteiro
for (const size of [192, 512]) {
  await sharp(SOURCE, { density: 384 }).resize(size, size).png().toFile(`public/icons/icon-${size}.png`)
}

// Maskable: o Android recorta o ícone em círculo/quadrado arredondado, então o logo
// precisa ficar na "zona segura" (central, ~60%) sobre um fundo sólido
const MASKABLE = 512
const inner = Math.round(MASKABLE * 0.6)
const logo = await sharp(SOURCE, { density: 384 }).resize(inner, inner).png().toBuffer()
await sharp({ create: { width: MASKABLE, height: MASKABLE, channels: 4, background: BACKGROUND } })
  .composite([{ input: logo, gravity: 'center' }])
  .png()
  .toFile('public/icons/icon-maskable-512.png')

// iOS: 180x180, sem transparência
await sharp(SOURCE, { density: 384 })
  .resize(180, 180)
  .flatten({ background: BACKGROUND })
  .png()
  .toFile('app/apple-icon.png')

console.log('Ícones gerados em public/icons e app/apple-icon.png')