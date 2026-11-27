'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'

import { PublicBookingForm, type BookingFormValues } from '@/components/public-booking-form'
import { SlotPicker } from '@/components/slot-picker'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { useCreateAppointment } from '@/hooks/use-appointments'
import { useBarbershop } from '@/hooks/use-barbershop'
import { usePublicWeek } from '@/hooks/use-public-booking'
import { useServices } from '@/hooks/use-services'
import { ApiError } from '@/lib/api-client'
import { buildAppointmentDate } from '@/lib/dates'
import { formatCurrency } from '@/lib/format'

// Montado só enquanto o modal está aberto: ao fechar, o estado some e a próxima
// abertura começa do zero.
function NewAppointmentFlow({ onDone }: { onDone: () => void }) {
  const services = useServices()
  const barbershop = useBarbershop()
  const createAppointment = useCreateAppointment()

  const [serviceId, setServiceId] = useState<string | null>(null)
  const [dayKey, setDayKey] = useState<string | null>(null)
  const [slot, setSlot] = useState<string | null>(null)

  // Os horários livres vêm do mesmo endpoint da página pública
  const week = usePublicWeek(barbershop.data?.id ?? '', serviceId)

  if (services.isPending || barbershop.isPending) {
    return <p className="text-sm text-muted-foreground">Carregando...</p>
  }

  if (services.isError || barbershop.isError) {
    return (
      <p className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
        Não foi possível carregar os dados. Tente novamente.
      </p>
    )
  }

  // Serviço inativo não tem horários disponíveis no backend (404), então nem aparece na lista
  const activeServices = services.data.filter((service) => service.active)

  if (activeServices.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Cadastre ou ative um serviço antes de criar agendamentos.
      </p>
    )
  }

  const chooseService = (id: string) => {
    setServiceId(id || null)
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
        // Sem barbershopId: a barbearia vem do token (enviar dá 400)
        serviceId,
        customerName: values.name.trim(),
        customerPhone: values.phone.replace(/\D/g, ''),
        date: buildAppointmentDate(dayKey, slot),
      },
      {
        onSuccess: onDone,
        onError: () => setSlot(null),
      },
    )
  }

  const error = createAppointment.error
  const errorMessage = !error
    ? undefined
    : error instanceof ApiError && error.status === 409
      ? 'Já existe agendamento nesse horário. Escolha outro.'
      : error.message

  return (
    <div className="grid gap-5">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="service">Serviço</Label>
        <select
          id="service"
          value={serviceId ?? ''}
          onChange={(event) => chooseService(event.target.value)}
          className="h-11 w-full rounded-[10px] border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <option value="">Selecione um serviço</option>
          {activeServices.map((service) => (
            <option key={service.id} value={service.id}>
              {service.name} · {service.durationMins} min · {formatCurrency(service.price)}
            </option>
          ))}
        </select>
      </div>

      {serviceId && (
        <div className="grid gap-2">
          <Label>Dia e horário</Label>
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
        </div>
      )}

      <PublicBookingForm
        canSubmit={Boolean(serviceId && dayKey && slot)}
        isPending={createAppointment.isPending}
        errorMessage={errorMessage}
        onSubmit={handleSubmit}
      />
    </div>
  )
}

// Botão + modal prontos para usar em qualquer tela: <NewAppointmentButton />
export function NewAppointmentButton() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus />
        Novo agendamento
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Novo agendamento</DialogTitle>
            <DialogDescription>
              Agende um cliente que ligou ou chegou sem marcar horário.
            </DialogDescription>
          </DialogHeader>
          <NewAppointmentFlow onDone={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </>
  )
}