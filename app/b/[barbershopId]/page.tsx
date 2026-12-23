'use client'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import { CircleCheck } from 'lucide-react'

import { PublicBookingForm, type BookingFormValues } from '@/components/public-booking-form'
import { SlotPicker } from '@/components/slot-picker'
import { Button } from '@/components/ui/button'
import {
  useCreatePublicAppointment,
  usePublicBarbershop,
  usePublicWeek,
} from '@/hooks/use-public-booking'
import { ApiError } from '@/lib/api-client'
import { buildAppointmentDate, formatDayLong } from '@/lib/dates'
import { formatCurrency, formatPhone } from '@/lib/format'
import { LoadingScreen } from '@/components/loading-screen'

export default function PublicBookingPage() {
  const { barbershopId } = useParams<{ barbershopId: string }>()

  // O que o cliente já escolheu
  const [serviceId, setServiceId] = useState<string | null>(null)
  const [dayKey, setDayKey] = useState<string | null>(null)
  const [slot, setSlot] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const barbershop = usePublicBarbershop(barbershopId)
  const week = usePublicWeek(barbershopId, serviceId)
  const createAppointment = useCreatePublicAppointment()

  if (barbershop.isPending) {
    return <LoadingScreen messages={['Carregando serviços...', 'Quase pronto...']} />
  }

  if (barbershop.isError) {
    const notFound = barbershop.error instanceof ApiError && barbershop.error.status === 404
    return (
      <main className="mx-auto max-w-xl p-6">
        <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {notFound ? 'Barbearia não encontrada. Confira o link.' : barbershop.error.message}
        </p>
      </main>
    )
  }

  const { barbershop: shop, services } = barbershop.data
  const selectedService = services.find((service) => service.id === serviceId)

  const chooseService = (id: string) => {
    setServiceId(id)
    setDayKey(null)
    setSlot(null)
    createAppointment.reset()
  }

  const chooseDay = (key: string) => {
    setDayKey(key)
    setSlot(null)
    createAppointment.reset()
  }

  const handleSubmit = (values: BookingFormValues) => {
    if (!serviceId || !dayKey || !slot) return
    createAppointment.mutate(
      {
        barbershopId,
        serviceId,
        customerName: values.name.trim(),
        customerPhone: values.phone.replace(/\D/g, ''),
        date: buildAppointmentDate(dayKey, slot),
      },
      {
        onSuccess: () => setDone(true),
        // Horário ocupado ou inválido: pede para escolher de novo
        onError: () => setSlot(null),
      },
    )
  }

  const resetAll = () => {
    setServiceId(null)
    setDayKey(null)
    setSlot(null)
    setDone(false)
    createAppointment.reset()
  }

  // Mensagem amigável para o conflito de horário; nos outros casos, a do backend
  const error = createAppointment.error
  const errorMessage = !error
    ? undefined
    : error instanceof ApiError && error.status === 409
      ? 'Esse horário acabou de ser ocupado. Escolha outro horário.'
      : error.message

  if (done && selectedService && dayKey && slot) {
    return (
      <main className="mx-auto max-w-xl p-6">
        <div className="grid gap-4 rounded-[14px] border bg-card p-6 text-center">
          <CircleCheck className="mx-auto size-12 text-green-700" />
          <h1 className="text-xl font-semibold">Agendamento solicitado!</h1>
          <p className="text-sm text-muted-foreground">
            {selectedService.name} na {shop.name}
            <br />
            <span className="capitalize">{formatDayLong(dayKey)}</span> às {slot}
          </p>
          <p className="text-sm text-muted-foreground">
            A barbearia vai confirmar o seu horário em breve.
          </p>
          {shop.phone && (
          <p className="text-sm text-muted-foreground">
            Precisa remarcar ou cancelar? Fale com a barbearia:{' '}
            <a
              href={`tel:${shop.phone.replace(/\D/g, '')}`}
              className="font-medium text-primary hover:underline"
            >
              {formatPhone(shop.phone)}
            </a>
          </p>
          )}
          <Button variant="outline" onClick={resetAll}>
            Fazer outro agendamento
          </Button>
        </div>
      </main>
    )
  }

  return (
    <main className="mx-auto grid max-w-xl gap-8 p-6">
      <header>
        <h1 className="text-2xl font-semibold">{shop.name}</h1>
        <p className="mt-1 text-sm text-muted-foreground">Agende o seu horário.</p>
      </header>

      {/* 1. Serviço */}
      <section className="grid gap-3">
        <h2 className="font-semibold">1. Escolha o serviço</h2>
        {services.length === 0 && (
          <p className="text-sm text-muted-foreground">
            Esta barbearia ainda não tem serviços disponíveis.
          </p>
        )}
        <ul className="grid gap-2">
          {services.map((service) => (
            <li key={service.id}>
              <button
                type="button"
                aria-pressed={service.id === serviceId}
                onClick={() => chooseService(service.id)}
                className={`flex min-h-11 w-full items-center justify-between rounded-[14px] border p-4 text-left transition-colors ${
                  service.id === serviceId ? 'border-primary bg-primary/5' : 'bg-card hover:bg-muted/50'
                }`}
              >
                <span>
                  <span className="block font-medium">{service.name}</span>
                  <span className="text-sm text-muted-foreground">{service.durationMins} min</span>
                </span>
                <span className="font-semibold">{formatCurrency(service.price)}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {/* 2. Dia e horário */}
      {serviceId && (
        <section className="grid gap-3">
          <h2 className="font-semibold">2. Escolha o dia e o horário</h2>

          {week.isPending && <p className="text-sm text-muted-foreground">Buscando horários...</p>}
          {week.isError && (
            <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {week.error.message}
            </p>
          )}

          {week.data && (
            <SlotPicker
              days={week.data}
              dayKey={dayKey}
              slot={slot}
              onDayChange={chooseDay}
              onSlotChange={setSlot}
            />
          )}
        </section>
      )}

      {/* 3. Dados do cliente */}
      {serviceId && (
        <section className="grid gap-3">
          <h2 className="font-semibold">3. Seus dados</h2>
          <PublicBookingForm
            canSubmit={Boolean(serviceId && dayKey && slot)}
            isPending={createAppointment.isPending}
            errorMessage={errorMessage}
            onSubmit={handleSubmit}
          />
        </section>
      )}
    </main>
  )
}