// Tipos que espelham exatamente os contratos do backend (dossiê Aparo),
// em vez dos tipos mockados de `types/domain.ts`, que assumem um modelo
// multi-barbeiro que ainda não existe na API.

export type AppointmentStatus = 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'COMPLETED'

export type DayOfWeek =
  | 'MONDAY'
  | 'TUESDAY'
  | 'WEDNESDAY'
  | 'THURSDAY'
  | 'FRIDAY'
  | 'SATURDAY'
  | 'SUNDAY'

export interface ApiUser {
  id: string
  name: string
  email: string
}

export interface ApiBarbershop {
  id: string
  name: string
  phone?: string
  [key: string]: unknown
}

export interface ApiTokens {
  accessToken: string
  refreshToken: string
}

export interface RegisterRequest {
  name: string
  email: string
  password: string
  barbershopName: string
  barbershopPhone: string
}

export interface RegisterResponse {
  user: ApiUser
  barbershop: ApiBarbershop
  tokens: ApiTokens
}

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  accessToken: string
  refreshToken: string
}

export interface ApiService {
  id: string
  name: string
  // Decimal do Prisma chega como string (ex: "44.9")
  price: string
  durationMins: number
  active: boolean
}

export interface ApiSchedule {
  dayOfWeek: DayOfWeek
  openTime: string
  closeTime: string
  active: boolean
}

export interface ApiCustomer {
  id: string
  name: string
  phone: string
}

export interface ApiAppointment {
  id: string
  barbershopId: string
  serviceId: string
  customerId: string
  // ISO em UTC, mas o backend trata o horário UTC como horário local da barbearia
  date: string
  status: AppointmentStatus
  service: ApiService
  customer: ApiCustomer
}

export type AvailabilityReason = 'no_schedule' | 'fully_booked' | 'past_date'

// Resposta de GET /appointments/available (um dia) e de /available/week (array desses)
export interface ApiAvailability {
  date: string
  // Ausente quando a barbearia não tem horário configurado no dia
  dayOfWeek?: DayOfWeek
  available: boolean
  reason: AvailabilityReason | null
  // Horários livres no formato "HH:mm"
  slots: string[]
}


// ---- Página pública de agendamento ----

// A rota pública só devolve o necessário para o cliente escolher
export type ApiPublicService = Pick<ApiService, 'id' | 'name' | 'price' | 'durationMins'>

// Resposta de GET /services/:barbershopId (somente serviços ativos)
export interface ApiPublicBarbershop {
  // `phone` ainda precisa ser incluído pelo backend nesta rota
  barbershop: { name: string; phone?: string }
  services: ApiPublicService[]
}

export interface PublicAppointmentRequest {
  barbershopId: string
  serviceId: string
  customerName: string
  customerPhone: string
  date: string
}

// POST /appointments (barbeiro): a barbearia vem do token. Enviar barbershopId dá 400.
export interface CreateAppointmentRequest {
  serviceId: string
  customerName: string
  customerPhone: string
  date: string
}