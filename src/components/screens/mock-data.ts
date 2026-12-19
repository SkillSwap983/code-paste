/** Dados de exemplo, iguais ao protótipo. Usados na rota /design e em testes. */
import type {
  BookingVM,
  CategoryVM,
  ClassVM,
  ConversationVM,
  CurrentUserVM,
  HistoryItemVM,
  InstructorVM,
  MessageVM,
  ReviewVM,
  SkillVM,
} from "./types";

export const mockUser: CurrentUserVM = {
  id: "u1",
  name: "Ana Costa",
  headline: "Estudante de Design",
  location: "São Paulo, SP",
  points: 245,
  level: "basico",
  levelProgress: { nextLevel: "intermediario", label: "horas ensinadas", value: 3, max: 5 },
};

export const mockCategories: CategoryVM[] = [
  { slug: "tecnologia", name: "Tecnologia", emoji: "💻" },
  { slug: "design", name: "Design", emoji: "🎨" },
  { slug: "idiomas", name: "Idiomas", emoji: "🌍" },
  { slug: "negocios", name: "Negócios", emoji: "📊" },
  { slug: "musica", name: "Música", emoji: "🎵" },
  { slug: "foto-video", name: "Foto/Vídeo", emoji: "📸" },
  { slug: "saude", name: "Saúde", emoji: "🏋️" },
  { slug: "escrita", name: "Escrita", emoji: "✏️" },
];

export const mockInstructors: InstructorVM[] = [
  { id: "i1", name: "Carlos Mendes", headline: "UX Design & Produto", rating: 4.9, reviewsCount: 127, students: 234, level: "avancado" },
  { id: "i2", name: "Mariana Santos", headline: "Marketing Digital & Inglês", rating: 4.8, reviewsCount: 98, students: 189, level: "avancado" },
  { id: "i3", name: "Rafael Lima", headline: "Python & Data Science", rating: 4.9, reviewsCount: 156, students: 312, level: "avancado" },
];

const [carlos, mariana, rafael] = mockInstructors;

export const mockClasses: ClassVM[] = [
  {
    id: "c1",
    title: "Fundamentos de UX Design",
    level: "basica",
    points: 15,
    durationMin: 60,
    category: "Design",
    rating: 4.9,
    reviewsCount: 3,
    instructor: carlos,
    description:
      "Nesta aula particular, você vai aprender fundamentos de UX design de forma prática e personalizada. O instrutor adapta o conteúdo ao seu nível e objetivos, com exercícios ao vivo e material de apoio.",
    outcomes: [
      "Fundamentos essenciais e boas práticas",
      "Exercícios práticos ao vivo",
      "Feedback personalizado do instrutor",
      "Material de apoio e referências",
    ],
  },
  { id: "c2", title: "Figma do Zero ao Avançado", level: "intermediaria", points: 30, durationMin: 90, category: "Design", rating: 4.8, reviewsCount: 12, instructor: carlos },
  { id: "c3", title: "UX Research com Usuários Reais", level: "avancada", points: 50, durationMin: 120, category: "Design", rating: 5, reviewsCount: 8, instructor: carlos },
  { id: "c4", title: "Inglês para o Mercado de Trabalho", level: "basica", points: 15, durationMin: 60, category: "Idiomas", rating: 4.8, reviewsCount: 20, instructor: mariana },
  { id: "c5", title: "Marketing de Conteúdo na Prática", level: "intermediaria", points: 30, durationMin: 90, category: "Negócios", rating: 4.9, reviewsCount: 15, instructor: mariana },
  { id: "c6", title: "Python do Zero: Lógica e Sintaxe", level: "basica", points: 15, durationMin: 60, category: "Tecnologia", rating: 5, reviewsCount: 31, instructor: rafael },
  { id: "c7", title: "Análise de Dados com Pandas", level: "intermediaria", points: 30, durationMin: 90, category: "Tecnologia", rating: 4.9, reviewsCount: 18, instructor: rafael },
];

export const mockReviews: ReviewVM[] = [
  { id: "r1", author: "Beatriz S.", rating: 5, text: "Aula incrível! Didática impecável e conteúdo muito bem estruturado." },
  { id: "r2", author: "Pedro A.", rating: 5, text: "Superou as expectativas. Muito bem explicado." },
  { id: "r3", author: "Lucas M.", rating: 4, text: "Ótima aula, conteúdo denso mas muito relevante." },
];

export const mockNextBooking: BookingVM = {
  id: "b1",
  classTitle: "Figma do Zero ao Avançado",
  instructorName: "Carlos Mendes",
  startsAt: "2026-12-22T14:00:00-03:00",
  durationMin: 90,
  points: 30,
  status: "confirmada",
};

export const mockConversations: ConversationVM[] = [
  { id: "t1", with: { name: "Carlos Mendes", online: true }, lastMessage: "Que horas você prefere para a aula particular?", lastAt: "10:32", unread: 2 },
  { id: "t2", with: { name: "Mariana Santos", online: false }, lastMessage: "Ótimo! Até amanhã então 👍 Vou preparar o material.", lastAt: "Ontem", unread: 0 },
  { id: "t3", with: { name: "Rafael Lima", online: true }, lastMessage: "Você pode enviar o exercício que ficou pendente?", lastAt: "Seg", unread: 1 },
  { id: "t4", with: { name: "Julia Fernandes", online: false }, lastMessage: "As fotos ficaram incríveis! Obrigada pela aula 🎉", lastAt: "Dom", unread: 0 },
];

export const mockMessages: MessageVM[] = [
  { id: "m1", mine: false, text: "Olá! Vi que você completou minha aula de Figma. Gostou?", at: "10:20" },
  { id: "m2", mine: true, text: "Sim! Adorei! A didática foi incrível. Tenho algumas dúvidas sobre componentes avançados.", at: "10:22" },
  { id: "m3", mine: false, text: "Ótimo! Podemos agendar uma aula particular para aprofundar esses conceitos.", at: "10:25" },
  { id: "m4", mine: true, text: "Perfeito! Amanhã cedo seria ótimo para mim.", at: "10:28" },
  { id: "m5", mine: false, text: "Que horas você prefere para a aula?", at: "10:32" },
];

export const mockTeaches: SkillVM[] = [
  { id: "s1", name: "Inglês Conversação", points: 30 },
  { id: "s2", name: "Excel Avançado", points: 30 },
  { id: "s3", name: "Organização Pessoal", points: 15 },
];

export const mockLearns: SkillVM[] = [
  { id: "s4", name: "UX Design" },
  { id: "s5", name: "Python" },
];

export const mockHistory: HistoryItemVM[] = [
  { id: "h1", title: "Bônus de boas-vindas", date: "01/12", points: 100, kind: "ganho" },
  { id: "h2", title: "Aula: Fundamentos de UX Design", date: "05/12", points: 15, kind: "gasto" },
  { id: "h3", title: "Ensinou: Excel Avançado", date: "10/12", points: 30, kind: "ganho" },
];

export const mockSlots = ["09:00", "10:30", "12:00", "14:00", "15:30", "17:00", "19:00", "20:30"];
export const mockUnavailable = ["12:00", "19:00"];
