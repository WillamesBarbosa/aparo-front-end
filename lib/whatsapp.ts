import { formatAppointmentTime, formatDayLong } from '@/lib/dates'
import type { AppointmentStatus } from '@/types/api'

// Monta o link do WhatsApp (wa.me) com o texto já preenchido.
// Os telefones ficam salvos só com DDD + número ("81999999999"), então
// acrescentamos o código do Brasil (55) quando ele não estiver lá.
export function buildWhatsAppUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '')
  // Com o 55 o número tem 12 ou 13 dígitos. Sem ele, 10 ou 11 (o DDD 55 do RS também começa com 55)
  const withCountry = digits.startsWith('55') && digits.length >= 12 ? digits : `55${digits}`
  return `https://wa.me/${withCountry}?text=${encodeURIComponent(message)}`
}

interface AppointmentMessageInput {
  customerName: string
  barbershopName: string
  date: string
  status: AppointmentStatus
}

export function buildAppointmentMessage({
  customerName,
  barbershopName,
  date,
  status,
}: AppointmentMessageInput): string {
  const firstName = customerName.trim().split(' ')[0]
  const day = formatDayLong(date.slice(0, 10))
  const time = formatAppointmentTime(date)

  if (status === 'CONFIRMED') {
    return `Olá, ${firstName}! Aqui é da ${barbershopName}. Passando para lembrar do seu horário ${day} às ${time}. Te esperamos!`
  }
  return `Olá, ${firstName}! Aqui é da ${barbershopName}. Posso confirmar o seu horário para ${day} às ${time}?`
}