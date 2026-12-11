import { PrismaClient } from "@prisma/client";
import { defaultContent, defaultFormConfig, defaultReservation, defaultTracking, normalizeReservation, type CampaignContent } from "../app/lib/content";
import { hashPassword } from "../app/lib/crypto";

const db = new PrismaClient();

// Fotos reais por quarto (CDN letsbook do Nannai Muro Alto — uma por categoria, distintas).
const RQ = (id: number) => `https://letsimage.s3.amazonaws.com/letsbook/237/quartos/${id}/1.jpg`;

// Logo oficial e imagens/vídeos fornecidos pelo responsável (editáveis no painel).
const LOGO = "/assets/resorts/nannai-muro-alto/logo-nannai.jpg";
const HERO_IMAGES = [
  "https://nannai-resort-spa.hotelempernambuco.com/data/Images/OriginalPhoto/17188/1718870/1718870030/image-porto-de-galinhas-nannai-muro-alto-94.JPEG",
  "https://content.r9cdn.net/rimg/himg/8e/d5/01/ice-470279-01ccb9-973804.jpg?width=1200&height=630&crop=true",
  "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEj7s9bSnI_kZqlPkZhVFsLMnnD2TODlLRMMPKUgq2vy_wudYAlquURf4szx5zGllvYQdRjDk784d7NdDIF1AtGHRmDfxXfFgifVnRC8wUK-rqREW4iunsn8mbSOo8LwkMGRrTc-h60DEXiq/s1600/Nannai+Resort+%2526+SPA+Bangalo%25CC%2582+Beira+Mar+12.jpg",
  "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTk5nTGjlmwq31JBEA4ToBSCWWDZ-BNSXOq5OeTAlSsmloJqx0NFrPe-Z4&s=10",
  "https://letsimage.s3.amazonaws.com/editor/nannai/imgs/1744208690918-geral_1.jpg",
];
const HERO_VIDEOS = [
  "/assets/resorts/nannai-muro-alto/videos/nannai-1.mp4",
  "/assets/resorts/nannai-muro-alto/videos/nannai-2.mp4",
];

// Fotos fornecidas pelo responsável (editáveis no painel).
const OFFER_BG = "https://cf.bstatic.com/xdata/images/hotel/max1024x768/911593854.jpg?k=48fb8f69e6ed3692e561c5af0aa0f8fd564334a4283b4b75f26925edb5f49c85&o=";
const ABOUT_IMG = "/assets/resorts/nannai-muro-alto/resort-collage.png"; // "Paraíso tropical em foco" (fornecida pelo responsável)
const DESTINO_IMG = "/assets/resorts/nannai-muro-alto/destino-collage.png"; // "Colagem de Spa Tropical à Beira-Mar"
const FINALCTA_IMG = "https://cf.bstatic.com/xdata/images/hotel/max1024x768/911613178.jpg?k=7823ab7db2e47d69f77d6ff5d52af002db751cb92aa9dc9a99b233c7653394c0&o=";
const GALLERY_IMAGES = [
  { url: "https://cf.bstatic.com/xdata/images/hotel/max1024x768/911593179.jpg?k=31604f12030dcdb95ff4500bab8039af841ad2c0d137d36ca6254b936f97dbcc&o=", caption: "Piscinas e paisagismo tropical" },
  { url: "https://cf.bstatic.com/xdata/images/hotel/max1024x768/475625148.jpg?k=760b84cf7e985fad504c1f5361e4513f34350d4c1b3a15b3983fcdff9613df98&o=", caption: "Vista para o mar de Muro Alto" },
  { url: "https://cf.bstatic.com/xdata/images/hotel/max1024x768/911593855.jpg?k=ed068647329610e48382742248fd3d40320433d31e0bcb4b52a2c697e2222f57&o=", caption: "Ambientes exclusivos" },
  { url: "https://cf.bstatic.com/xdata/images/hotel/max1024x768/911595700.jpg?k=2ef3f34a6892e485dc6505d0e7e8c583925f93347f4642fdb762c5d794320044&o=", caption: "Acomodações sofisticadas" },
  { url: "https://cf.bstatic.com/xdata/images/hotel/max1024x768/911605129.jpg?k=55b0e3eef2a8700705d9e355c15fb150ed69f044b03d88fdf702c3db63756dbd&o=", caption: "Áreas de lazer" },
  { url: "https://cf.bstatic.com/xdata/images/hotel/max1024x768/475622026.jpg?k=1a0d0ca583827db5895226ba650c5c04ca3e35327a4f8323a893a248f8cf4fd4&o=", caption: "Praia de águas mornas e calmas" },
  { url: "https://cf.bstatic.com/xdata/images/hotel/max1024x768/911613180.jpg?k=7234b59b7e7f69bc67d9840a20eb1fae136e042b722b4957dabe8bef0fbab980&o=", caption: "Gastronomia diferenciada" },
  { url: "https://cf.bstatic.com/xdata/images/hotel/max1024x768/911615003.jpg?k=1452a9c4627c58bc301d1f4441affd5f91f6ab4d2f16ca17babce8fc8085a6ff&o=", caption: "Momentos para recordar" },
];
// Avaliações reais fornecidas pelo responsável.
const REVIEWS = [
  { name: "Ana", rating: 5, source: "Brasil", demo: false, text: "Nossa experiência no Nannai Muro Alto foi simplesmente extraordinária! Tudo impecável, do início ao fim. A acomodação é maravilhosa, extremamente confortável, com uma atmosfera de tranquilidade, sofisticação e exclusividade." },
  { name: "Marina", rating: 5, source: "Brasil", demo: false, text: "Simplesmente incrível, não há palavras que descrevam tão bem esse hotel, tem que viver a experiência para entender. Levam a experiência do cliente ao nível máximo." },
  { name: "Guillermo", rating: 5, source: "Brasil", demo: false, text: "Estrutura espetacular. Staff atenciosíssimo, com destaque para o Lucas (garçom), cujo atendimento consideramos impecável durante o jantar." },
  { name: "Jeremias", rating: 5, source: "Austrália", demo: false, text: "Equipe muito bem treinada, simpática e competente. Todos os ambientes impecáveis, absolutamente nada fora do lugar. Comida maravilhosa!" },
  { name: "Andreia", rating: 5, source: "Brasil", demo: false, text: "O ponto alto foi o chá da tarde — tinha tapioca, café, vários pães e doces e até supercoffee." },
  { name: "Luiz", rating: 5, source: "Brasil", demo: false, text: "Todas as refeições de excelente qualidade e variedade também." },
  { name: "Ricardo", rating: 5, source: "Brasil", demo: false, text: "Excelente café da manhã, bom atendimento no geral nos restaurantes e piscina." },
];

async function main() {
  // Migra o slug antigo "resort-exemplo" → "nannai-muroalto" preservando o mesmo hotel (id, quartos, reservas).
  await db.hotel.updateMany({ where: { slug: "resort-exemplo" }, data: { slug: "nannai-muroalto" } });
  // WhatsApp/e-mail ficam vazios de propósito: configure no painel (não inventar contato do NANNAI).
  const hotel = await db.hotel.upsert({
    where: { slug: "nannai-muroalto" },
    update: {}, // seed só CRIA o hotel; edições no painel (cores, WhatsApp, logo…) PERSISTEM entre deploys
    create: {
      name: "NANNAI Muro Alto",
      slug: "nannai-muroalto",
      shortCode: "NANNAI",
      description: "Luxo tropical à beira-mar na Praia de Muro Alto, Pernambuco.",
      logoUrl: LOGO,
      primaryColor: "#173e38",
      secondaryColor: "#a58a64",
      whatsapp: "558125100019", // WhatsApp de reservas do Nannai (81 2510-0019)
      email: null,
      city: "Muro Alto · Ipojuca — Pernambuco",
      isActive: true,
    },
  });

  // Conteúdo NANNAI Muro Alto. Textos verdadeiros/transparentes; SEM inventar preços, percentuais,
  // disponibilidade ou inclusões universais. Imagens são PLACEHOLDER até subir o acervo oficial.
  const content: CampaignContent = {
    ...defaultContent(),
    theme: { brand: "#173e38", accent: "#a58a64" },
    // Ordem: hero → (Natal/urgência, fixa) → O resort → Por que escolher → Momentos →
    // Refúgio (acomodações) → Destino → Acesso (form) → Avaliações → CTA → FAQ → (vídeos/confiança/rodapé, fixos)
    order: ["promo", "hero", "countdown", "about", "benefits", "gallery", "accommodations", "destination", "form", "testimonials", "finalCta", "faq"],
    promo: { text: "NATAL E ANO NOVO NO NANNAI MURO ALTO — condições especiais da Black Friday. Garanta sua data.", cta: "Saber mais", ctaHref: "#form" },
    hero: {
      kicker: "NANNAI MURO ALTO · PERNAMBUCO",
      title: "O extraordinário espera por você",
      subtitle:
        "Descubra o privilégio de viver Muro Alto. Bangalôs exclusivos, piscinas privativas, experiências gastronômicas e momentos inesquecíveis em um dos cenários mais especiais de Pernambuco.",
      offer: "Condições especiais de hospedagem",
      images: HERO_IMAGES, // rotativas a cada 3s (editáveis no painel → Hero)
      bgDesktop: HERO_IMAGES[0], // fallback
      bgMobile: HERO_IMAGES[0],
      overlay: 0.45,
      align: "center",
      height: "full",
      ctaLabel: "Conhecer condições especiais",
    },
    // Prazo da campanha editável no painel → Contagem regressiva.
    countdown: { endsAt: new Date("2026-12-10T23:59:00-03:00").toISOString(), finishedMessage: "As condições especiais desta campanha foram encerradas." },
    benefits: {
      title: "Uma experiência à altura do extraordinário",
      items: [
        { icon: "mar praia", title: "Praia de Muro Alto" },
        { icon: "piscina estrutura", title: "Piscinas privativas" },
        { icon: "gastronomia", title: "Alta gastronomia" },
        { icon: "melhor premiado", title: "Hospitalidade NANNAI" },
        { icon: "destino paraíso", title: "Destino paradisíaco" },
        { icon: "spa bem-estar", title: "SPA by L'Occitane" },
        { icon: "atendimento", title: "Atendimento dedicado" },
      ],
    },
    about: {
      title: "Mais do que uma hospedagem. Uma experiência para viver e recordar.",
      text:
        "Entre a beleza natural da Praia de Muro Alto e a sofisticação da hospitalidade NANNAI, cada detalhe convida a desacelerar e aproveitar o melhor da viagem. Descubra ambientes exclusivos, gastronomia diferenciada e experiências cuidadosamente pensadas para transformar seus dias em momentos especiais.",
      images: [ABOUT_IMG],
      highlights: ["Piscinas privativas", "Experiências gastronômicas", "SPA by L'Occitane", "Praia de Muro Alto"],
    },
    gallery: {
      title: "Momentos que merecem ser vividos",
      autoplay: true,
      images: GALLERY_IMAGES,
    },
    accommodations: {
      title: "Encontre o refúgio perfeito para sua experiência.",
      items: [
        { name: "Bangalô Jardim", capacity: "64 m² · até 3 adultos (ou 2 + 1 criança)", price: "R$ 1.725", description: "Piscina privativa, varanda e localização em área ajardinada do resort.", image: RQ(33), features: ["Piscina privativa", "Varanda", "Área ajardinada"] },
        { name: "Bangalô Piscina", capacity: "64 m² · até 3 adultos (ou 2 + 1 criança)", price: "R$ 1.875", description: "Piscina individual, varanda e integração com jardins e espelhos d'água.", image: RQ(35), features: ["Piscina individual", "Varanda", "Jardins"] },
        { name: "Bangalô Beira Mar", capacity: "64 m² · até 2 adultos", price: "R$ 2.400", description: "Vista para a praia, piscina privativa, varanda, gazebo e serviço de mordomia.", image: RQ(36), features: ["Vista para a praia", "Piscina privativa", "Gazebo", "Mordomia"] },
        { name: "Bangalô Vista Mar", capacity: "64 m² · até 3 adultos (ou 2 + 1 criança)", price: "R$ 2.062", description: "Vista parcial para o mar, piscina privativa, varanda e gazebo.", image: RQ(34), features: ["Vista parcial para o mar", "Piscina privativa", "Gazebo"] },
        { name: "Bangalô Master", capacity: "130 m² · até 3 adultos (ou 2 + 3 crianças)", price: "R$ 3.900", description: "Duplex, piscina interna com hidromassagem, banheira e chuveiro externo. Apenas duas unidades.", image: RQ(37), features: ["Duplex", "Piscina com hidromassagem", "Banheira", "Apenas 2 unidades"] },
        { name: "Suíte Villa", capacity: "90 m² · até 3 adultos e 2 crianças", price: "R$ 2.700", description: "Piscina particular climatizada, cama super king, banheira de imersão e integração com jardim.", image: RQ(38), features: ["Piscina climatizada", "Cama super king", "Banheira de imersão"] },
        { name: "Apartamento Jardim", capacity: "45 m² · até 2 adultos e 2 crianças", price: "R$ 899", description: "Varanda e vista lateral para os jardins.", image: RQ(31), features: ["Varanda", "Vista para jardins"] },
        { name: "Apartamento Vista Mar", capacity: "55 m² · até 2 adultos e 2 crianças", price: "R$ 1.089", description: "Duas varandas e vista para a paisagem de Muro Alto.", image: RQ(32), features: ["Duas varandas", "Vista para Muro Alto"] },
      ],
    },
    destination: {
      title: "Um cenário naturalmente extraordinário",
      text:
        "A Praia de Muro Alto, em Ipojuca, é conhecida pelas piscinas naturais formadas por arrecifes, pelo mar de águas mornas e calmas e pela orla de coqueiros. Um refúgio tropical a poucos minutos de Porto de Galinhas, no litoral sul de Pernambuco.",
      images: [DESTINO_IMG],
      airportDistance: "A cerca de 1h do Aeroporto do Recife",
      centerDistance: "Pertinho de Porto de Galinhas",
    },
    testimonials: { title: "Experiências que ficam na memória", items: REVIEWS },
    faq: {
      title: "Perguntas frequentes",
      items: [
        { q: "Onde fica o NANNAI Muro Alto?", a: "Na Praia de Muro Alto, em Ipojuca, litoral sul de Pernambuco, próximo a Porto de Galinhas." },
        { q: "Quais são as categorias de acomodação?", a: "Bangalôs (Jardim, Piscina, Beira Mar, Vista Mar e Master), Suíte Villa e Apartamentos (Jardim e Vista Mar)." },
        { q: "Existem bangalôs com piscina privativa?", a: "Sim, diversas categorias de bangalôs contam com piscina privativa. Confirme a configuração da categoria escolhida com o atendimento." },
        { q: "As refeições estão incluídas?", a: "Sim. A hospedagem é em regime de MEIA PENSÃO: café da manhã e jantar estão inclusos na sua reserva." },
        { q: "O NANNAI é all inclusive?", a: "Não. O Nannai funciona em regime de meia pensão (café da manhã e jantar inclusos). O almoço não está incluído na diária." },
        { q: "Como solicito disponibilidade?", a: "Preencha o formulário ou envie sua solicitação pelo WhatsApp. O atendimento verifica a disponibilidade para as suas datas." },
        { q: "A solicitação confirma a reserva?", a: "Não. A solicitação não confirma a reserva: a disponibilidade, o preço e as condições são confirmados pelo atendimento antes da contratação." },
      ],
    },
    finalCta: {
      title: "Seu próximo capítulo começa em Muro Alto.",
      subtitle: "Descubra as condições especiais e permita-se viver uma experiência extraordinária no NANNAI.",
      bg: FINALCTA_IMG,
      ctaLabel: "Quero conhecer as condições",
    },
    videos: HERO_VIDEOS,
    offerBg: OFFER_BG,
  };

  await db.campaign.upsert({
    where: { hotelId_slug: { hotelId: hotel.id, slug: "black-friday" } },
    // seed só CRIA a campanha; conteúdo, contador (endsAt), seções e datas editados no painel PERSISTEM
    // entre deploys (o seed não reescreve mais). Correções pontuais devem usar bloco com flag (Setting).
    update: {},

    create: {
      hotelId: hotel.id,
      name: "Black Friday",
      slug: "black-friday",
      status: "PUBLISHED",
      endsAt: new Date(Date.now() + 10 * 86400_000),
      timezone: "America/Sao_Paulo",
      content,
      formConfig: defaultFormConfig(),
      trackingConfig: defaultTracking(),
      reservationConfig: defaultReservation(), // WhatsApp vazio → usa o do hotel
    },
  });

  // Catálogo NANNAI Muro Alto (8 categorias) — nomes, tamanhos, ocupação e descrições conforme a página
  // oficial (nannai.com.br/hoteis/muro-alto/acomodacoes). Imagens reais do Nannai por categoria (as fotos
  // individuais de cada quarto ficam na galeria JS do letsbook — ajustar no painel por quarto se quiser).
  // PREÇOS SÃO PLACEHOLDER — configurar no painel; não são valores oficiais.
  // IDEMPOTENTE: instala os quartos uma única vez (flag no Setting). Depois disso, as edições feitas no
  // painel (imagens, preços, textos) PERSISTEM entre deploys — o seed não recria mais.
  const roomsFlag = await db.setting.findUnique({ where: { key: "roomsSeededV4" } }).catch(() => null);
  if (!roomsFlag) {
    await db.reservationRequest.updateMany({ where: { hotelId: hotel.id }, data: { roomId: null } });
    await db.room.deleteMany({ where: { hotelId: hotel.id } });
    await db.room.createMany({
      data: [
        { hotelId: hotel.id, name: "Apartamento Jardim", description: "Apartamento aconchegante no bloco de apartamentos do hotel, com varanda ampla e vista lateral para os jardins.", mainImage: RQ(31), beds: "45 m²", maxAdults: 2, maxChildren: 2, priceOriginalCents: 120000, pricePromoCents: 89900, badgeCount: 6, sortOrder: 1, amenities: ["45 m²", "Varanda ampla", "Vista para os jardins"] },
        { hotelId: hotel.id, name: "Apartamento Vista Mar", description: "Apartamento espaçoso com duas varandas, lateral e frontal, para contemplar o mar de Muro Alto.", mainImage: RQ(32), beds: "55 m²", maxAdults: 2, maxChildren: 2, priceOriginalCents: 145000, pricePromoCents: 108900, badgeCount: 5, sortOrder: 2, amenities: ["55 m²", "Duas varandas", "Vista para o mar"] },
        { hotelId: hotel.id, name: "Bangalô Jardim", description: "Bangalô reservado nas áreas mais tranquilas do hotel. Piscina individual privativa, varanda espaçosa e sala de estar com sofá, mesa e cadeiras integrada ao quarto de casal.", mainImage: RQ(33), beds: "64 m²", maxAdults: 3, maxChildren: 1, priceOriginalCents: 230000, pricePromoCents: 172500, badgeCount: 4, sortOrder: 3, amenities: ["64 m²", "Piscina privativa", "Varanda espaçosa", "Sala de estar"] },
        { hotelId: hotel.id, name: "Bangalô Piscina", description: "Bangalô independente entre os jardins e os espelhos d'água ligados à piscina principal do hotel. Varanda ampla e sala de estar integrada ao quarto de casal.", mainImage: RQ(35), beds: "64 m²", maxAdults: 3, maxChildren: 1, priceOriginalCents: 250000, pricePromoCents: 187500, badgeCount: 4, sortOrder: 4, amenities: ["64 m²", "Piscina privativa", "Jardins e espelhos d'água", "Varanda ampla"] },
        { hotelId: hotel.id, name: "Bangalô Vista Mar", description: "Bangalô com vista parcial para o mar. Sala de estar integrada ao quarto de casal e, do lado de fora, gazebo ao lado da piscina privativa. Café da manhã e jantar inclusos (meia pensão).", mainImage: RQ(34), beds: "64 m²", maxAdults: 3, maxChildren: 1, priceOriginalCents: 275000, pricePromoCents: 206200, badgeCount: 3, sortOrder: 5, amenities: ["64 m²", "Vista parcial para o mar", "Piscina privativa", "Gazebo", "Meia pensão"] },
        { hotelId: hotel.id, name: "Bangalô Beira Mar", description: "Bangalô com vista desimpedida para a praia, a poucos passos da areia. Varanda ampla, gazebo e piscina privativa de profundidade variada. Serviço de mordomia. Café da manhã e jantar inclusos (meia pensão).", mainImage: RQ(36), beds: "64 m²", maxAdults: 2, maxChildren: 0, priceOriginalCents: 320000, pricePromoCents: 240000, badgeCount: 3, sortOrder: 6, amenities: ["64 m²", "Vista para a praia", "Piscina privativa", "Gazebo", "Mordomia", "Meia pensão"] },
        { hotelId: hotel.id, name: "Suíte Villa", description: "Casa completa integrada ao jardim, com piscina privativa climatizada. Cama super king, banheira de imersão e acessos independentes. Serviço de mordomia. Café da manhã e jantar inclusos (meia pensão).", mainImage: RQ(38), beds: "90 m²", maxAdults: 3, maxChildren: 2, priceOriginalCents: 360000, pricePromoCents: 270000, badgeCount: 2, sortOrder: 7, amenities: ["90 m²", "Piscina climatizada", "Cama super king", "Banheira de imersão", "Mordomia"] },
        { hotelId: hotel.id, name: "Bangalô Master", description: "Bangalô duplex de frente para o mar. No térreo, sala de estar, suíte com camas de solteiro e piscina interna com hidromassagem; no piso superior, o quarto de casal e banheiro com banheira e chuveiro externos. Serviço de mordomia. Café da manhã e jantar inclusos (meia pensão). Apenas duas unidades.", mainImage: RQ(37), beds: "130 m² · duplex", maxAdults: 3, maxChildren: 3, priceOriginalCents: 520000, pricePromoCents: 390000, badgeCount: 2, sortOrder: 8, amenities: ["130 m² duplex", "Piscina com hidromassagem", "Frente para o mar", "Mordomia", "Apenas 2 unidades"] },
      ],
    });
    await db.setting.upsert({ where: { key: "roomsSeededV4" }, update: {}, create: { key: "roomsSeededV4", value: true } });
    console.log("Quartos instalados (roomsSeededV4).");
  } else {
    console.log("Quartos já instalados — preservando edições do painel.");
  }

  // Correção de regime: o Nannai é MEIA PENSÃO (café da manhã + jantar), NÃO all inclusive
  // (fonte: viagemeturismo.abril, TripAdvisor). Reverte qualquer texto "all inclusive" nos quartos já
  // existentes para meia pensão, SEM tocar em preços/imagens. Roda uma vez (flag nova, corrige a produção).
  const mpFlag = await db.setting.findUnique({ where: { key: "nannaiMeiaPensaoV1" } }).catch(() => null);
  if (!mpFlag) {
    const existingRooms = await db.room.findMany({ where: { hotelId: hotel.id }, select: { id: true, description: true, amenities: true } });
    for (const rm of existingRooms) {
      const desc = (rm.description || "").replace(/\s*(e\s+)?(regime\s+)?all inclusive \(refeições, bebidas e drinks\)\.?/gi, " Café da manhã e jantar inclusos (meia pensão).");
      const prevAmen = (Array.isArray(rm.amenities) ? rm.amenities : []) as string[];
      const amen = prevAmen.map((a) => (/all inclusive/i.test(a) ? "Meia pensão" : a));
      if (desc !== rm.description || amen.join("|") !== prevAmen.join("|")) {
        await db.room.update({ where: { id: rm.id }, data: { description: desc, amenities: amen } });
      }
    }
    await db.setting.upsert({ where: { key: "nannaiMeiaPensaoV1" }, update: {}, create: { key: "nannaiMeiaPensaoV1", value: true } });
    console.log("Regime Nannai corrigido para meia pensão (nannaiMeiaPensaoV1).");
  }

  // Preços reais (uma vez, flag). Âncora: Booking.com NANNAI Muro Alto, 11-18/jan/2027, 2 adultos, meia-pensão:
  // Bangalô Vista Mar US$1.348/noite e Beira Mar US$1.653/noite (câmbio USD→BRL 5,589 em 03/12/2026).
  // Demais categorias reescaladas pela hierarquia do catálogo ancorada no Vista Mar. promo = original × 0,64
  // (campanha a 36%). Atualiza SÓ preços — não toca imagens/descrições. All inclusive tende a ser mais caro.
  const pricesFlag = await db.setting.findUnique({ where: { key: "pricesBookingV1" } }).catch(() => null);
  if (!pricesFlag) {
    const originalReais: Record<string, number> = {
      "Apartamento Jardim": 3290, "Apartamento Vista Mar": 3970, "Bangalô Jardim": 6300, "Bangalô Piscina": 6850,
      "Bangalô Vista Mar": 7535, "Bangalô Beira Mar": 9239, "Suíte Villa": 9860, "Bangalô Master": 14250,
    };
    for (const [nome, reais] of Object.entries(originalReais)) {
      const orig = reais * 100;
      await db.room.updateMany({ where: { hotelId: hotel.id, name: nome }, data: { priceOriginalCents: orig, pricePromoCents: Math.round(orig * 0.64) } });
    }
    await db.setting.upsert({ where: { key: "pricesBookingV1" }, update: {}, create: { key: "pricesBookingV1", value: true } });
    console.log("Preços reais aplicados (pricesBookingV1).");
  }

  // Preços OFICIAIS (letsbook, print do cliente — 29/01 a 05/02/2027, 2 adultos, por noite, all inclusive).
  // Modelo: o valor oficial é o PROMO (o que o cliente paga). O riscado "de" = oficial ÷ 0,54, pra que o selo
  // de 46% (desconto da campanha, configurável no admin) resulte exatamente no oficial. Atualiza só preços.
  // (*) As categorias sem valor no print ficam ESTIMADAS ancoradas nos oficiais — trocar quando o cliente enviar.
  const pricesOffFlag = await db.setting.findUnique({ where: { key: "pricesOfficialV3" } }).catch(() => null);
  if (!pricesOffFlag) {
    const promoReais: Record<string, number> = {
      "Apartamento Jardim": 3642.5, "Apartamento Vista Mar": 4400 /* estimado */, "Bangalô Jardim": 7735.5,
      "Bangalô Piscina": 5245.5, "Bangalô Vista Mar": 6520, "Bangalô Beira Mar": 7175,
      "Suíte Villa": 6411, "Bangalô Master": 11000 /* estimado */,
    };
    for (const [nome, reais] of Object.entries(promoReais)) {
      const promo = Math.round(reais * 100);
      const original = Math.round(promo / 0.54); // 46% off do "de" devolve o oficial
      await db.room.updateMany({ where: { hotelId: hotel.id, name: nome }, data: { priceOriginalCents: original, pricePromoCents: promo } });
    }
    await db.setting.upsert({ where: { key: "pricesOfficialV3" }, update: {}, create: { key: "pricesOfficialV3", value: true } });
    console.log("Preços oficiais aplicados (pricesOfficialV3).");
  }

  // Domínio público padrão (links do cliente, QR, canonical/OG). Só cria se nunca configurado no painel.
  const domRow = await db.setting.findUnique({ where: { key: "publicDomain" } }).catch(() => null);
  if (!domRow) {
    await db.setting.create({ data: { key: "publicDomain", value: "https://www.facasuareserva.online" } });
    console.log("Domínio público padrão definido.");
  }

  // Desconto da campanha → 46% (uma vez, flag). Aplica nas acomodações: promo = original × 0,54.
  const d46 = await db.setting.findUnique({ where: { key: "discount46V1" } }).catch(() => null);
  if (!d46) {
    const camp = await db.campaign.findFirst({ where: { hotelId: hotel.id, slug: "black-friday" }, select: { id: true, reservationConfig: true } });
    if (camp) {
      const rc = normalizeReservation(camp.reservationConfig);
      await db.campaign.update({ where: { id: camp.id }, data: { reservationConfig: { ...rc, discountPercent: 46 } } });
    }
    await db.setting.upsert({ where: { key: "discount46V1" }, update: {}, create: { key: "discount46V1", value: true } });
    console.log("Desconto da campanha ajustado para 46% (discount46V1).");
  }

  // ─────────────────────────────── SERRAMBI RESORT ───────────────────────────────
  // Resort pé na areia em Serrambi/Ipojuca-PE (Porto de Galinhas). Conteúdo e fotos reais do site oficial
  // (serrambiresort.com). PREÇOS SÃO PLACEHOLDER (motor Omnibees) — ajustar no painel. WhatsApp = nº real de
  // reservas do resort; troque no painel se quiser capturar os leads em outro número.
  // Fotos reais do resort (acervo oficial do Booking.com — praia, piscinas, estrutura, acomodações).
  // Fotos reais do site oficial (serrambiresort.com · CDN Wix) em alta resolução (fill 1600px). Sem fauna.
  // Cada seção usa uma imagem distinta; a galeria "Momentos" tem legenda coerente com o que a foto mostra.
  const W = (id: string, ext = "jpg") => `https://static.wixstatic.com/media/e9eb75_${id}~mv2.${ext}/v1/fill/w_1600,h_1067,al_c,q_82/e9eb75_${id}~mv2.${ext}`;
  const SR = {
    logo: "/assets/resorts/serrambi/logo.png", // logo oficial enviado pelo responsável (fundo branco no cabeçalho)
    about: W("f363e666cc1a46d9a3eb7dfe29b6af14"),       // jardins e coqueiral com acesso à praia
    offer: W("6a554129f23e4526be19881cd07918cf"),       // fim de tarde na orla (banner Natal/Ano Novo)
    destination: W("2849ccf550b44af58479405a0451134a"), // piscinas naturais / peixes
    finalcta: W("099d8917d8ca44728bae145e05fd8257"),     // entardecer em família sob os coqueiros
    hero: [
      W("2333b8d94be049d9b8c4da694001a762"), // vista aérea do resort pé na areia
      W("784b064828034dc8bd5c6b72cfb325b5"), // beach club à beira-mar
      W("2569700c69414b03bd5713fe35100ec5"), // piscina de borda infinita
    ],
    gallery: [
      { url: W("2333b8d94be049d9b8c4da694001a762"), caption: "Vista aérea do resort, pé na areia" },
      { url: W("784b064828034dc8bd5c6b72cfb325b5"), caption: "Beach club à beira-mar" },
      { url: W("2569700c69414b03bd5713fe35100ec5"), caption: "Piscina de borda infinita de frente para o mar" },
      { url: W("6a554129f23e4526be19881cd07918cf"), caption: "Fim de tarde na orla do resort" },
      { url: W("2849ccf550b44af58479405a0451134a"), caption: "Piscinas naturais e peixes à beira da praia" },
      { url: W("65aa732cc50d40b285f18718b0d6cbe8"), caption: "Mergulho nos recifes de Serrambi" },
      { url: W("c063be8a41f245c599215d889dc5c96f"), caption: "Diversão em família na piscina" },
      { url: W("b826bc185ff54e3280ef8a9081d83e3b"), caption: "Descanso à sombra dos coqueiros" },
      { url: W("08d763b4ea6044a39c6581c75bc4582d"), caption: "Dias de sol na areia" },
      { url: W("f363e666cc1a46d9a3eb7dfe29b6af14"), caption: "Jardins e coqueiral com acesso à praia" },
    ],
  };
  // Fotos reais de cada acomodação (interiores do site oficial). Main = 1ª; cada quarto tem 3 imagens.
  const RIMG: Record<string, string[]> = {
    "Apartamento Standard Plus": [W("2edb4fda6bc142eca550eb291921798a", "jpeg"), W("17bff9ac48b24dc5a8761e2008f7d12e"), W("750ba8b71bb04d75acc1fae002fd093b", "jpeg")],
    "Apartamento Superior": [W("790be8d0e0e34b1488dc82423eb36652", "jpeg"), W("2edb4fda6bc142eca550eb291921798a", "jpeg"), W("566952ac9eb54d718c990207ab3c59d6")],
    "Apartamento Premium": [W("4a051cd8452e470bb4c39133363faacb"), W("529c2e141f44470fa185df4f0c44695a"), W("750ba8b71bb04d75acc1fae002fd093b", "jpeg")],
    "Suíte Júnior": [W("ccec01165190405a8aadbe42df2243ef"), W("17bff9ac48b24dc5a8761e2008f7d12e"), W("4a051cd8452e470bb4c39133363faacb")],
    "Suíte Luxo com Hidromassagem": [W("53e637bb3f954c359e78eaab7c3c9e12"), W("529c2e141f44470fa185df4f0c44695a"), W("790be8d0e0e34b1488dc82423eb36652", "jpeg")],
    "Suíte Luxo com Piscina na Varanda": [W("529c2e141f44470fa185df4f0c44695a"), W("53e637bb3f954c359e78eaab7c3c9e12"), W("566952ac9eb54d718c990207ab3c59d6")],
    "Villa com Piscina Privativa": [W("566952ac9eb54d718c990207ab3c59d6"), W("c5cdbc051c62413ba0d1b2c1ab52a4ae"), W("53e637bb3f954c359e78eaab7c3c9e12")],
    "Suíte Presidencial": [W("c5cdbc051c62413ba0d1b2c1ab52a4ae"), W("529c2e141f44470fa185df4f0c44695a"), W("53e637bb3f954c359e78eaab7c3c9e12")],
  };
  const SRR = (nome: string) => RIMG[nome]?.[0] ?? W("2333b8d94be049d9b8c4da694001a762");
  const serrambi = await db.hotel.upsert({
    where: { slug: "serrambi-resort" },
    update: {}, // seed só CRIA o hotel; edições no painel PERSISTEM entre deploys
    create: {
      name: "Serrambi Resort",
      slug: "serrambi-resort",
      shortCode: "SERRAMBI",
      description: "Resort pé na areia em Serrambi, Ipojuca — onde todos os apartamentos têm vista para o mar.",
      logoUrl: SR.logo,
      primaryColor: "#0e5fa0", // azul-oceano da marca Serrambi
      secondaryColor: "#f4b400", // dourado da vela do logo
      whatsapp: "5581994211561", // nº real de reservas do Serrambi — troque no painel se quiser outro
      email: null,
      instagram: "https://www.instagram.com/serrambiresort",
      facebook: "https://www.facebook.com/SerrambiResort",
      city: "Praia de Serrambi, SN, Ipojuca — PE 55590-000",
      isActive: true,
    },
  });

  const serrambiContent: CampaignContent = {
    ...defaultContent(),
    theme: { brand: "#0e5fa0", accent: "#f4b400", variant: "coastal" },
    order: ["promo", "hero", "countdown", "about", "benefits", "gallery", "accommodations", "destination", "form", "finalCta", "faq"],
    promo: { text: "🌊 MARÉ DE OFERTAS — condições especiais por tempo limitado. Todos os quartos com vista para o mar.", cta: "Ver ofertas", ctaHref: "#reservar" },
    hero: {
      kicker: "SERRAMBI RESORT · PORTO DE GALINHAS · PERNAMBUCO",
      title: "O paraíso existe, e tem vista para o mar",
      subtitle:
        "Pé na areia em Serrambi, Ipojuca. O único resort onde todos os apartamentos têm vista para o mar — piscinas, gastronomia e o som das ondas do seu quarto, a poucos minutos de Porto de Galinhas.",
      offer: "Maré de Ofertas",
      images: SR.hero,
      bgDesktop: SR.hero[0],
      bgMobile: SR.hero[0],
      overlay: 0.45,
      align: "center",
      height: "full",
      ctaLabel: "Aproveitar a Maré de Ofertas",
    },
    countdown: { endsAt: new Date("2026-12-10T23:59:00-03:00").toISOString(), finishedMessage: "As condições especiais desta campanha foram encerradas." },
    benefits: {
      title: "Tudo pensado para a sua experiência à beira-mar",
      items: [
        { icon: "mar praia", title: "Todos com vista mar" },
        { icon: "piscina estrutura", title: "Piscinas e lazer" },
        { icon: "gastronomia", title: "Gastronomia completa" },
        { icon: "mar praia", title: "Esportes náuticos" },
        { icon: "atendimento", title: "Kids 1 a 14 anos" },
        { icon: "spa bem-estar", title: "Spa e massagem" },
      ],
    },
    about: {
      title: "Um refúgio à beira-mar onde cada amanhecer é um convite ao paraíso.",
      text:
        "No Serrambi Resort, cada detalhe é pensado para proporcionar uma experiência inesquecível. Somos o único resort onde todos os apartamentos oferecem uma deslumbrante vista para o mar. As acomodações variam entre apartamentos, suítes e uma villa com piscina privativa, todas com comodidades modernas para o seu conforto — a poucos minutos de Porto de Galinhas.",
      images: [SR.about],
      highlights: ["Todos os quartos com vista mar", "Piscinas e estrutura de lazer", "Villa com piscina privativa", "Pertinho de Porto de Galinhas"],
    },
    gallery: { title: "Momentos que ficam na memória", autoplay: true, images: SR.gallery },
    accommodations: {
      title: "Escolha o seu refúgio com vista para o mar.",
      items: [
        { name: "Apartamento Standard Plus", capacity: "Frente mar · até 3 adultos + 1 criança", price: "R$ 4.060", description: "Apartamento confortável com vista para o mar, varanda e comodidades modernas.", image: SRR("Apartamento Standard Plus"), features: ["Vista para o mar", "Varanda", "Ar-condicionado"] },
        { name: "Apartamento Superior", capacity: "Frente mar · até 3 adultos + 1 criança", price: "R$ 4.550", description: "Apartamento superior com vista frontal para o mar e ambiente aconchegante.", image: SRR("Apartamento Superior"), features: ["Vista para o mar", "Varanda", "Frigobar"] },
        { name: "Apartamento Premium", capacity: "37 m² · frente mar · 2 adultos + 2 crianças", price: "R$ 5.080", description: "Apartamento premium de 37 m² com vista para o mar, mais espaço e conforto para a família.", image: SRR("Apartamento Premium"), features: ["37 m²", "Vista para o mar", "Varanda"] },
        { name: "Suíte Júnior", capacity: "Frente mar · família de até 5 pessoas", price: "R$ 5.810", description: "Suíte espaçosa com vista para o mar, ideal para a família toda.", image: SRR("Suíte Júnior"), features: ["Vista para o mar", "Espaçosa", "Família"] },
        { name: "Suíte Luxo com Hidromassagem", capacity: "Frente mar · 1 casal (+ opções)", price: "R$ 6.180", description: "Suíte luxo com hidromassagem e vista para o mar — relaxamento à beira-mar.", image: SRR("Suíte Luxo com Hidromassagem"), features: ["Hidromassagem", "Vista para o mar", "Casal"] },
        { name: "Suíte Luxo com Piscina na Varanda", capacity: "Frente mar · 1 casal", price: "R$ 7.290", description: "Suíte luxo com piscina privativa na varanda e vista frontal para o mar.", image: SRR("Suíte Luxo com Piscina na Varanda"), features: ["Piscina na varanda", "Vista para o mar", "Varanda ampla"] },
        { name: "Villa com Piscina Privativa", capacity: "Frente mar · 2 adultos + 2 crianças", price: "R$ 9.110", description: "Villa exclusiva com piscina privativa, de frente para o mar e muita privacidade.", image: SRR("Villa com Piscina Privativa"), features: ["Piscina privativa", "Frente mar", "Privacidade"] },
        { name: "Suíte Presidencial", capacity: "112 m² · frente mar · 2 adultos + 2 crianças", price: "R$ 11.300", description: "A acomodação mais exclusiva: 112 m² de frente para o mar, com o máximo de conforto e sofisticação.", image: SRR("Suíte Presidencial"), features: ["112 m²", "Frente mar", "Exclusiva"] },
      ],
    },
    destination: {
      title: "Serrambi: um dos cenários mais bonitos do litoral de Pernambuco",
      text:
        "A Praia de Serrambi, em Ipojuca, é conhecida pelas águas mornas e calmas, piscinas naturais e pela orla de coqueiros. Um refúgio tranquilo a poucos minutos de Porto de Galinhas, no litoral sul de Pernambuco.\n\nDiversão garantida para toda a família: esportes náuticos no mar cristalino, programação kids de 1 a 14 anos, fitness center, spa com massagem e gastronomia completa.\n\nEndereço: Praia de Serrambi, SN, Ipojuca, PE 55590-000, Brasil.",
      images: [SR.destination],
      airportDistance: "A cerca de 1h do Aeroporto do Recife",
      centerDistance: "Pertinho de Porto de Galinhas",
    },
    faq: {
      title: "Perguntas frequentes",
      items: [
        { q: "Onde fica o Serrambi Resort?", a: "No endereço Praia de Serrambi, SN, Ipojuca, PE 55590-000 — litoral sul de Pernambuco, a poucos minutos de Porto de Galinhas (cerca de 1h do Aeroporto do Recife)." },
        { q: "Todos os quartos têm vista para o mar?", a: "Sim. O Serrambi é o único resort onde todos os apartamentos oferecem vista para o mar." },
        { q: "Quais são as categorias de acomodação?", a: "Apartamentos (Standard Plus, Superior, Premium), Suítes (Júnior, Luxo com Hidromassagem, Luxo com Piscina na Varanda, Presidencial) e Villa com piscina privativa." },
        { q: "O que está incluído na diária?", a: "As inclusões (café da manhã, meia-pensão e pacotes) variam conforme a tarifa contratada. Confirme as condições no atendimento." },
        { q: "Como solicito disponibilidade?", a: "Preencha o formulário ou envie sua solicitação pelo WhatsApp. O atendimento verifica a disponibilidade para as suas datas." },
      ],
    },
    finalCta: {
      title: "Sua viagem dos sonhos começa em Serrambi.",
      subtitle: "Garanta sua data e viva o paraíso pé na areia, com vista para o mar.",
      bg: SR.finalcta,
      ctaLabel: "Quero conhecer as condições",
    },
    videos: [],
    offerBg: SR.offer,
  };

  await db.campaign.upsert({
    where: { hotelId_slug: { hotelId: serrambi.id, slug: "black-friday" } },
    update: {}, // seed só CRIA a campanha; edições no painel (conteúdo, contador, datas) PERSISTEM entre deploys
    create: {
      hotelId: serrambi.id,
      name: "Black Friday",
      slug: "black-friday",
      status: "PUBLISHED",
      endsAt: new Date(Date.now() + 30 * 86400_000),
      timezone: "America/Sao_Paulo",
      content: serrambiContent,
      formConfig: defaultFormConfig(),
      trackingConfig: defaultTracking(),
      // Serrambi: desconto global 0 → usa o promo salvo de cada quarto (valor do Booking); o "de" já vem do banco.
      reservationConfig: { ...defaultReservation(), discountPercent: 0 },
    },
  });

  // Zera o desconto global do Serrambi no que já existe (default do seed era 36%, sobrescrevia o promo). Uma vez.
  const srDisc0 = await db.setting.findUnique({ where: { key: "serrambiDiscount0V1" } }).catch(() => null);
  if (!srDisc0) {
    const c = await db.campaign.findFirst({ where: { hotelId: serrambi.id, slug: "black-friday" }, select: { id: true, reservationConfig: true } });
    if (c) await db.campaign.update({ where: { id: c.id }, data: { reservationConfig: { ...normalizeReservation(c.reservationConfig), discountPercent: 0 } } });
    await db.setting.upsert({ where: { key: "serrambiDiscount0V1" }, update: {}, create: { key: "serrambiDiscount0V1", value: true } });
  }

  // Quartos do Serrambi — instala uma vez (flag). Preços PLACEHOLDER (promo = "por"; original ~30% acima).
  const srRoomsFlag = await db.setting.findUnique({ where: { key: "serrambiRoomsV1" } }).catch(() => null);
  if (!srRoomsFlag) {
    await db.reservationRequest.updateMany({ where: { hotelId: serrambi.id }, data: { roomId: null } });
    await db.room.deleteMany({ where: { hotelId: serrambi.id } });
    const R = (nome: string, promo: number, maxA: number, maxC: number, sort: number, beds: string, desc: string, amen: string[], badge: number | null) => ({
      hotelId: serrambi.id, name: nome, description: desc, mainImage: RIMG[nome][0], images: RIMG[nome], beds, maxAdults: maxA, maxChildren: maxC,
      priceOriginalCents: Math.round((promo / 0.7) * 100), pricePromoCents: promo * 100, badgeCount: badge, sortOrder: sort, amenities: amen,
    });
    await db.room.createMany({
      data: [
        R("Apartamento Standard Plus", 890, 3, 1, 1, "", "Apartamento confortável com vista para o mar, varanda e comodidades modernas.", ["Vista para o mar", "Varanda", "Ar-condicionado", "Frigobar"], 6),
        R("Apartamento Superior", 1090, 3, 1, 2, "", "Apartamento superior com vista frontal para o mar e ambiente aconchegante.", ["Vista para o mar", "Varanda", "Frigobar", "TV"], 5),
        R("Apartamento Premium", 1290, 2, 2, 3, "37 m²", "Apartamento premium de 37 m² com vista para o mar, mais espaço e conforto para a família.", ["37 m²", "Vista para o mar", "Varanda", "Ar-condicionado"], 4),
        R("Suíte Júnior", 1490, 4, 1, 4, "", "Suíte espaçosa com vista para o mar, ideal para a família toda.", ["Vista para o mar", "Espaçosa", "Família", "Frigobar"], 4),
        R("Suíte Luxo com Hidromassagem", 1790, 3, 1, 5, "", "Suíte luxo com hidromassagem e vista para o mar — relaxamento à beira-mar.", ["Hidromassagem", "Vista para o mar", "Varanda"], 3),
        R("Suíte Luxo com Piscina na Varanda", 2090, 2, 0, 6, "", "Suíte luxo com piscina privativa na varanda e vista frontal para o mar.", ["Piscina na varanda", "Vista para o mar", "Varanda ampla"], 3),
        R("Villa com Piscina Privativa", 2690, 2, 2, 7, "Frente mar", "Villa exclusiva com piscina privativa, de frente para o mar e muita privacidade.", ["Piscina privativa", "Frente mar", "Privacidade"], 2),
        R("Suíte Presidencial", 3490, 2, 2, 8, "112 m²", "A acomodação mais exclusiva: 112 m² de frente para o mar, com o máximo de conforto e sofisticação.", ["112 m²", "Frente mar", "Exclusiva"], 2),
      ],
    });
    await db.setting.upsert({ where: { key: "serrambiRoomsV1" }, update: {}, create: { key: "serrambiRoomsV1", value: true } });
    console.log("Serrambi Resort instalado (hotel + campanha + 8 quartos).");
  }

  // Preços do Serrambi a partir do Booking.com (11-18/jan/2027, 2 adultos, meia-pensão, USD→BRL 5,59).
  // Reais: Apartment $727→R$4.060, King Suite $1.040→R$5.810, Suite Hot Tub $1.105→R$6.180, Presidential
  // $2.021→R$11.300; demais categorias escaladas. promo = valor pago; "de" = promo ÷ 0,6 (~40% off). Uma vez (flag).
  const srPricesFlag = await db.setting.findUnique({ where: { key: "serrambiPricesV1" } }).catch(() => null);
  if (!srPricesFlag) {
    const promoReais: Record<string, number> = {
      "Apartamento Standard Plus": 4060, "Apartamento Superior": 4550, "Apartamento Premium": 5080, "Suíte Júnior": 5810,
      "Suíte Luxo com Hidromassagem": 6180, "Suíte Luxo com Piscina na Varanda": 7290, "Villa com Piscina Privativa": 9110, "Suíte Presidencial": 11300,
    };
    for (const [nome, reais] of Object.entries(promoReais)) {
      const promo = reais * 100;
      await db.room.updateMany({ where: { hotelId: serrambi.id, name: nome }, data: { priceOriginalCents: Math.round(promo / 0.6), pricePromoCents: promo } });
    }
    await db.setting.upsert({ where: { key: "serrambiPricesV1" }, update: {}, create: { key: "serrambiPricesV1", value: true } });
    console.log("Preços Serrambi (Booking) aplicados (serrambiPricesV1).");
  }

  // Imagens reais de cada acomodação (fotos de interior do site oficial): atualiza main + galeria (3 por quarto)
  // nos quartos já existentes. Reaplica sempre que a versão muda — basta trocar a chave para forçar atualização.
  const srImgFlag = await db.setting.findUnique({ where: { key: "serrambiRoomImagesV2" } }).catch(() => null);
  if (!srImgFlag) {
    for (const [nome, imgs] of Object.entries(RIMG)) {
      await db.room.updateMany({ where: { hotelId: serrambi.id, name: nome }, data: { mainImage: imgs[0], images: imgs } });
    }
    await db.setting.upsert({ where: { key: "serrambiRoomImagesV2" }, update: {}, create: { key: "serrambiRoomImagesV2", value: true } });
    console.log("Imagens das acomodações Serrambi atualizadas (serrambiRoomImagesV2).");
  }

  // ─────────────────────────────── SAMOA BEACH RESORT ───────────────────────────────
  // Resort pé na praia de Muro Alto / Porto de Galinhas (Ipojuca-PE), do Grupo Ara. Conteúdo, fotos, selos e
  // acomodações reais do site oficial (samoaresort.com.br/samoa-beach). Paleta oficial do site: olive + lima
  // (extraída do CSS). Layout diferenciado via variant "samoa" (logo sem badge, molduras onduladas, selos WTA +
  // Travelers' Choice). PREÇOS SÃO PLACEHOLDER — o site vende por motor de reservas (preço por data), sem valor
  // estático público; ajustar no painel. WhatsApp = nº real de reservas do resort.
  const M = (p: string) => `https://midia.samoaresort.com.br/wp-content/uploads/${p}`; // CDN oficial do Samoa
  const SAM = (f: string) => M(`images/acomodacoes/${f}`); // teaser (hero do card) do home
  const SAD = (f: string) => M(`acomodacoes/${f}`); // galeria de interiores da página de acomodações
  const SA = {
    logo: "/assets/resorts/samoa/logo.png", // logo oficial (negativo/branco) auto-hospedado
    about: M("images/resort/padrao-la-fleur.webp"),
    destination: M("images/experiencias/praia-muro-alto/02.webp"),
    offer: M("images/fotos/beach-coast.webp"),
    finalcta: M("images/experiencias/jantar-gazebo/01.webp"),
    hero: [
      M("images/fotos/muro-alto.webp"),                 // aérea da piscina natural / orla
      M("images/experiencias/parque-aquatico/01.webp"), // parque aquático com vista mar
      M("images/experiencias/praia-muro-alto/01.webp"), // praia de Muro Alto
    ],
    gallery: [
      // Vista aérea / de cima e área de piscinas (fotos reais do site oficial)
      { url: M("images/muro-alto/aereo-01.webp"), caption: "Vista aérea do resort e da área de piscinas em Muro Alto" },
      { url: M("images/muro-alto/aereo-03.webp"), caption: "O resort visto do mar: estrutura, piscinas e praia" },
      { url: M("images/experiencias/parque-aquatico/02.webp"), caption: "Área de piscinas com toboáguas para as crianças" },
      { url: M("images/muro-alto/aereo-02.webp"), caption: "Muro Alto de cima: a piscina natural em frente ao resort" },
      { url: M("images/fotos/muro-alto.webp"), caption: "A maior piscina natural da América Latina, em Muro Alto" },
      { url: M("images/experiencias/parque-aquatico/01.webp"), caption: "Parque aquático com vista para o mar" },
      { url: M("images/experiencias/cafe-frente-mar/01.webp"), caption: "Café da manhã frente mar" },
      { url: M("images/experiencias/caiaque-sup/01.webp"), caption: "Stand up paddle e caiaque na piscina natural" },
      { url: M("images/experiencias/jantar-gazebo/02.webp"), caption: "Jantar romântico no gazebo à beira-mar" },
      { url: M("images/experiencias/spa/01.webp"), caption: "Spa do Charme: rituais de bem-estar" },
      { url: M("images/experiencias/samoa-kids/01.webp"), caption: "Samoa Kids: recreação para toda a família" },
      { url: M("images/resort/puka-puka-bar.webp"), caption: "Puka Puka, o bar da piscina" },
      { url: M("images/experiencias/piquenique/02.webp"), caption: "Piquenique no gramado frente mar" },
      { url: M("images/fotos/beach-snorkel.webp"), caption: "Snorkeling nas águas calmas e protegidas de Muro Alto" },
      // Estrutura e resort por fora (fotos reais do site oficial)
      { url: M("images/fotos/beach-coast.webp"), caption: "Vista aérea da orla e da estrutura do resort em Muro Alto" },
      { url: M("images/experiencias/apartamentos-piscina/01.webp"), caption: "Apartamentos com piscina privativa a poucos passos do mar" },
      { url: M("images/experiencias/parque-aquatico/03.webp"), caption: "Parque aquático completo para toda a família" },
      { url: M("images/resort/tuvalu-salao.webp"), caption: "Restaurante Tuvalu: gastronomia no padrão La Fleur" },
      { url: M("images/resort/manabay-beach-bar.webp"), caption: "ManaBay Beach Bar, pé na areia" },
      { url: M("images/resort/kai-lounge.webp"), caption: "Kai Lounge, ambiente de convivência do resort" },
      { url: M("images/resort/spa-do-charme.webp"), caption: "Spa do Charme: estrutura completa de bem-estar" },
      { url: M("images/experiencias/quadras/01.webp"), caption: "Quadras esportivas e áreas de lazer" },
      { url: M("images/resort/puka-puka-dia.webp"), caption: "Puka Puka: o bar da piscina durante o dia" },
      { url: M("images/experiencias/gazebos/01.webp"), caption: "Gazebos à beira-mar para relaxar" },
      { url: M("images/experiencias/praia-muro-alto/03.webp"), caption: "A piscina natural de Muro Alto em frente ao resort" },
      { url: M("images/resort/quadra-parquinho.webp"), caption: "Quadra e parquinho na estrutura de lazer do resort" },
    ],
  };
  // Fotos reais de cada acomodação (site oficial). Main = teaser; galeria = interiores. 3 imagens por quarto.
  const SIMG: Record<string, string[]> = {
    "Apartamento Superior": [SAM("apt-superior-02.webp"), SAD("superior.webp"), SAD("superior2.webp")],
    "Apartamento Premium": [SAM("apt_premium.webp"), SAD("premium3.webp"), SAD("premium2.webp")],
    "Apartamento Premium Garden": [SAM("PREMIUM-GARDEN.webp"), SAD("premium-garden-2.webp"), SAD("premium-garden-3.webp")],
    "Apto com 2 Quartos Frente Mar": [SAM("APTO_2_QTOS_FRENTE_MAR.webp"), SAD("2q-mar-05.webp"), SAD("vista-1-flat.webp")],
    "Apto com 2 Quartos Piscina Frente Mar": [SAD("2q-piscina-05.webp"), SAD("piscina-flta-terreo-2-e-3-sts.webp"), SAD("02-quartos-2.webp")],
    "Apto com 3 Quartos Frente Mar": [SAD("3q-mar-02.webp"), SAD("03-quartos.webp"), SAD("vista-2-flat.webp")],
    "Apto com 3 Quartos Piscina Frente Mar": [SAM("APTO_3_QTOS_COM_PISCINA.webp"), SAD("3q-piscina-02.webp"), SAD("03-quartos-2.webp")],
    "La Fleur Collection 2 Quartos": [SAM("LA_FLEUR_COLLECTION_2_QTOS.webp"), SAD("lf2-02.webp"), SAD("lf2-03.webp")],
    "La Fleur Collection 3 Quartos": [SAM("LA_FLEUR_COLLECTION_3_QTOS.webp"), SAD("lf3-02.webp"), SAD("lf3-03.webp")],
  };
  const samoa = await db.hotel.upsert({
    where: { slug: "samoabeach-resort" },
    update: {}, // seed só CRIA o hotel; edições no painel (cores, WhatsApp, logo…) PERSISTEM entre deploys
    create: {
      name: "Samoa Beach Resort",
      slug: "samoabeach-resort",
      shortCode: "SAMOA",
      description: "Resort pé na praia de Muro Alto, em Porto de Galinhas — a maior piscina natural da América Latina, no padrão La Fleur.",
      logoUrl: SA.logo,
      primaryColor: "#333d28", // olive da marca Samoa (oliva-900)
      secondaryColor: "#b7d05d", // lima da marca Samoa (lima-400)
      whatsapp: "558125100052", // WhatsApp de reservas do Samoa (81 2510-0052)
      email: "reservas@samoaresort.com.br",
      instagram: "https://instagram.com/samoaresort",
      facebook: null,
      city: "Rua MA 1, Lote 1A, Nossa Senhora do Ó — Ipojuca/PE 55590-000",
      isActive: true,
    },
  });

  const samoaContent: CampaignContent = {
    ...defaultContent(),
    theme: { brand: "#333d28", accent: "#b7d05d", variant: "samoa" },
    order: ["promo", "hero", "benefits", "about", "accommodations", "gallery", "destination", "testimonials", "faq", "form", "finalCta"],
    promo: { text: "✨ OFERTAS EXCLUSIVAS — reserva direta com a melhor condição, 12x sem juros. Crianças até 12 anos grátis.", cta: "Ver acomodações", ctaHref: "#reservar" },
    hero: {
      kicker: "SAMOA BEACH RESORT · MURO ALTO · PORTO DE GALINHAS",
      title: "Sua praia é Muro Alto",
      subtitle:
        "Conforto premium, a maior piscina natural da América Latina e a liberdade para viver Porto de Galinhas do seu jeito. Férias inesquecíveis no padrão La Fleur, pé na areia de Muro Alto.",
      offer: "Ofertas Exclusivas",
      images: SA.hero,
      bgDesktop: SA.hero[0],
      bgMobile: SA.hero[0],
      overlay: 0.4,
      align: "center",
      height: "full",
      ctaLabel: "Ver ofertas e reservar",
    },
    countdown: { endsAt: "", finishedMessage: "As condições especiais desta campanha foram encerradas." },
    benefits: {
      title: "Tudo pensado para as suas férias em família",
      items: [
        { icon: "mar praia", title: "Pé na areia de Muro Alto" },
        { icon: "piscina estrutura lazer", title: "Piscina natural o dia todo" },
        { icon: "gastronomia", title: "Gastronomia Tuvalu & bares" },
        { icon: "resort melhor premiado", title: "Melhor Resort do Brasil" },
        { icon: "sol destino", title: "Sunset Samoa & experiências" },
        { icon: "spa bem-estar", title: "Spa do Charme & bem-estar" },
      ],
    },
    about: {
      title: "Venha viver suas férias no padrão La Fleur",
      text:
        "Com arquitetura inspirada nas ilhas da Polinésia, o Samoa Beach Resort foi desenhado para o conforto absoluto. Um imenso parque aquático com vista para o mar, equipe de recreação dedicada às crianças e gastronomia refinada no Restaurante Tuvalu e nos bares Puka Puka e ManaBay.\n\nSão 9 categorias de acomodação, do Apartamento Superior de 26 m² ao La Fleur Collection de 120 m² — todas para casais e famílias, a poucos passos da maior piscina natural da América Latina.",
      images: [SA.about],
      highlights: ["Maior piscina natural da América Latina", "Parque aquático com vista mar", "Samoa Kids · até 12 anos grátis", "9 categorias de 26 a 120 m²"],
    },
    gallery: { title: "Momentos reais do Samoa", autoplay: true, images: SA.gallery },
    accommodations: {
      title: "Escolha a sua acomodação em Muro Alto",
      items: [],
    },
    destination: {
      title: "Muro Alto: a maior piscina natural da América Latina",
      text:
        "Na Praia de Muro Alto, em Porto de Galinhas (Ipojuca-PE), o arrecife nunca é coberto pela maré alta: a piscina natural está lá o dia inteiro, de águas rasas, mornas e protegidas por recifes — perfeita para toda a família, sem ondas e sem correnteza.\n\nA 5 minutos da Villa de Muro Alto (polo gastronômico), a 15 minutos da vila de Porto de Galinhas e a 50 minutos do Aeroporto do Recife.\n\nEndereço: Rua MA 1, Lote 1A, Nossa Senhora do Ó, Ipojuca, PE 55590-000, Brasil.",
      images: [SA.destination],
      airportDistance: "A 50 min do Aeroporto do Recife",
      centerDistance: "A 15 min de Porto de Galinhas",
    },
    testimonials: {
      title: "Quem viveu, recomenda",
      items: [
        { name: "Ana Carolina M", rating: 5, source: "TripAdvisor", demo: false, text: "Hotel excelente, com boa estrutura para bebês e crianças até 7 anos!" },
        { name: "Giba S · São Paulo, SP", rating: 5, source: "TripAdvisor", demo: false, text: "O melhor lugar onde tive o prazer de comemorar meu aniversário com minha família! Excelente!" },
        { name: "Happiness311994", rating: 5, source: "TripAdvisor", demo: false, text: "Praia top e comida espetacular, especialmente as experiências no restaurante Puka Puka." },
        { name: "Hugo F · Rio de Janeiro, RJ", rating: 5, source: "TripAdvisor", demo: false, text: "Experiência incrível, primeira vez da minha filha na praia." },
        { name: "Clovis Moraes B · Bauru, SP", rating: 5, source: "TripAdvisor", demo: false, text: "Hospedagem que recebe muitas famílias, muitas crianças. Fantástica experiência." },
        { name: "Vanessa x", rating: 5, source: "TripAdvisor", demo: false, text: "Diferenciado, merece 5 estrelas. A comida do restaurante é excelente, com cardápios diferenciados todos os dias." },
      ],
    },
    faq: {
      title: "Perguntas frequentes",
      items: [
        { q: "Onde fica o Samoa Beach Resort?", a: "Na Praia de Muro Alto, em Porto de Galinhas, Ipojuca — litoral sul de Pernambuco. Endereço: Rua MA 1, Lote 1A, Nossa Senhora do Ó, Ipojuca, PE 55590-000. A 50 minutos do Aeroporto do Recife e a 15 minutos da vila de Porto de Galinhas." },
        { q: "Como é o mar em frente ao resort?", a: "Um mar calmo, cristalino e protegido por recifes, a poucos passos do seu quarto. Águas rasas e mornas, sem ondas e sem correnteza dentro do paredão de Muro Alto — a maior piscina natural da América Latina." },
        { q: "Quais tipos de acomodação o resort tem?", a: "São 9 categorias, de 26 m² a 120 m²: Apartamentos Superior, Premium e Premium Garden; Apartamentos de 2 e 3 quartos frente mar ou com piscina privativa; e o La Fleur Collection de 2 e 3 quartos." },
        { q: "O Samoa Beach Resort é all inclusive?", a: "Não. Você escolhe o regime de pensão que combina com o seu estilo — do café da manhã à pensão completa no Restaurante Tuvalu — e não paga por refeição que não vai consumir." },
        { q: "Tem recreação infantil?", a: "Sim. O Samoa Kids tem equipe dedicada e programação diária, com Cineminha Samoa e Copa Baby. Até 2 crianças de 0 a 12 anos ficam grátis quando acompanhadas de 2 adultos pagantes na mesma acomodação." },
        { q: "Como solicito disponibilidade e preço?", a: "Preencha o formulário ou envie sua solicitação pelo WhatsApp. O atendimento verifica a disponibilidade e o valor para as suas datas." },
      ],
    },
    finalCta: {
      title: "Viva o padrão La Fleur em Muro Alto",
      subtitle: "Reserva direta com a melhor condição. Garanta suas datas no Samoa Beach Resort.",
      bg: SA.finalcta,
      ctaLabel: "Quero reservar",
    },
    videos: [],
    offerBg: SA.offer,
  };

  await db.campaign.upsert({
    where: { hotelId_slug: { hotelId: samoa.id, slug: "ofertas-exclusivas" } },
    update: {}, // seed só CRIA a campanha; edições no painel (conteúdo, contador, datas) PERSISTEM entre deploys
    create: {
      hotelId: samoa.id,
      name: "Ofertas Exclusivas",
      slug: "ofertas-exclusivas",
      status: "PUBLISHED",
      endsAt: new Date(Date.now() + 60 * 86400_000),
      timezone: "America/Sao_Paulo",
      content: samoaContent,
      formConfig: defaultFormConfig(),
      trackingConfig: defaultTracking(),
      // Samoa: sem desconto global — usa o preço salvo em cada quarto. Pensão completa = +R$360/noite (opção na reserva).
      reservationConfig: { ...defaultReservation(), discountPercent: 0, pensaoCompletaDeltaCents: 36000 },
    },
  });

  // Atualiza a galeria "Momentos" do Samoa (mais fotos de estrutura/fachada) na campanha existente. Uma vez (flag).
  const samoaGalleryFlag = await db.setting.findUnique({ where: { key: "samoaGalleryV3" } }).catch(() => null);
  if (!samoaGalleryFlag) {
    const camp = await db.campaign.findFirst({ where: { hotelId: samoa.id, slug: "ofertas-exclusivas" }, select: { id: true, content: true } });
    if (camp) {
      const c = (camp.content ?? {}) as Record<string, unknown>;
      c.gallery = { ...(c.gallery as object ?? {}), images: SA.gallery };
      await db.campaign.update({ where: { id: camp.id }, data: { content: c as object } });
    }
    await db.setting.upsert({ where: { key: "samoaGalleryV3" }, update: {}, create: { key: "samoaGalleryV3", value: true } });
    console.log("Galeria Momentos do Samoa atualizada (samoaGalleryV3).");
  }

  // Ativa a opção de pensão completa (+R$360/noite) na campanha Samoa existente. Uma vez (flag).
  const samoaPensaoFlag = await db.setting.findUnique({ where: { key: "samoaPensaoCompletaV1" } }).catch(() => null);
  if (!samoaPensaoFlag) {
    const camp = await db.campaign.findFirst({ where: { hotelId: samoa.id, slug: "ofertas-exclusivas" }, select: { id: true, reservationConfig: true } });
    if (camp) await db.campaign.update({ where: { id: camp.id }, data: { reservationConfig: { ...normalizeReservation(camp.reservationConfig), pensaoCompletaDeltaCents: 36000 } } });
    await db.setting.upsert({ where: { key: "samoaPensaoCompletaV1" }, update: {}, create: { key: "samoaPensaoCompletaV1", value: true } });
    console.log("Opção de pensão completa ativada no Samoa (samoaPensaoCompletaV1).");
  }

  // Quartos do Samoa — instala uma vez (flag). PREÇOS PLACEHOLDER (promo = "por"; sem "de" falso). Ajustar no painel.
  const samoaRoomsFlag = await db.setting.findUnique({ where: { key: "samoaRoomsV1" } }).catch(() => null);
  if (!samoaRoomsFlag) {
    await db.reservationRequest.updateMany({ where: { hotelId: samoa.id }, data: { roomId: null } });
    await db.room.deleteMany({ where: { hotelId: samoa.id } });
    // promo = diária placeholder (R$); original = promo (sem desconto fabricado). area = rótulo curto exibido no card.
    // de = tarifa REAL "a partir de" do motor oficial Omnibees (café da manhã, 2 adultos, 14/04/2027); por = de −35%.
    // La Fleur 2/3 não entram no Omnibees (reserva via lafleurcollection.com.br) — valores posicionados acima do 3Q Piscina.
    const SR2 = (nome: string, de: number, area: string, maxA: number, maxC: number, sort: number, desc: string, amen: string[], badge: number | null) => ({
      hotelId: samoa.id, name: nome, description: desc, mainImage: SIMG[nome][0], images: SIMG[nome], beds: area, maxAdults: maxA, maxChildren: maxC,
      priceOriginalCents: de * 100, pricePromoCents: Math.round(de * 0.65) * 100, badgeCount: badge, sortOrder: sort, amenities: amen,
    });
    await db.room.createMany({
      data: [
        SR2("Apartamento Superior", 1329, "26 m²", 2, 2, 1, "Apartamento com vista para o coqueiral e lateral do mar, para casais e famílias.", ["Vista coqueiral e lateral mar", "Varanda", "Ar-condicionado", "Frigobar"], 5),
        SR2("Apartamento Premium", 1462, "28 m²", 2, 2, 2, "Apartamento com vista para a piscina e lateral do mar, para casais e famílias.", ["Vista piscina e lateral mar", "Varanda", "Ar-condicionado", "Frigobar"], 5),
        SR2("Apartamento Premium Garden", 1608, "31 m²", 2, 2, 3, "Apartamento com vista para o jardim e varanda garden, para casais e famílias.", ["Vista jardim", "Varanda garden", "Ar-condicionado", "Frigobar"], 4),
        SR2("Apto com 2 Quartos Frente Mar", 2100, "70 m²", 4, 1, 4, "Dois quartos frente mar, com sala, cozinha montada e varanda.", ["Vista mar", "2 quartos", "Cozinha montada", "Varanda"], 4),
        SR2("Apto com 2 Quartos Piscina Frente Mar", 2286, "70 m²", 4, 1, 5, "Dois quartos frente mar no térreo, com piscina e varanda.", ["Vista mar", "Piscina", "2 quartos", "Varanda"], 3),
        SR2("Apto com 3 Quartos Frente Mar", 2525, "100 m²", 5, 2, 6, "Três quartos frente mar, com sala, cozinha montada e varanda panorâmica.", ["Vista mar panorâmica", "3 quartos", "Cozinha montada", "Varanda"], 3),
        SR2("Apto com 3 Quartos Piscina Frente Mar", 2831, "100 m²", 5, 2, 7, "Três quartos frente mar com piscina privativa e varanda.", ["Vista mar", "Piscina privativa", "3 quartos", "Varanda"], 2),
        SR2("La Fleur Collection 2 Quartos", 2990, "73 m²", 4, 2, 8, "Luxo exclusivo da La Fleur Collection, com churrasqueira e área gourmet privativa.", ["Vista piscina", "Área gourmet", "Churrasqueira", "Padrão La Fleur"], 2),
        SR2("La Fleur Collection 3 Quartos", 4290, "120 m²", 6, 2, 9, "O máximo em exclusividade: frente mar, 3 banheiros e piscina privativa.", ["Frente mar", "Piscina privativa", "3 banheiros", "Padrão La Fleur"], 2),
      ],
    });
    await db.setting.upsert({ where: { key: "samoaRoomsV1" }, update: {}, create: { key: "samoaRoomsV1", value: true } });
    console.log("Samoa Beach Resort instalado (hotel + campanha + 9 acomodações).");
  }

  // Imagens reais de cada acomodação do Samoa: atualiza main + galeria (3 por quarto). Reaplica ao trocar a chave.
  const samoaImgFlag = await db.setting.findUnique({ where: { key: "samoaRoomImagesV1" } }).catch(() => null);
  if (!samoaImgFlag) {
    for (const [nome, imgs] of Object.entries(SIMG)) {
      await db.room.updateMany({ where: { hotelId: samoa.id, name: nome }, data: { mainImage: imgs[0], images: imgs } });
    }
    await db.setting.upsert({ where: { key: "samoaRoomImagesV1" }, update: {}, create: { key: "samoaRoomImagesV1", value: true } });
    console.log("Imagens das acomodações Samoa atualizadas (samoaRoomImagesV1).");
  }

  // Preços reais do Samoa (motor oficial Omnibees, café da manhã, 2 adultos, 14/04/2027) com 35% off → por = de×0,65.
  // Atualiza os quartos já existentes. Reaplica ao trocar a chave. La Fleur = estimativa (não está no Omnibees).
  const samoaPricesFlag = await db.setting.findUnique({ where: { key: "samoaPricesV2" } }).catch(() => null);
  if (!samoaPricesFlag) {
    const deReais: Record<string, number> = {
      "Apartamento Superior": 1329, "Apartamento Premium": 1462, "Apartamento Premium Garden": 1608,
      "Apto com 2 Quartos Frente Mar": 2100, "Apto com 2 Quartos Piscina Frente Mar": 2286,
      "Apto com 3 Quartos Frente Mar": 2525, "Apto com 3 Quartos Piscina Frente Mar": 2831,
      "La Fleur Collection 2 Quartos": 2990, "La Fleur Collection 3 Quartos": 4290,
    };
    for (const [nome, de] of Object.entries(deReais)) {
      await db.room.updateMany({ where: { hotelId: samoa.id, name: nome }, data: { priceOriginalCents: de * 100, pricePromoCents: Math.round(de * 0.65) * 100 } });
    }
    await db.setting.upsert({ where: { key: "samoaPricesV2" }, update: {}, create: { key: "samoaPricesV2", value: true } });
    console.log("Preços reais Samoa (Omnibees −35%) aplicados (samoaPricesV2).");
  }

  // La Fleur: tarifa real "a partir de" do motor oficial (lafleur.stays.net, 2 quartos/3 quartos La Fleur Polinésia,
  // 14–17/dez/2026) vira o preço promocional; o "de" riscado é +35% sobre ela.
  const samoaLaFleurFlag = await db.setting.findUnique({ where: { key: "samoaPricesLaFleurV1" } }).catch(() => null);
  if (!samoaLaFleurFlag) {
    const lf: Record<string, number> = { "La Fleur Collection 2 Quartos": 865, "La Fleur Collection 3 Quartos": 868 };
    for (const [nome, promo] of Object.entries(lf)) {
      await db.room.updateMany({ where: { hotelId: samoa.id, name: nome }, data: { pricePromoCents: promo * 100, priceOriginalCents: Math.round(promo * 1.35) * 100 } });
    }
    await db.setting.upsert({ where: { key: "samoaPricesLaFleurV1" }, update: {}, create: { key: "samoaPricesLaFleurV1", value: true } });
    console.log("Preços reais La Fleur (promo real, de +35%) aplicados (samoaPricesLaFleurV1).");
  }

  // Tarifas reais do motor oficial (Omnibees, 2 adultos, dez/2026–fev/2027) com MEIA PENSÃO como base ("de"); por = de −35%.
  // Pensão completa custa +R$358 a R$410/noite (mostrado na descrição/amenidade). Nunca uma categoria melhor fica mais barata que a inferior.
  const samoaBoardFlag = await db.setting.findUnique({ where: { key: "samoaPricesV4" } }).catch(() => null);
  if (!samoaBoardFlag) {
    const deMeia: Record<string, number> = {
      "Apartamento Superior": 2966.77, "Apartamento Premium": 3324.77, "Apartamento Premium Garden": 3682.77,
      "Apto com 2 Quartos Frente Mar": 3852.28, "Apto com 2 Quartos Piscina Frente Mar": 4210.28,
      "Apto com 3 Quartos Frente Mar": 4430.28, "Apto com 3 Quartos Piscina Frente Mar": 4788.28,
      "La Fleur Collection 2 Quartos": 6274.85, "La Fleur Collection 3 Quartos": 6852.85,
    };
    const pensaoNota = " Diária com meia pensão (café da manhã + jantar). Pensão completa (com almoço) por cerca de + R$ 358 a R$ 410/noite.";
    for (const [nome, de] of Object.entries(deMeia)) {
      const room = await db.room.findFirst({ where: { hotelId: samoa.id, name: nome } });
      if (!room) continue;
      const orig = Math.round(de * 100);
      const amen = Array.isArray(room.amenities) ? (room.amenities as string[]) : [];
      const amenities = amen.includes("Meia pensão inclusa") ? amen : ["Meia pensão inclusa", ...amen];
      const description = (room.description || "").includes("meia pensão") ? room.description : (room.description || "") + pensaoNota;
      await db.room.update({ where: { id: room.id }, data: { priceOriginalCents: orig, pricePromoCents: Math.round(orig * 0.65), amenities, description } });
    }
    await db.setting.upsert({ where: { key: "samoaPricesV4" }, update: {}, create: { key: "samoaPricesV4", value: true } });
    console.log("Preços reais Samoa (meia pensão −35% + info pensão completa) aplicados (samoaPricesV4).");
  }

  // ─────────────────────────── GRAND OCA MARAGOGI ───────────────────────────
  // Resort ALL INCLUSIVE pé na praia de Ponta de Mangue, Maragogi/AL (Grupo Oca Hotels). Conteúdo, categorias,
  // ocupação, m² e PREÇOS REAIS do site oficial + motor Omnibees (ocahotels.com / book.omnibees.com, q=2619).
  // FOTOS OFICIAIS do próprio resort (CDN neobookings da Oca Hotels) — não de terceiros. Logo oficial do resort.
  // Layout PRÓPRIO: variant "oca" (hero editorial alinhado à esquerda + hexágonos dourados), paleta oficial do logo
  // (grafite + dourado). WhatsApp/telefone/e-mail REAIS do resort (editáveis no painel). "Até 2 crianças grátis" em destaque.
  const GOI = (slug: string) => `https://images.neobookings.com/cms/ocahotels.com/section/photo-gallery-of-grand-oca-maragogi-beach-leisure-resort/pics/photo-gallery-of-grand-oca-maragogi-beach-leisure-resort-${slug}.jpeg`;
  const GO = {
    hero: [GOI("kzl1m7vl3x"), GOI("6nl8qj1lxp"), GOI("6ze3o27exp")], // aérea do resort · praia de Ponta de Mangue · piscinão
    about: "/assets/resorts/grand-oca/resort-familia.png",      // colagem do resort com a família (seção "O resort")
    destination: "/assets/resorts/grand-oca/destino-casal.png", // colagem casal na praia + resort (seção "O destino")
    offer: GOI("61eny2qwk3"),                 // piscinas ao fim de tarde (banner da oferta)
    finalcta: GOI("m1lk1m7erz"),              // deck/piscina com vista mar
    gallery: [
      { url: GOI("kzl1m7vl3x"), caption: "Vista aérea do Grand Oca, pé na praia de Ponta de Mangue" },
      { url: GOI("6ze3o27exp"), caption: "Piscinas e parque aquático do resort" },
      { url: GOI("g4lrngpe98"), caption: "Parque aquático com tobogã para a criançada" },
      { url: GOI("5glqg68e0q"), caption: "Gastronomia all inclusive nos restaurantes" },
      { url: GOI("6nl8qj1lxp"), caption: "A praia de Ponta de Mangue, a melhor de Maragogi" },
      { url: GOI("61eny2qwk3"), caption: "Fim de tarde nas piscinas" },
      { url: GOI("r0lgd94l4m"), caption: "Spa pé na areia" },
      { url: GOI("03ly928eqv"), caption: "Recreação e diversão para toda a família" },
    ],
  };
  // Fotos reais do resort por acomodação (acervo oficial — quartos/varandas/estrutura; ajustar foto específica no painel).
  const GRIMG: Record<string, string> = {
    "Apartamento Standard": GOI("38lxd60wg7"),       // quarto (interior)
    "Bangalô vista Jardim": GOI("60e9ooken9"),       // vista jardim/coqueiral
    "Bangalô vista Piscina": GOI("6ze3o05exp"),      // vista piscina
    "Bangalô Triplo": GOI("61eny6qwk3"),             // bloco de bangalôs/jardim
    "Suíte": GOI("voe7kdrl5r"),                      // varanda/lounge da suíte
    "Deluxe com 2 Camas Grandes": GOI("r0lgdr1l4m"), // varanda com rede
    "Duplo Deluxe com Sofá-cama": GOI("zme4d37egp"), // estar/lounge
    "Standard Comunicante": GOI("r2e52rveq8"),       // bloco de apartamentos (Corais)
    "Suite Deluxe": GOI("dmeo5pow94"),               // deck premium frente mar
  };
  const grandoca = await db.hotel.upsert({
    where: { slug: "resort-grand-oca-maragogi" },
    update: {}, // seed só CRIA o hotel; edições no painel (cores, WhatsApp, logo…) PERSISTEM entre deploys
    create: {
      name: "Grand Oca Maragogi",
      slug: "resort-grand-oca-maragogi",
      shortCode: "GRANDOCA",
      description: "Resort all inclusive pé na praia de Ponta de Mangue, em Maragogi (AL) — o Caribe brasileiro.",
      logoUrl: "/assets/resorts/grand-oca/logo-grand-oca.png", // logo oficial do resort (PNG enviado)
      primaryColor: "#3d4247", // grafite do logo (GRAND OCA)
      secondaryColor: "#f2c06a", // dourado do logo (MARAGOGI)
      whatsapp: "558221268224", // WhatsApp real de reservas do Grand Oca — troque no painel se quiser outro
      email: "reservas.maragogi@grandoca.com",
      instagram: "https://www.instagram.com/grandocamaragogiresort",
      facebook: "https://www.facebook.com/grandocamaragogi",
      city: "Rod. AL-101 Norte, s/n — Ponta de Mangue, Maragogi/AL",
      isActive: true,
    },
  });

  const grandocaContent: CampaignContent = {
    ...defaultContent(),
    theme: { brand: "#3d4247", accent: "#f2c06a", variant: "oca" },
    allInclusive: true,
    // Ordem própria (benefícios logo após o hero, sem contagem regressiva, sem depoimentos — não inventamos reviews).
    order: ["promo", "hero", "benefits", "about", "gallery", "accommodations", "destination", "finalCta", "faq", "form"],
    promo: { text: "🌴 ALL INCLUSIVE EM MARAGOGI — tudo incluso e até 2 crianças de até 12 anos GRÁTIS. Oferta por tempo limitado.", cta: "Ver acomodações", ctaHref: "#reservar" },
    hero: {
      kicker: "GRAND OCA MARAGOGI · PONTA DE MANGUE · ALAGOAS",
      title: "All inclusive no Caribe brasileiro",
      subtitle:
        "Pé na praia de Ponta de Mangue, a melhor de Maragogi. Tudo incluso — refeições, bebidas, 7 piscinas, parque aquático e recreação — e até 2 crianças de até 12 anos ficam de graça. Suas férias dos sonhos, sem se preocupar com nada.",
      offer: "All Inclusive · 45% OFF",
      images: GO.hero,
      bgDesktop: GO.hero[0],
      bgMobile: GO.hero[0],
      overlay: 0.45,
      align: "center",
      height: "full",
      ctaLabel: "Ver ofertas e reservar",
    },
    countdown: { endsAt: "", finishedMessage: "As condições especiais desta campanha foram encerradas." },
    benefits: {
      title: "Tudo incluso para as suas férias em Maragogi",
      items: [
        { icon: "all inclusive gastronomia", title: "All inclusive completo" },
        { icon: "mar praia", title: "Pé na praia de Ponta de Mangue" },
        { icon: "piscina estrutura lazer", title: "7 piscinas + parque aquático" },
        { icon: "criança família grátis", title: "Até 2 crianças grátis (até 12 anos)" },
        { icon: "gastronomia bar", title: "Restaurantes e 4 bares" },
        { icon: "spa bem-estar", title: "Spa pé na areia" },
      ],
    },
    about: {
      title: "Um paraíso all inclusive à beira-mar",
      text:
        "Direto na praia de Ponta de Mangue, o Grand Oca Maragogi foi feito para você relaxar sem pensar em nada: no regime all inclusive, refeições, bebidas e drinks estão inclusos, com restaurantes e 4 bares — incluindo bar na piscina e na praia.\n\nSão 7 piscinas ao ar livre, parque aquático com tobogã, recreação para todas as idades e as famosas piscinas naturais de Maragogi a poucos metros. Avaliação 8,5 \"Excelente\" com mais de 17 mil avaliações.",
      images: [GO.about],
      highlights: ["All inclusive: refeições e bebidas inclusas", "Pé na praia de Ponta de Mangue", "Até 2 crianças de até 12 anos grátis", "7 piscinas e parque aquático"],
    },
    gallery: { title: "Momentos no Grand Oca Maragogi", autoplay: true, images: GO.gallery },
    accommodations: { title: "Escolha a sua acomodação all inclusive", items: [] },
    destination: {
      title: "Maragogi: o Caribe brasileiro, em Ponta de Mangue",
      text:
        "A praia de Ponta de Mangue, em Maragogi (litoral norte de Alagoas), é conhecida pelas águas mornas, cristalinas e calmas e pelas piscinas naturais formadas pelos arrecifes (galés), a poucos metros da areia.\n\nUm destino tranquilo e paradisíaco entre Recife e Maceió, perfeito para casais e famílias.\n\nEndereço: Rod. AL-101 Norte, s/n, Ponta de Mangue, Maragogi — Alagoas.",
      images: [GO.destination],
      airportDistance: "A cerca de 2h do Aeroporto de Recife e de Maceió",
      centerDistance: "Pé na praia de Ponta de Mangue",
    },
    faq: {
      title: "Perguntas frequentes",
      items: [
        { q: "Onde fica o Grand Oca Maragogi?", a: "Na Rodovia AL-101 Norte, s/n, Ponta de Mangue, Maragogi — litoral norte de Alagoas, pé na praia. Fica a cerca de 2 horas tanto do Aeroporto de Recife quanto do de Maceió." },
        { q: "O resort é all inclusive?", a: "Sim. No regime all inclusive estão inclusos café da manhã, almoço, jantar, lanches, bebidas e drinks nos restaurantes e bares do resort. Confirme as inclusões da sua tarifa no atendimento." },
        { q: "Crianças pagam?", a: "Até 2 crianças de até 12 anos ficam de graça quando acompanhadas de 2 adultos pagantes na mesma acomodação. É um dos principais benefícios do Grand Oca Maragogi." },
        { q: "Quais são as categorias de acomodação?", a: "Apartamento Standard, Bangalôs (vista Jardim, vista Piscina e Triplo), Suíte, Deluxe com 2 camas grandes, Duplo Deluxe com sofá-cama, Standard Comunicante e a Suite Deluxe (72 m², a maior do resort) — de casais a famílias de até 6 pessoas." },
        { q: "O que tem de lazer no resort?", a: "7 piscinas ao ar livre, parque aquático com tobogã, recreação para todas as idades, esportes, spa pé na areia e acesso às piscinas naturais de Maragogi a poucos metros." },
        { q: "Como solicito disponibilidade e preço?", a: "Preencha o formulário ou envie sua solicitação pelo WhatsApp. O atendimento verifica a disponibilidade e o valor para as suas datas." },
      ],
    },
    finalCta: {
      title: "Viva Maragogi no all inclusive do Grand Oca",
      subtitle: "Tudo incluso, pé na praia e até 2 crianças grátis. Garanta suas datas com a melhor condição.",
      bg: GO.finalcta,
      ctaLabel: "Quero reservar",
    },
    videos: [],
    offerBg: GO.offer,
  };

  await db.campaign.upsert({
    where: { hotelId_slug: { hotelId: grandoca.id, slug: "all-inclusive" } },
    update: {}, // seed só CRIA a campanha; edições no painel (conteúdo, contador, datas) PERSISTEM entre deploys
    create: {
      hotelId: grandoca.id,
      name: "All Inclusive",
      slug: "all-inclusive",
      status: "PUBLISHED",
      endsAt: new Date(Date.now() + 60 * 86400_000),
      timezone: "America/Sao_Paulo",
      content: grandocaContent,
      formConfig: defaultFormConfig(),
      trackingConfig: defaultTracking(),
      // Desconto global 45% → promo = "de" × 0,55 (selo 45% OFF). All inclusive: sem opção de pensão.
      reservationConfig: { ...defaultReservation(), discountPercent: 45, pensaoCompletaDeltaCents: 0 },
    },
  });

  // Quartos do Grand Oca (9 categorias reais do site oficial) — instala/recria sob flag. Os "de" (priceOriginalCents)
  // são as diárias REAIS all inclusive (2 adultos) do motor oficial Omnibees (book.omnibees.com, q=2619, abr/2027,
  // total de 3 noites ÷ 3); ocupação e m² conforme o motor. A campanha aplica 45% off (promo = "de" × 0,55).
  // V2: recria com fotos oficiais do resort e preços reais (substitui a 1ª versão).
  const goRoomsFlag = await db.setting.findUnique({ where: { key: "grandOcaRoomsV2" } }).catch(() => null);
  if (!goRoomsFlag) {
    await db.reservationRequest.updateMany({ where: { hotelId: grandoca.id }, data: { roomId: null } });
    await db.room.deleteMany({ where: { hotelId: grandoca.id } });
    // de = diária all inclusive real (R$/noite); promo = de × 0,55 (coerência no banco — a campanha recalcula 45% off na exibição).
    const G = (nome: string, de: number, beds: string, maxA: number, maxC: number, sort: number, desc: string, amen: string[], badge: number | null) => ({
      hotelId: grandoca.id, name: nome, description: desc, mainImage: GRIMG[nome], images: [GRIMG[nome]], beds, maxAdults: maxA, maxChildren: maxC,
      priceOriginalCents: de * 100, pricePromoCents: Math.round(de * 0.55) * 100, badgeCount: badge, sortOrder: sort, amenities: amen,
    });
    await db.room.createMany({
      data: [
        G("Apartamento Standard", 2281, "22 m²", 3, 1, 1, "Apartamento de 22 m² em extensa área de jardins, com grandes janelas e varanda, cama de casal e solteiro (ou 3 solteiros), ar-condicionado split, TV 32\", frigobar e banheiro com chuveiro. Diária all inclusive.", ["All inclusive", "22 m²", "Varanda", "Ar-condicionado split"], 5),
        G("Bangalô vista Jardim", 2509, "22 m² · bangalô", 2, 0, 2, "Bangalô de 22 m² ao lado das piscinas, com vista para o jardim, cama de casal ou duas de solteiro, ar-condicionado split, TV LED 32\" e frigobar. Diária all inclusive.", ["All inclusive", "22 m²", "Vista jardim", "Bangalô"], 5),
        G("Bangalô vista Piscina", 2737, "22 m² · bangalô", 2, 0, 3, "Bangalô de 22 m² ao lado das piscinas, com vista para as piscinas, cama de casal ou duas de solteiro, ar-condicionado split, TV LED 32\" e frigobar. Diária all inclusive.", ["All inclusive", "22 m²", "Vista piscina", "Bangalô"], 4),
        G("Bangalô Triplo", 2965, "28 m² · bangalô", 3, 0, 4, "Bangalô de 28 m² próximo às piscinas principais, com cama de casal (ou duas de solteiro) mais uma cama extra, ar-condicionado split, TV LCD 32\" e frigobar. Diária all inclusive.", ["All inclusive", "28 m²", "Até 3 pessoas", "Bangalô"], 4),
        G("Suíte", 2965, "44 m² · King", 2, 0, 5, "Suíte de 44 m² no andar superior, com vista para a piscina e parcial para a praia, cama King Size, Smart TV 50\", frigobar premium e amplo banheiro em mármore com amenities exclusivos. Diária all inclusive.", ["All inclusive", "44 m²", "Cama King", "Smart TV 50\""], 3),
        G("Deluxe com 2 Camas Grandes", 3079, "50 m² · área Água", 4, 0, 6, "Acomodação de 50 m² na nova área Água, ampla e iluminada para até 4 pessoas, com 2 camas extragrandes, Smart TV e varanda com vista para a piscina. Diária all inclusive.", ["All inclusive", "50 m²", "Até 4 pessoas", "Varanda vista piscina"], 3),
        G("Duplo Deluxe com Sofá-cama", 3193, "50 m² · área Água", 4, 1, 7, "Apartamento de 50 m² na área Água para até 5 pessoas (4 adultos + 1 criança), com duas camas de casal e sofá-cama, Smart TV e varanda com vista para a piscina. Diária all inclusive.", ["All inclusive", "50 m²", "Até 5 pessoas", "Varanda vista piscina"], 3),
        G("Suite Deluxe", 3421, "72 m² · área Água", 4, 2, 8, "A maior acomodação do resort: 72 m² para até 6 pessoas (4 adultos + 2 crianças), com 2 camas extragrandes, sala de estar com sofá-cama, cafeteira Nespresso, Smart TV e varanda com vista para a área Água. Diária all inclusive.", ["All inclusive", "72 m²", "Até 6 pessoas", "Nespresso", "A maior do resort"], 2),
        G("Standard Comunicante", 4106, "44 m² · 2 quartos", 4, 2, 9, "Dois apartamentos comunicantes (44 m²) rodeados de jardins, com 2 varandas e 2 banheiros, cama de casal mais três de solteiro — para até 6 pessoas, ideal para famílias grandes. Diária all inclusive.", ["All inclusive", "44 m²", "2 quartos comunicantes", "Até 6 pessoas"], 2),
      ],
    });
    await db.setting.upsert({ where: { key: "grandOcaRoomsV2" }, update: {}, create: { key: "grandOcaRoomsV2", value: true } });
    console.log("Grand Oca Maragogi instalado/atualizado (hotel + campanha all-inclusive + 9 acomodações, preços reais).");
  }

  // ───────────────────────────── Maragogi Brisa Exclusive Resort ─────────────────────────────
  // Layout NOVO "brisa" (hero em dock de vidro + benefícios em círculos; paleta petróleo/amarelo do logo).
  // Imagens REAIS do site oficial (CDN Duda irp.cdn-website.com) e fotos de quarto do motor oficial
  // Omnibees (c=1377, q=14919). Regime REAL: MEIA PENSÃO (buffet café+jantar). Preços "de" = diárias reais
  // do Omnibees; a campanha aplica 45% off. Depoimentos reais do TripAdvisor (4,8/5, +3 mil avaliações).
  const BR = (f: string) => `https://irp.cdn-website.com/b86d4f78/dms3rep/multi/opt/${f}`;
  const GB = {
    hero: ["/assets/resorts/brisa/hero-resort-praia.jpg", BR("Brisa-Maragogi-Agosto-2024-KAIO-FRAGOSO-86-1920w.png"), BR("Brisa-Maragogi-Agosto-2024-KAIO-FRAGOSO-2-9fac2ce5-1920w.jpg")], // resort+praia · piscina+coqueiros · aérea piscinas
    about: "/assets/resorts/brisa/resort-piscina.jpg", // resort + piscina/parque aquático (seção "O resort")
    destination: "/assets/resorts/brisa/destino-antunes.jpg", // aérea da praia turquesa de Antunes (seção "O destino")
    offer: BR("BRISAS_00184-305f378b-1920w.jpg"), // fachada/deck ao entardecer (banda "Natal & Ano Novo")
    finalcta: BR("Brisa-Maragogi-Abril-2024-KAIO-FRAGOSO-31-1920w.jpg"), // rede/deck com coqueiros
    gallery: [
      { url: BR("Brisa-Maragogi-Agosto-2024-KAIO-FRAGOSO-2-9fac2ce5-1920w.jpg"), caption: "Vista aérea das piscinas e do parque aquático" },
      { url: BR("Brisa-Maragogi-Agosto-2024-KAIO-FRAGOSO-86-1920w.png"), caption: "Piscinas pé na areia rodeadas de coqueiros" },
      { url: BR("IMG_8967-1920w.jpg"), caption: "Parque aquático com toboáguas para a criançada" },
      { url: BR("Brisa-Maragogi-Abril-2024-KAIO-FRAGOSO-81-1954bc59-1920w.jpg"), caption: "Jantar romântico pé na areia ao pôr do sol" },
      { url: BR("Brisa-Maragogi-Agosto-2024-KAIO-FRAGOSO-96-1920w.jpg"), caption: "A praia de Antunes, em Maragogi" },
      { url: BR("Brisa-Maragogi-Abril-2024-KAIO-FRAGOSO-148-1920w.jpg"), caption: "Gastronomia: buffet, à la carte, drinks e petiscos" },
      { url: BR("Brisa-Maragogi-Abril-2024-KAIO-FRAGOSO-31-1920w.jpg"), caption: "Redes e deck para relaxar à beira-mar" },
      { url: BR("Bannser-principal-0656230a-1920w.jpg"), caption: "Restaurante e bares ao entardecer" },
    ],
  };
  // Fotos reais por acomodação (motor Omnibees, RoomTypes 1024x768) — mapeadas pelo nome/categoria.
  const BRI = (id: string) => `https://media.omnibees.com/Images/14919/RoomTypes/1024x768/${id}.jpg`;
  const BRIMG: Record<string, string> = {
    "Premium Casal": BRI("2238884"),
    "Premium Casal + 1": BRI("2238843"),
    "Premium Casal Acessível (PNE)": BRI("2238883"),
    "Vista Piscina": BRI("1262042"),
    "Suíte Lateral Mar": BRI("1483263"),
    "Suíte Excellence Casal (piscina na varanda)": BRI("2238662"),
    "Frente Mar Casal": BRI("2238986"),
    "Frente Mar (casal + solteiro)": BRI("2238987"),
    "Suíte Excellence Casal (banheira na varanda)": BRI("880436"),
    "Suíte Excellence Casal + 1": BRI("2239088"),
  };
  const brisa = await db.hotel.upsert({
    where: { slug: "brisa-exclusive-resort-maragogi" },
    update: {}, // seed só CRIA o hotel; edições no painel (cores, WhatsApp, logo…) PERSISTEM entre deploys
    create: {
      name: "Maragogi Brisa Exclusive Resort",
      slug: "brisa-exclusive-resort-maragogi",
      shortCode: "BRISA",
      description: "Resort pé na areia na Praia de Antunes, em Maragogi (AL), com meia pensão inclusa — o Caribe brasileiro.",
      logoUrl: "/assets/resorts/brisa/logo-brisa.png", // logo oficial (fundo navy) enviado
      primaryColor: "#0c2a4a", // navy oficial do logo
      secondaryColor: "#eaa83a", // dourado oficial do logo
      whatsapp: "558221234822", // linha de reservas do resort (082 2123-4822) — ajuste no painel se houver outro número de WhatsApp
      email: "reservas@brisamaragogi.com.br",
      city: "Rod. AL-101 Norte, Praia de Antunes, 1840 — Maragogi/AL · CEP 57955-000",
      isActive: true,
    },
  });

  const brisaContent: CampaignContent = {
    ...defaultContent(),
    theme: { brand: "#0c2a4a", accent: "#eaa83a", variant: "brisa" }, // paleta oficial: navy + dourado do logo
    allInclusive: false, // regime base = meia pensão (café + jantar); opção de pensão completa na reserva
    // Estrutura própria: acomodações antes da galeria e depoimentos reais do TripAdvisor após a galeria.
    order: ["promo", "hero", "benefits", "about", "accommodations", "gallery", "testimonials", "destination", "finalCta", "faq", "form"],
    promo: { text: "🌊 MARAGOGI BRISA EXCLUSIVE — meia pensão inclusa, pé na Praia de Antunes. 45% OFF por tempo limitado.", cta: "Ver acomodações", ctaHref: "#reservar" },
    hero: {
      kicker: "MARAGOGI BRISA EXCLUSIVE · PRAIA DE ANTUNES · ALAGOAS",
      title: "Pé na areia no Caribe brasileiro",
      subtitle:
        "Na Praia de Antunes, em Maragogi, o Maragogi Brisa Exclusive é um resort moderno pé na areia, ideal para famílias. Meia pensão inclusa (buffet no café da manhã e jantar), com opção de pensão completa, além de piscinas, parque aquático e muita recreação — com 45% OFF por tempo limitado.",
      offer: "Meia Pensão · 45% OFF",
      images: GB.hero,
      bgDesktop: GB.hero[0],
      bgMobile: GB.hero[0],
      overlay: 0.4,
      align: "center",
      height: "full",
      ctaLabel: "Ver ofertas e reservar",
    },
    countdown: { endsAt: "", finishedMessage: "As condições especiais desta campanha foram encerradas." },
    benefits: {
      title: "Por que escolher o Maragogi Brisa Exclusive",
      items: [
        { icon: "gastronomia bar restaurante", title: "Meia pensão ou pensão completa" },
        { icon: "mar praia", title: "Pé na areia · Praia de Antunes" },
        { icon: "piscina estrutura lazer", title: "Piscinas + parque aquático" },
        { icon: "criança família recreação", title: "Recreação para todas as idades" },
        { icon: "spa bem-estar", title: "Spa e bem-estar" },
        { icon: "premiação avaliação", title: "4,8 no TripAdvisor (+3 mil avaliações)" },
      ],
    },
    about: {
      title: "Um resort pé na areia, feito para a família",
      text:
        "Localizado na Praia de Antunes, o Maragogi Brisa Exclusive é um moderno hotel pé na areia no coração do Caribe brasileiro. Inaugurado em 2022 como o primeiro da linha Exclusive da Rede Brisa (mais de 65 anos de tradição em Alagoas), é ideal para famílias, combinando estrutura completa com o melhor de Maragogi.\n\nCom meia pensão inclusa, você aproveita um completo buffet no café da manhã e no jantar e, ao longo do dia, ainda conta com opções à la carte, drinks e petiscos. Para o lazer, são piscinas, parque aquático com toboáguas, spa e recreação para todas as idades.",
      images: [GB.about],
      highlights: ["Meia pensão: buffet no café e no jantar", "Pé na areia, na Praia de Antunes", "Piscinas e parque aquático", "Spa e recreação para todas as idades"],
    },
    gallery: { title: "Momentos no Maragogi Brisa Exclusive", autoplay: true, images: GB.gallery },
    accommodations: { title: "Escolha a sua acomodação", items: [] },
    testimonials: {
      title: "O que dizem os hóspedes no TripAdvisor (4,8/5)",
      items: [
        { name: "Hóspede no TripAdvisor", text: "Excelente estadia. Hotel super limpo e atendimento de primeiríssima qualidade.", rating: 5, source: "TripAdvisor" },
        { name: "Hóspede no TripAdvisor", text: "Adoramos tudo em geral: atendimento, comida e limpeza. Todos os funcionários muito educados. Parabéns, vamos voltar!", rating: 5, source: "TripAdvisor" },
        { name: "Hóspede no TripAdvisor", text: "Resort completo, com várias atividades durante o dia. Equipe muito atenciosa e todos os ambientes muito limpos.", rating: 5, source: "TripAdvisor" },
        { name: "Hóspede no TripAdvisor", text: "Hotel muito bom e receptividade muito boa. Voltaremos com certeza.", rating: 5, source: "TripAdvisor" },
      ],
    },
    destination: {
      title: "Maragogi: o Caribe brasileiro, na Praia de Antunes",
      text:
        "A Praia de Antunes, em Maragogi (litoral norte de Alagoas), tem águas mornas, cristalinas e calmas e fica a poucos quilômetros das famosas piscinas naturais (galés) de Maragogi.\n\nUm destino tranquilo e paradisíaco entre Recife e Maceió, perfeito para casais e famílias.\n\nEndereço: Rod. AL-101 Norte, Praia de Antunes, 1840 — Maragogi — Alagoas (CEP 57955-000).",
      images: [GB.destination],
      airportDistance: "A cerca de 2h do Aeroporto de Recife e de Maceió",
      centerDistance: "Pé na areia, na Praia de Antunes",
    },
    faq: {
      title: "Perguntas frequentes",
      items: [
        { q: "Onde fica o Maragogi Brisa Exclusive?", a: "Na Rodovia AL-101 Norte, Praia de Antunes, 1840, Maragogi — litoral norte de Alagoas, pé na areia. Fica a cerca de 2 horas tanto do Aeroporto de Recife quanto do de Maceió." },
        { q: "Qual é o regime de refeições?", a: "A diária inclui meia pensão (buffet no café da manhã e no jantar). Você também pode escolher pensão completa (com almoço) na hora da reserva. Ao longo do dia há opções à la carte, drinks e petiscos (consumo à parte). Confirme as inclusões da sua tarifa no atendimento." },
        { q: "Quais são as categorias de acomodação?", a: "Premium Casal, Premium Casal+1, Premium Acessível (PNE), Vista Piscina, Suíte Lateral Mar, Suíte Excellence com piscina na varanda, Frente Mar (casal e casal+solteiro), Suíte Excellence com banheira na varanda e Suíte Excellence Casal+1 — de casais a famílias." },
        { q: "O que tem de lazer no resort?", a: "Piscinas, parque aquático com toboáguas, recreação para todas as idades, spa e bem-estar, além do acesso à Praia de Antunes e às piscinas naturais de Maragogi na região." },
        { q: "Como solicito disponibilidade e preço?", a: "Preencha o formulário ou envie sua solicitação pelo WhatsApp. O atendimento verifica a disponibilidade e o valor para as suas datas." },
      ],
    },
    finalCta: {
      title: "Viva Maragogi no Brisa Exclusive, pé na areia",
      subtitle: "Meia pensão inclusa, parque aquático e Praia de Antunes. Garanta suas datas com 45% OFF.",
      bg: GB.finalcta,
      ctaLabel: "Quero reservar",
    },
    videos: [],
    offerBg: GB.offer,
  };

  await db.campaign.upsert({
    where: { hotelId_slug: { hotelId: brisa.id, slug: "meia-pensao" } },
    update: {}, // seed só CRIA a campanha; edições no painel (conteúdo, contador, datas) PERSISTEM entre deploys
    create: {
      hotelId: brisa.id,
      name: "Meia Pensão 45% OFF",
      slug: "meia-pensao",
      status: "PUBLISHED",
      endsAt: new Date(Date.now() + 60 * 86400_000),
      timezone: "America/Sao_Paulo",
      content: brisaContent,
      formConfig: defaultFormConfig(),
      trackingConfig: defaultTracking(),
      // Desconto global 45% → promo = "de" × 0,55 (selo 45% OFF). Base meia pensão; pensão completa = +R$360/noite.
      reservationConfig: { ...defaultReservation(), discountPercent: 45, pensaoCompletaDeltaCents: 36000 },
    },
  });

  // Quartos do Brisa (10 categorias reais do motor Omnibees q=14919) — instala/recria sob flag.
  // Os "de" (priceOriginalCents) são as diárias REAIS (R$/noite) do Omnibees (busca de jan/2027, 2 adultos);
  // a campanha aplica 45% off. Base meia pensão; na reserva há opção de pensão completa (+R$360/noite).
  const brisaRoomsFlag = await db.setting.findUnique({ where: { key: "brisaRoomsV2" } }).catch(() => null);
  if (!brisaRoomsFlag) {
    await db.reservationRequest.updateMany({ where: { hotelId: brisa.id }, data: { roomId: null } });
    await db.room.deleteMany({ where: { hotelId: brisa.id } });
    // de = diária real (R$/noite, com centavos); promo = de × 0,55 (a campanha recalcula 45% off na exibição).
    const B = (nome: string, de: number, beds: string, maxA: number, maxC: number, sort: number, desc: string, amen: string[], badge: number | null) => ({
      hotelId: brisa.id, name: nome, description: desc, mainImage: BRIMG[nome], images: [BRIMG[nome]], beds, maxAdults: maxA, maxChildren: maxC,
      priceOriginalCents: Math.round(de * 100), pricePromoCents: Math.round(de * 0.55 * 100), badgeCount: badge, sortOrder: sort, amenities: amen,
    });
    await db.room.createMany({
      data: [
        B("Premium Casal", 4210.33, "1 cama de casal", 2, 0, 1, "Apartamento Premium para casal, moderno e arejado, com ar-condicionado split, smart TV, frigobar e varanda. Diária com meia pensão (café da manhã e jantar); opção de pensão completa na reserva.", ["Meia pensão", "Casal", "Varanda", "Ar-condicionado split"], 4),
        B("Premium Casal + 1", 4210.33, "1 casal + 1 solteiro", 2, 1, 2, "Apartamento Premium para casal com uma cama extra de solteiro (até 3 pessoas), com ar-condicionado split, smart TV, frigobar e varanda. Diária com meia pensão; opção de pensão completa.", ["Meia pensão", "Até 3 pessoas", "Varanda", "Ar-condicionado split"], 4),
        B("Premium Casal Acessível (PNE)", 4210.33, "1 cama de casal", 2, 0, 3, "Apartamento Premium adaptado para pessoas com deficiência (PNE), com banheiro acessível, ar-condicionado split, smart TV, frigobar e varanda. Diária com meia pensão; opção de pensão completa.", ["Meia pensão", "Acessível (PNE)", "Casal", "Varanda"], 2),
        B("Vista Piscina", 4784.46, "1 casal + 1 solteiro", 3, 0, 4, "Apartamento com vista para a piscina, cama de casal e uma de solteiro, ar-condicionado split, smart TV, frigobar e varanda. Diária com meia pensão; opção de pensão completa.", ["Meia pensão", "Vista piscina", "Até 3 pessoas", "Varanda"], 3),
        B("Suíte Lateral Mar", 5358.60, "1 casal + 1 solteiro", 3, 0, 5, "Suíte com vista lateral para o mar, cama de casal e uma de solteiro, ar-condicionado split, smart TV, frigobar e varanda. Diária com meia pensão; opção de pensão completa.", ["Meia pensão", "Vista lateral mar", "Até 3 pessoas", "Varanda"], 3),
        B("Suíte Excellence Casal (piscina na varanda)", 5549.98, "cama de casal · piscina na varanda", 2, 0, 6, "Suíte Excellence no térreo com piscina privativa na varanda, cama de casal, smart TV, frigobar e acabamento premium. Diária com meia pensão; opção de pensão completa.", ["Meia pensão", "Piscina na varanda", "Suíte Excellence", "Casal"], 2),
        B("Frente Mar Casal", 5741.36, "1 cama de casal", 2, 0, 7, "Apartamento frente mar para casal, com vista para o mar de Antunes, ar-condicionado split, smart TV, frigobar e varanda. Diária com meia pensão; opção de pensão completa.", ["Meia pensão", "Frente mar", "Casal", "Varanda"], 2),
        B("Frente Mar (casal + solteiro)", 5741.36, "1 casal + 1 solteiro", 3, 0, 8, "Apartamento frente mar com cama de casal e uma de solteiro (até 3 pessoas), vista para o mar, ar-condicionado split, smart TV, frigobar e varanda. Diária com meia pensão; opção de pensão completa.", ["Meia pensão", "Frente mar", "Até 3 pessoas", "Varanda"], 2),
        B("Suíte Excellence Casal (banheira na varanda)", 6430.32, "cama de casal · banheira na varanda", 2, 0, 9, "Suíte Excellence no 1º andar com banheira na varanda, cama de casal, smart TV, frigobar e acabamento premium. Diária com meia pensão; opção de pensão completa.", ["Meia pensão", "Banheira na varanda", "Suíte Excellence", "Casal"], 2),
        B("Suíte Excellence Casal + 1", 6430.32, "1 casal + 1 solteiro · banheira na varanda", 2, 1, 10, "Suíte Excellence com banheira na varanda e cama extra de solteiro (até 3 pessoas), smart TV, frigobar e acabamento premium. Diária com meia pensão; opção de pensão completa.", ["Meia pensão", "Banheira na varanda", "Até 3 pessoas", "Suíte Excellence"], 2),
      ],
    });
    await db.setting.upsert({ where: { key: "brisaRoomsV2" }, update: {}, create: { key: "brisaRoomsV2", value: true } });
    console.log("Maragogi Brisa Exclusive instalado (hotel + campanha meia-pensao + 10 acomodações, preços reais, layout brisa).");
  }

  // Contato do PROPRIETÁRIO por resort (uma vez, flag). Sobrescreve o WhatsApp no hotel E em TODAS as campanhas
  // (o funil/float usam cfg.whatsapp || hotel.whatsapp — por isso os dois). Também reverte o logo do Nannai para o
  // arquivo original. Para reaplicar depois de novas edições erradas no painel, basta trocar a chave da flag.
  const contatoFlag = await db.setting.findUnique({ where: { key: "contatoProprietarioV2" } }).catch(() => null);
  if (!contatoFlag) {
    const waFix: { slug: string; wa: string }[] = [
      { slug: "nannai-muroalto", wa: "558125100019" },
      { slug: "resort-grand-oca-maragogi", wa: "558231420543" },
      { slug: "samoabeach-resort", wa: "558125100052" },
    ];
    for (const f of waFix) {
      const h = await db.hotel.findUnique({ where: { slug: f.slug }, select: { id: true } });
      if (!h) continue;
      await db.hotel.update({ where: { id: h.id }, data: { whatsapp: f.wa } });
      const camps = await db.campaign.findMany({ where: { hotelId: h.id }, select: { id: true, reservationConfig: true } });
      for (const camp of camps) {
        await db.campaign.update({ where: { id: camp.id }, data: { reservationConfig: { ...normalizeReservation(camp.reservationConfig), whatsapp: f.wa } } });
      }
    }
    await db.hotel.updateMany({ where: { slug: "nannai-muroalto" }, data: { logoUrl: LOGO } });
    await db.setting.upsert({ where: { key: "contatoProprietarioV2" }, update: {}, create: { key: "contatoProprietarioV2", value: true } });
    console.log("WhatsApp do proprietário aplicado (hotel + campanhas) e logo Nannai revertido (contatoProprietarioV2).");
  }

  // Admin inicial a partir das envs (idempotente). Cria se não existir; reseta a senha só com ADMIN_RESET=1.
  // Não commitar senha: ADMIN_EMAIL/ADMIN_INITIAL_PASSWORD ficam nas variáveis de ambiente do Vercel.
  const adminEmail = (process.env.ADMIN_EMAIL || "").toLowerCase().trim();
  const adminPass = process.env.ADMIN_INITIAL_PASSWORD || "";
  if (adminEmail && adminPass) {
    const existing = await db.user.findUnique({ where: { email: adminEmail } });
    if (!existing) {
      await db.user.create({ data: { email: adminEmail, passwordHash: hashPassword(adminPass), role: "ADMIN", passwordChangeRequired: false } });
      console.log(`Admin criado: ${adminEmail}`);
    } else if (process.env.ADMIN_RESET === "1") {
      await db.user.update({ where: { email: adminEmail }, data: { passwordHash: hashPassword(adminPass), role: "ADMIN", passwordChangeRequired: false } });
      console.log(`Admin com senha redefinida: ${adminEmail}`);
    }
  }

  console.log("Seed concluído: /nannai-muroalto/black-friday (NANNAI — landing + 8 acomodações)");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
