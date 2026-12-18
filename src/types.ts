export type AppView =
  | 'site'
  | 'auth'
  | 'client-home'
  | 'client-schedule'
  | 'client-quote'
  | 'client-profile'
  | 'admin';

export type ProfileTab = 'historico' | 'notificacoes' | 'perfil';

export type AdminModule =
  | 'dashboard'
  | 'agenda'
  | 'clientes'
  | 'solicitacoes'
  | 'orcamentos'
  | 'servicos'
  | 'disponibilidade'
  | 'historico'
  | 'galeria'
  | 'avaliacoes'
  | 'financeiro'
  | 'configuracoes';

export type AppointmentStatus =
  | 'Pendente'
  | 'Confirmado'
  | 'Em andamento'
  | 'Concluído'
  | 'Recusado'
  | 'Cancelado';

export type QuoteStatus =
  | 'Pendente'
  | 'Em análise'
  | 'Orçado'
  | 'Aprovado'
  | 'Recusado';

export type ContactPeriod = 'Manhã' | 'Tarde' | 'Qualquer';

export interface ServiceItem {
  id: string;
  name: string;
  shortSubtitle: string;
  description: string;
  icon: string;
  active: boolean;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  cpf: string;
  whatsapp: string;
  phone: string;
  zipCode: string;
  street: string;
  number: string;
  neighborhood: string;
  complement: string;
  city: string;
  state: string;
  pushEnabled: boolean;
  role: 'client' | 'admin';
}

export interface Appointment {
  id: string;
  clientId: string;
  clientName: string;
  clientNeighborhood: string;
  clientAddress: string;
  clientPhone: string;
  serviceName: string;
  description: string;
  date: string; // DD/MM/YYYY
  time: string; // HH:mm
  status: AppointmentStatus;
  price?: number;
  notes?: string;
}

export interface QuoteRequest {
  id: string;
  code: string;
  clientId: string;
  clientName: string;
  clientPhone: string;
  serviceName: string;
  description: string;
  address: string;
  contactPeriod: ContactPeriod;
  photoUrls: string[];
  photoCount: number;
  status: QuoteStatus;
  estimatedValue?: number;
  adminNotes?: string;
  createdAtLabel: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'appointment' | 'quote' | 'system';
  read: boolean;
  timeLabel: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  mediaType: 'photo' | 'video';
  mediaUrl: string;
  authorId: string;
}

export interface ReviewItem {
  id: string;
  clientId: string;
  clientName: string;
  serviceName: string;
  rating: number;
  comment: string;
  approved: boolean;
  dateLabel: string;
}

export interface AvailabilityConfig {
  weekdaysLabel: string;
  lunchLabel: string;
  saturdayLabel: string;
  sundayLabel: string;
  blockedDates: string[]; // DD/MM/YYYY
  servedNeighborhoods: string[];
}

export interface FinancialEntry {
  id: string;
  title: string;
  category: 'receita' | 'previsto' | 'despesa';
  amount: number;
  dateLabel: string;
}

export interface ClientSummary {
  id: string;
  name: string;
  neighborhood: string;
  address: string;
  whatsapp: string;
  email: string;
  totalServices: number;
}

export const WHATSAPP_NUMBER = '5545998014620';

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const ASSETS = {
  logo: 'https://lh3.googleusercontent.com/aida/ALJJyrBmzxxpB2yEndidpkGon1A5C-EZ8smgXl6ZaYTuQZ6yISpJOxeDuJ8GwRR6t5Kli6tajnSNkq-iYoWOH10WUy_Sx_gxqV2W8Hple4WB_jT2Fobu3-01IEILWQzrzb4KcPXlRtSJtileVQcwNbi8tDj5_-YRU13jKMWGcQTF__s0voBeYHMzO8yAADA5ecVzZzJD2CiRXp5uvXpImOFNqdTYWwM8_b7Bnp85fufdCKbC1xTWgJ__TPY4SL8',
  heroElectrician:
    'https://lh3.googleusercontent.com/aida/ALJJyrBFXN4GkgxuDL1j-EZVwm3eWys9dZdDtRE0dJ-25fujgOOxAe8Frk-J2Iglpv4tGpLn1zZ3b3HrSfL5LAHH_vkHOBq35qMfPZB2UA4js6dBW8zE0KDMuS9RdSeNcp8R5zDkCU891fFkYlStuGxHdA0_jmVSit6rUEBHPg0kmt12MOD3CABt0en2t_HGx0VV08g__mmFVpv9hTLyRG97YqwVwGMCHNxnVwP0DTz0_WoeRDk0mWS7ztTfd9s',
  tools:
    'https://lh3.googleusercontent.com/aida/ALJJyrBhoxBSGwRj0rokJqLyvViGqfWSBjd07JMUgfZ7JbtJEC8hXAUFJpoz5yqYbMf8V_Zbr0HoFPCHuj9MICC1NTO-dJY4T0ap1Vf_wBuAX_k9Nmzs3yqAnaAdelzkJW0aIowSjGqgSV3QQEM4xOhp3ZwnmqZsbRoRPaTOVeGSpVnbtAdskAUZOUxrihDYRsNiVOYysF8NosiloYRpdGCYlwqhRQdxlqZJY4tI67T65p2r4QN782E5oeAkzA',
  panel:
    'https://lh3.googleusercontent.com/aida/ALJJyrCSxajYNUymtcpNdLSO0EGkss4sRj_NtVdlMOIhwY_wz34Q0ErdUYtoGqSklczz-OB6WscHfZag_oA76-yIoDN53KEHINAScYHW5U_4mn29aHAdqUXeqoCjUQD_fca_c9fOHNq2vjYkapdj_GRuZfZbBOIG6MGOWap3BSRFEbGyuTareqzUAttHv64PvgmuQyvOZq4_jJ4yneblCuyrmMVKv4uWB-g2uMan-4hWYy8_Ki8_hSuKIhKNcvU',
  chandelier1:
    'https://lh3.googleusercontent.com/aida/ALJJyrDO4IcnGk-eqmF7QYqpKpo3FjafSfPwZQ5q2Ld8bYU3mqqBZtV9CoX9uoPLVizEFHUFCg9a8HvZumaPYPLlvFrcac5wMfXRkxdLt3RDvwm__mgDspQoINu7Be5rRpp4ydcfwctNsKXZloJwk_f11Qx_ncCtjyLKezZwPwSjdlqTIJLhfddMV2G2BEAi9GDfkyximhxPm54NMIP_xblsgimrXZtv8HX_dMw0bc4GADxr32UeytdZ6lOIuT4',
  chandelier2:
    'https://lh3.googleusercontent.com/aida/ALJJyrAf4ZP3TrkLC4OSgV6dnf0_LCtgaz0DQQ-tHTc4-ORKDPGLUxqz74xBLg04wv-uCt9mSc_FZKdgisMQN2bgPI8EaJCF0KZ76pJ3Zw4ZpBwbLtNeXRkRlJKdidB6b28wfq-9aRf4pIhD3FFnYRWyz5yFyBcToZlq0jReEXr_h9cZjSK0wIzsC1YSohYQdObG3XVdsrSlMgVjQFP-AFqiepHbP9NOIpNsWZj1LLrbJ1L6IkUffn_oHGTZew',
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'srv-1',
    name: 'Instalações elétricas',
    shortSubtitle: 'Residencial e comercial',
    description:
      'Execução de pontos de energia, circuitos dedicados e infraestrutura elétrica residencial e comercial.',
    icon: 'bolt',
    active: true,
  },
  {
    id: 'srv-2',
    name: 'Manutenção elétrica',
    shortSubtitle: 'Preventiva e corretiva',
    description:
      'Revisão preventiva e corretiva de redes internas, conexões e proteção dos circuitos do imóvel.',
    icon: 'build',
    active: true,
  },
  {
    id: 'srv-3',
    name: 'Troca de tomadas',
    shortSubtitle: 'Padrão atual e revisão',
    description:
      'Substituição de tomadas antigas ou danificadas por modelos no padrão atual com aperto seguro.',
    icon: 'electrical_services',
    active: true,
  },
  {
    id: 'srv-4',
    name: 'Troca de interruptores',
    shortSubtitle: 'Simples e paralelos',
    description:
      'Instalação e substituição de interruptores simples, paralelos e conjuntos de comando de iluminação.',
    icon: 'toggle_on',
    active: true,
  },
  {
    id: 'srv-5',
    name: 'Instalação de luminárias',
    shortSubtitle: 'Plafons, pendentes e LED',
    description:
      'Fixação e ligação elétrica de plafons, pendentes, painéis de LED, spots e refletores internos ou externos.',
    icon: 'lightbulb',
    active: true,
  },
  {
    id: 'srv-6',
    name: 'Instalação de chuveiros',
    shortSubtitle: 'Conectores e disjuntor',
    description:
      'Instalação e substituição de chuveiros elétricos com conectores adequados e verificação de disjuntor.',
    icon: 'shower',
    active: true,
  },
  {
    id: 'srv-7',
    name: 'Manutenção de quadros elétricos',
    shortSubtitle: 'Disjuntores e identificação',
    description:
      'Organização de quadros de distribuição, identificação de circuitos e substituição de disjuntores.',
    icon: 'electric_meter',
    active: true,
  },
  {
    id: 'srv-8',
    name: 'Reparos elétricos',
    shortSubtitle: 'Diagnóstico e solução',
    description:
      'Diagnóstico e solução de falhas, quedas de energia parciais, mau contato e aquecimento em pontos.',
    icon: 'handyman',
    active: true,
  },
  {
    id: 'srv-9',
    name: 'Outros serviços',
    shortSubtitle: 'Avaliação sob medida',
    description:
      'Necessidades elétricas específicas para sua residência ou comércio, avaliadas sob medida.',
    icon: 'more_horiz',
    active: true,
  },
];

export const DEFAULT_USER_PROFILE: UserProfile = {
  uid: 'demo-mariana',
  name: 'Mariana Silva',
  email: 'mariana.silva@exemplo.com',
  cpf: '084.321.654-09',
  whatsapp: '(45) 99912-3456',
  phone: '(45) 3222-1100',
  zipCode: '85810-011',
  street: 'Rua Paraná',
  number: '1420',
  neighborhood: 'Centro',
  complement: 'Apto 402',
  city: 'Cascavel',
  state: 'PR',
  pushEnabled: true,
  role: 'client',
};

export const SEED_APPOINTMENTS: Appointment[] = [
  {
    id: 'apt-1',
    clientId: 'demo-mariana',
    clientName: 'Mariana Silva',
    clientNeighborhood: 'Centro',
    clientAddress: 'Rua Paraná, 1420 — Centro, Cascavel-PR',
    clientPhone: '(45) 99912-3456',
    serviceName: 'Instalação de chuveiros',
    description: 'Instalação de chuveiro 220V com revisão de conector e disjuntor.',
    date: '19/12/2026',
    time: '14:00',
    status: 'Confirmado',
    price: 180,
  },
  {
    id: 'apt-2',
    clientId: 'demo-mariana',
    clientName: 'Mariana Silva',
    clientNeighborhood: 'Centro',
    clientAddress: 'Rua Paraná, 1420 — Centro, Cascavel-PR',
    clientPhone: '(45) 99912-3456',
    serviceName: 'Troca de tomadas',
    description: 'Substituir 3 tomadas antigas na cozinha por tomadas padrão 20A.',
    date: '21/12/2026',
    time: '13:30',
    status: 'Pendente',
  },
  {
    id: 'apt-3',
    clientId: 'client-carlos',
    clientName: 'Carlos Eduardo',
    clientNeighborhood: 'Neva',
    clientAddress: 'Rua Cuiabá, 890 — Neva, Cascavel-PR',
    clientPhone: '(45) 99844-1122',
    serviceName: 'Manutenção de quadros elétricos',
    description: 'Reaperto geral e substituição de disjuntor DR.',
    date: '18/12/2026',
    time: '09:00',
    status: 'Pendente',
  },
  {
    id: 'apt-4',
    clientId: 'client-fernanda',
    clientName: 'Fernanda Rocha',
    clientNeighborhood: 'Coqueiral',
    clientAddress: 'Rua Recife, 412 — Coqueiral, Cascavel-PR',
    clientPhone: '(45) 99988-7733',
    serviceName: 'Instalação de chuveiros',
    description: 'Troca de chuveiro elétrico e verificação de aterramento.',
    date: '19/12/2026',
    time: '10:00',
    status: 'Confirmado',
    price: 160,
  },
  {
    id: 'apt-5',
    clientId: 'demo-mariana',
    clientName: 'Mariana Silva',
    clientNeighborhood: 'Centro',
    clientAddress: 'Rua Paraná, 1420 — Centro, Cascavel-PR',
    clientPhone: '(45) 99912-3456',
    serviceName: 'Instalação de luminárias',
    description: 'Instalação de 2 plafons de LED na sala e revisão do interruptor paralelo.',
    date: '04/12/2026',
    time: '09:30',
    status: 'Concluído',
    price: 280,
  },
  {
    id: 'apt-6',
    clientId: 'demo-mariana',
    clientName: 'Mariana Silva',
    clientNeighborhood: 'Centro',
    clientAddress: 'Rua Paraná, 1420 — Centro, Cascavel-PR',
    clientPhone: '(45) 99912-3456',
    serviceName: 'Troca de tomadas',
    description: 'Substituição de 4 tomadas 10A/20A na cozinha e área de serviço.',
    date: '12/11/2026',
    time: '15:00',
    status: 'Concluído',
    price: 220,
  },
];

export const SEED_QUOTES: QuoteRequest[] = [
  {
    id: 'quo-1',
    code: 'ORC-2026-041',
    clientId: 'demo-mariana',
    clientName: 'Mariana Silva',
    clientPhone: '(45) 99912-3456',
    serviceName: 'Manutenção de quadros elétricos',
    description:
      'Quadro de distribuição apresentando aquecimento no disjuntor do chuveiro e necessidade de identificação dos circuitos.',
    address: 'Rua Paraná, 1420 — Centro, Cascavel-PR',
    contactPeriod: 'Manhã',
    photoUrls: [ASSETS.panel],
    photoCount: 1,
    status: 'Pendente',
    createdAtLabel: '16/12/2026 · 17:45',
  },
  {
    id: 'quo-2',
    code: 'ORC-2026-040',
    clientId: 'client-carlos',
    clientName: 'Carlos Eduardo',
    clientPhone: '(45) 99844-1122',
    serviceName: 'Instalações elétricas',
    description: 'Circuito dedicado 220V para ar-condicionado inverter 18.000 BTUs.',
    address: 'Rua Cuiabá, 890 — Neva, Cascavel-PR',
    contactPeriod: 'Tarde',
    photoUrls: [],
    photoCount: 0,
    status: 'Orçado',
    estimatedValue: 480,
    adminNotes: 'Inclui disjuntor bipolar 25A, cabo 4mm² e passagem em eletroduto existente.',
    createdAtLabel: '15/12/2026 · 10:20',
  },
];

export const SEED_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'not-1',
    userId: 'demo-mariana',
    title: 'Agendamento confirmado',
    message:
      'O David confirmou seu atendimento de Instalação de chuveiro para 19/12/2026 às 14:00.',
    type: 'appointment',
    read: false,
    timeLabel: 'Hoje · 14:10',
  },
  {
    id: 'not-2',
    userId: 'demo-mariana',
    title: 'Orçamento em análise',
    message:
      'Recebemos sua solicitação ORC-2026-041 para revisão de quadro elétrico.',
    type: 'quote',
    read: false,
    timeLabel: 'Ontem · 17:45',
  },
];

export const SEED_GALLERY: GalleryItem[] = [
  {
    id: 'gal-1',
    title: 'Organização de quadro de distribuição',
    category: 'Quadros elétricos',
    mediaType: 'photo',
    mediaUrl: ASSETS.panel,
    authorId: 'admin',
  },
  {
    id: 'gal-2',
    title: 'Instalação de lustre decorativo',
    category: 'Luminárias',
    mediaType: 'photo',
    mediaUrl: ASSETS.chandelier1,
    authorId: 'admin',
  },
  {
    id: 'gal-3',
    title: 'Montagem e fixação de lustre',
    category: 'Luminárias',
    mediaType: 'photo',
    mediaUrl: ASSETS.chandelier2,
    authorId: 'admin',
  },
];

export const SEED_REVIEWS: ReviewItem[] = [
  {
    id: 'rev-1',
    clientId: 'demo-mariana',
    clientName: 'Mariana Silva',
    serviceName: 'Instalação de luminárias',
    rating: 5,
    comment:
      'Atendimento pontual, serviço muito limpo e organizado na instalação dos plafons de LED na sala.',
    approved: true,
    dateLabel: '04/12/2026',
  },
  {
    id: 'rev-2',
    clientId: 'client-fernanda',
    clientName: 'Fernanda Rocha',
    serviceName: 'Manutenção de quadros elétricos',
    rating: 5,
    comment:
      'Identificou todos os disjuntores do quadro e resolveu o mau contato no circuito da cozinha com total segurança.',
    approved: true,
    dateLabel: '28/11/2026',
  },
];

export const SEED_AVAILABILITY: AvailabilityConfig = {
  weekdaysLabel: '08:00 – 18:00',
  lunchLabel: '12:00 – 13:00',
  saturdayLabel: '08:00 – 12:00',
  sundayLabel: 'Indisponível',
  blockedDates: ['24/12/2026', '25/12/2026', '31/12/2026'],
  servedNeighborhoods: [
    'Centro',
    'Neva',
    'Coqueiral',
    'Cancelli',
    'Country',
    'Maria Luiza',
    'Parque São Paulo',
    'Pacaembu',
    'São Cristóvão',
    'Santa Cruz',
  ],
};

export const SEED_FINANCIALS: FinancialEntry[] = [
  {
    id: 'fin-1',
    title: 'Instalação de luminárias — Mariana Silva',
    category: 'receita',
    amount: 280,
    dateLabel: '04/12/2026',
  },
  {
    id: 'fin-2',
    title: 'Reforma elétrica comercial — Loja Av. Brasil',
    category: 'receita',
    amount: 2950,
    dateLabel: '08/12/2026',
  },
  {
    id: 'fin-3',
    title: 'Troca de disjuntores e revisão — Condomínio Centro',
    category: 'receita',
    amount: 1620,
    dateLabel: '12/12/2026',
  },
  {
    id: 'fin-4',
    title: 'Orçamentos previstos em análise (Dezembro)',
    category: 'previsto',
    amount: 1920,
    dateLabel: '16/12/2026',
  },
  {
    id: 'fin-5',
    title: 'Materiais elétricos, conectores e deslocamento',
    category: 'despesa',
    amount: 940,
    dateLabel: '14/12/2026',
  },
];

export const SEED_CLIENTS: ClientSummary[] = [
  {
    id: 'demo-mariana',
    name: 'Mariana Silva',
    neighborhood: 'Centro',
    address: 'Rua Paraná, 1420 — Centro, Cascavel-PR',
    whatsapp: '(45) 99912-3456',
    email: 'mariana.silva@exemplo.com',
    totalServices: 3,
  },
  {
    id: 'client-carlos',
    name: 'Carlos Eduardo',
    neighborhood: 'Neva',
    address: 'Rua Cuiabá, 890 — Neva, Cascavel-PR',
    whatsapp: '(45) 99844-1122',
    email: 'carlos.eduardo@exemplo.com',
    totalServices: 2,
  },
  {
    id: 'client-fernanda',
    name: 'Fernanda Rocha',
    neighborhood: 'Coqueiral',
    address: 'Rua Recife, 412 — Coqueiral, Cascavel-PR',
    whatsapp: '(45) 99988-7733',
    email: 'fernanda.rocha@exemplo.com',
    totalServices: 2,
  },
];
