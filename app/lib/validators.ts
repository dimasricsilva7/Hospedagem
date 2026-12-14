import { z } from "zod";

const slug = z
  .string()
  .trim()
  .min(1, "Informe um slug")
  .max(60)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use apenas minúsculas, números e hífens");

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("E-mail inválido"),
  password: z.string().min(1, "Informe a senha"),
});

export const changePasswordSchema = z
  .object({
    current: z.string().min(1, "Informe a senha atual"),
    next: z.string().min(8, "A nova senha precisa ter ao menos 8 caracteres"),
    confirm: z.string(),
  })
  .refine((d) => d.next === d.confirm, { path: ["confirm"], message: "As senhas não coincidem" });

export const hotelSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome do hotel").max(120),
  slug,
  shortCode: z.string().trim().max(16).optional().or(z.literal("")),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  logoUrl: z.string().trim().url("URL inválida").optional().or(z.literal("")),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Cor inválida").default("#0e7490"),
  secondaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Cor inválida").default("#f59e0b"),
  whatsapp: z.string().trim().max(20).optional().or(z.literal("")),
  email: z.string().trim().email("E-mail inválido").optional().or(z.literal("")),
  instagram: z.string().trim().max(200).optional().or(z.literal("")),
  facebook: z.string().trim().max(200).optional().or(z.literal("")),
  city: z.string().trim().max(120).optional().or(z.literal("")),
  isActive: z.coerce.boolean().default(true),
});

export const campaignMetaSchema = z.object({
  hotelId: z.string().min(1, "Selecione um hotel"),
  name: z.string().trim().min(2, "Informe o nome da campanha").max(120),
  slug,
  startsAt: z.string().optional().or(z.literal("")),
  endsAt: z.string().optional().or(z.literal("")),
  timezone: z.string().default("America/Sao_Paulo"),
});

// Entrada pública do formulário de lead. Validação no servidor (fronteira de confiança).
export const leadSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome").max(120),
  email: z.string().trim().toLowerCase().email("E-mail inválido").optional().or(z.literal("")),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  // campos personalizados (cpf, city, adults, children, ...) chegam como strings
  custom: z.record(z.string(), z.string()).optional(),
  consentMarketing: z.boolean().default(false),
  campaignId: z.string().min(1),
  landingPage: z.string().max(500).optional(),
  utm: z.record(z.string(), z.string()).optional(),
  fbclid: z.string().max(255).optional(),
  gclid: z.string().max(255).optional(),
  // honeypot: deve chegar vazio (bot preenche)
  website: z.string().optional(),
});

export type LeadInput = z.infer<typeof leadSchema>;

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Horário inválido");
const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida");

// Quarto (admin). Preços chegam em reais como string; convertidos em centavos no servidor.
export const roomSchema = z.object({
  name: z.string().trim().min(2, "Informe o nome do quarto").max(120),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  mainImage: z.string().trim().url("URL inválida").optional().or(z.literal("")),
  images: z.array(z.string().trim().url()).optional(),
  amenities: z.array(z.string().trim().min(1)).optional(),
  beds: z.string().trim().max(120).optional().or(z.literal("")),
  maxAdults: z.coerce.number().int().min(1).max(30).default(2),
  maxChildren: z.coerce.number().int().min(0).max(30).default(0),
  priceOriginal: z.string().trim().optional().or(z.literal("")), // reais
  pricePromo: z.string().trim().optional().or(z.literal("")), // reais
  badgeCount: z.coerce.number().int().min(0).max(99).optional(),
  active: z.coerce.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
});

// Configurações de reserva (admin).
export const reservationConfigSchema = z.object({
  enabled: z.coerce.boolean().default(true),
  whatsapp: z.string().trim().max(20).optional().or(z.literal("")),
  checkInMin: time,
  checkInMax: time,
  checkOutMax: time,
  checkOutDefault: time,
  timeStepMin: z.coerce.number().int().min(5).max(120).default(30),
  minNights: z.coerce.number().int().min(1).max(365).default(1),
  maxNights: z.coerce.number().int().min(1).max(365).default(30),
  maxGuests: z.coerce.number().int().min(1).max(50).default(10),
  buttonLabel: z.string().trim().min(2).max(80).default("Solicitar reserva pelo WhatsApp"),
  rules: z.string().trim().max(3000).optional().or(z.literal("")),
  discountPercent: z.coerce.number().int().min(0).max(95).default(0),
  offerDiscountPercent: z.coerce.number().int().min(0).max(95).default(50),
});

// Solicitação de reserva (público). SEM preços — o servidor recalcula a partir do quarto no banco.
export const reservationSchema = z.object({
  campaignId: z.string().min(1),
  roomId: z.string().min(1, "Selecione uma acomodação"),
  leadId: z.string().optional().or(z.literal("")),
  guestName: z.string().trim().min(2, "Informe seu nome").max(120),
  guestPhone: z.string().trim().max(20).optional().or(z.literal("")),
  guestEmail: z.string().trim().toLowerCase().email().optional().or(z.literal("")),
  checkIn: isoDate,
  checkInTime: time,
  checkOut: isoDate,
  checkOutTime: time,
  adults: z.coerce.number().int().min(1).max(50).default(1),
  children: z.coerce.number().int().min(0).max(50).default(0),
  childrenAges: z.array(z.coerce.number().int().min(0).max(17)).optional(),
  rooms: z.coerce.number().int().min(1).max(20).default(1),
  pet: z.coerce.boolean().optional(),
  board: z.enum(["meia", "completa"]).optional(),
  eventId: z.string().max(100).optional(), // dedupe Lead navegador (fbq) × server-side (CAPI); ausente = sem CAPI
  website: z.string().optional(), // honeypot
});

// Evento de tracking first-party enviado pelo navegador (SiteTracker) para /api/track.
export const trackSchema = z.object({
  hotelSlug: z.string().trim().min(1).max(80),
  type: z.enum(["pageview", "click"]),
  name: z.string().trim().min(1).max(200),
  path: z.string().trim().max(300).optional(),
  referrer: z.string().trim().max(500).optional(),
  utmSource: z.string().trim().max(120).optional(),
  utmMedium: z.string().trim().max(120).optional(),
  utmCampaign: z.string().trim().max(120).optional(),
  device: z.enum(["mobile", "desktop"]).optional(),
});

// Formas de pagamento que o admin pode registrar (coletado via WhatsApp).
export const PAYMENT_METHODS = ["PIX", "Boleto", "Cartão parcelado"] as const;
export const paymentMethodSchema = z.enum(PAYMENT_METHODS).default("PIX");

// Reserva criada manualmente pelo admin (dados coletados via WhatsApp). Mais permissivo que a pública.
export const manualReservationSchema = z.object({
  hotelId: z.string().min(1, "Selecione o hotel"),
  roomId: z.string().min(1, "Selecione a acomodação"),
  guestName: z.string().trim().min(2, "Informe o nome do hóspede").max(120),
  guestCpf: z.string().trim().max(20).optional().or(z.literal("")),
  guestPhone: z.string().trim().max(20).optional().or(z.literal("")),
  guestEmail: z.string().trim().toLowerCase().email().optional().or(z.literal("")),
  checkIn: isoDate,
  checkInTime: time,
  checkOut: isoDate,
  checkOutTime: time,
  adults: z.coerce.number().int().min(1).max(50).default(2),
  children: z.coerce.number().int().min(0).max(50).default(0),
  rooms: z.coerce.number().int().min(1).max(20).default(1),
  paymentMethod: paymentMethodSchema,
  status: z.enum(["PENDENTE", "EM_ATENDIMENTO", "CONFIRMADA", "CANCELADA"]).default("PENDENTE"),
});

export type RoomInput = z.infer<typeof roomSchema>;
export type ReservationInput = z.infer<typeof reservationSchema>;
export type ManualReservationInput = z.infer<typeof manualReservationSchema>;
