'use client'

import { Button } from '@/components/ui/button'
import { formatDayShort } from '@/lib/dates'
import type { ApiAvailability } from '@/types/api'

const UNAVAILABLE_LABEL: Record<string, string> = {
  no_schedule: 'Fechado',
  fully_booked: 'Lotado',
  past_date: 'Passou',
}

// O dia vem como meia-noite em ISO ("2026-10-27T00:00:00.000Z"): os 10 primeiros caracteres
const dayKeyOf = (day: ApiAvailability) => day.date.slice(0, 10)

interface SlotPickerProps {
  // Resposta de GET /appointments/available/week
  days: ApiAvailability[]
  dayKey: string | null
  slot: string | null
  onDayChange: (dayKey: string) => void
  onSlotChange: (slot: string) => void
}

// Seletor de dia + horário, usado na página pública e no agendamento feito pelo barbeiro
export function SlotPicker({ days, dayKey, slot, onDayChange, onSlotChange }: SlotPickerProps) {
  const selectedDay = days.find((day) => dayKeyOf(day) === dayKey)

  return (
    <div className="grid gap-3">
      <ul className="flex gap-2 overflow-x-auto pb-1">
        {days.map((day) => {
          const key = dayKeyOf(day)
          const { weekday, day: dayNumber } = formatDayShort(key)
          return (
            <li key={key} className="shrink-0">
              <button
                type="button"
                disabled={!day.available}
                aria-pressed={key === dayKey}
                onClick={() => onDayChange(key)}
                className={`flex min-h-11 w-16 flex-col items-center rounded-[10px] border px-2 py-2 text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                  key === dayKey ? 'border-primary bg-primary text-primary-foreground' : 'bg-card'
                }`}
              >
                <span className="text-xs capitalize">{weekday}</span>
                <span className="text-base font-semibold">{dayNumber}</span>
                {!day.available && (
                  <span className="text-[10px]">
                    {UNAVAILABLE_LABEL[day.reason ?? ''] ?? 'Indisponível'}
                  </span>
                )}
              </button>
            </li>
          )
        })}
      </ul>

      {selectedDay && (
        <ul className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {selectedDay.slots.map((time) => (
            <li key={time}>
              <Button
                type="button"
                variant={time === slot ? 'default' : 'outline'}
                aria-pressed={time === slot}
                className="w-full"
                onClick={() => onSlotChange(time)}
              >
                {time}
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}