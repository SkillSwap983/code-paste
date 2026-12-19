// Tipos do banco escritos à mão a partir de supabase/migrations.
// Quando o projeto Supabase estiver criado, substitua por:
//   npx supabase gen types typescript --project-id <id> > src/types/database.ts
// Quem muda o esquema atualiza este arquivo no mesmo PR.

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type AccountLevel = "basico" | "intermediario" | "avancado";
export type LessonLevel = "basica" | "intermediaria" | "avancada";
export type LessonFormat = "videochamada" | "chat";
export type SkillKind = "ensina" | "aprende";
export type BookingStatus =
  | "agendada"
  | "concluida"
  | "cancelada"
  | "faltou_aprendiz"
  | "faltou_mentor"
  | "expirada"; // ninguém confirmou em 48h após o fim: pontos voltam ao aprendiz
export type PointKind = "bonus_boas_vindas" | "reserva" | "estorno" | "pagamento";

type Table<Row, Required extends keyof Row, Optional extends keyof Row = never> = {
  Row: Row;
  Insert: Pick<Row, Required> & Partial<Pick<Row, Optional>>;
  Update: Partial<Pick<Row, Required | Optional>>;
  Relationships: [];
};

export type Profile = {
  id: string;
  full_name: string;
  avatar_url: string | null;
  course: string | null;
  institution: string | null;
  city: string | null;
  bio: string | null;
  account_level: AccountLevel;
  onboarded: boolean;
  created_at: string;
  updated_at: string;
};

export type Category = { id: number; slug: string; name: string; icon: string };

export type UserSkill = {
  id: string;
  user_id: string;
  kind: SkillKind;
  name: string;
  category_id: number | null;
  created_at: string;
};

export type Lesson = {
  id: string;
  mentor_id: string;
  title: string;
  description: string;
  topics: string[];
  category_id: number;
  level: LessonLevel;
  price_points: number;
  duration_minutes: 30 | 60 | 90 | 120;
  formats: LessonFormat[];
  meeting_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type LessonSlot = { id: string; lesson_id: string; starts_at: string; is_booked: boolean; created_at: string };

export type Booking = {
  id: string;
  lesson_id: string;
  slot_id: string;
  learner_id: string;
  mentor_id: string;
  starts_at: string;
  duration_minutes: number;
  price_points: number;
  format: LessonFormat;
  meeting_url: string | null;
  questions: string;
  status: BookingStatus;
  learner_confirmed_at: string | null;
  mentor_confirmed_at: string | null;
  closed_at: string | null;
  created_at: string;
};

export type PointTransaction = {
  id: number;
  user_id: string;
  amount: number;
  kind: PointKind;
  booking_id: string | null;
  created_at: string;
};

export type Review = {
  id: string;
  booking_id: string;
  reviewer_id: string;
  mentor_id: string;
  rating: number;
  comment: string;
  created_at: string;
};

export type Conversation = { id: string; user_a: string; user_b: string; last_message_at: string; created_at: string };

export type Message = {
  id: number;
  conversation_id: string;
  sender_id: string;
  body: string;
  read_at: string | null;
  created_at: string;
};

export type Report = {
  id: string;
  reporter_id: string;
  reported_user_id: string | null;
  booking_id: string | null;
  reason: string;
  created_at: string;
};

export type UserBlock = { blocker_id: string; blocked_id: string; created_at: string };

export type MentorStats = {
  mentor_id: string;
  avg_rating: number;
  review_count: number;
  lessons_taught: number;
  minutes_taught: number;
  learners_count: number;
  lessons_published: number;
};

/** Visão lesson_catalog: aula ativa pronta para o catálogo (uma consulta). */
export type LessonCatalogItem = Omit<Lesson, "meeting_url" | "is_active" | "updated_at"> & {
  mentor_name: string;
  mentor_avatar_url: string | null;
  mentor_level: AccountLevel;
  mentor_avg_rating: number;
  mentor_review_count: number;
  category_slug: string;
  category_name: string;
  category_icon: string;
  next_slot_at: string | null;
  open_slots: number;
};

/** Visão conversation_list: conversa com a outra pessoa, última mensagem e não lidas. */
export type ConversationListItem = {
  id: string;
  last_message_at: string;
  created_at: string;
  other_id: string;
  other_name: string;
  other_avatar_url: string | null;
  last_body: string | null;
  last_sender_id: string | null;
  last_created_at: string | null;
  unread: number;
};

export type Database = {
  public: {
    Tables: {
      profiles: Table<Profile, "id", "full_name" | "avatar_url" | "course" | "institution" | "city" | "bio" | "onboarded">;
      categories: Table<Category, "id" | "slug" | "name" | "icon">;
      user_skills: Table<UserSkill, "user_id" | "kind" | "name", "category_id">;
      lessons: Table<
        Lesson,
        "mentor_id" | "title" | "category_id",
        "description" | "topics" | "level" | "duration_minutes" | "formats" | "meeting_url" | "is_active"
      >;
      lesson_slots: Table<LessonSlot, "lesson_id" | "starts_at">;
      bookings: Table<Booking, never>;
      point_transactions: Table<PointTransaction, never>;
      reviews: Omit<Table<Review, never>, "Relationships"> & {
        Relationships: [
          {
            foreignKeyName: "reviews_reviewer_id_fkey";
            columns: ["reviewer_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reviews_mentor_id_fkey";
            columns: ["mentor_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      conversations: Table<Conversation, never>;
      messages: Table<Message, "conversation_id" | "sender_id" | "body", "read_at">;
      reports: Table<Report, "reporter_id" | "reason", "reported_user_id" | "booking_id">;
      user_blocks: Table<UserBlock, "blocker_id" | "blocked_id">;
    };
    Views: {
      user_balances: { Row: { user_id: string; balance: number }; Relationships: [] };
      mentor_stats: { Row: MentorStats; Relationships: [] };
      lesson_catalog: { Row: LessonCatalogItem; Relationships: [] };
      conversation_list: { Row: ConversationListItem; Relationships: [] };
    };
    Functions: {
      book_slot: { Args: { p_slot_id: string; p_format?: LessonFormat; p_questions?: string }; Returns: string };
      cancel_booking: { Args: { p_booking_id: string }; Returns: undefined };
      confirm_booking: { Args: { p_booking_id: string }; Returns: BookingStatus };
      report_no_show: { Args: { p_booking_id: string }; Returns: BookingStatus };
      submit_review: { Args: { p_booking_id: string; p_rating: number; p_comment?: string }; Returns: string };
    };
    Enums: {
      account_level: AccountLevel;
      lesson_level: LessonLevel;
      lesson_format: LessonFormat;
      skill_kind: SkillKind;
      booking_status: BookingStatus;
      point_kind: PointKind;
    };
    CompositeTypes: Record<string, never>;
  };
};
