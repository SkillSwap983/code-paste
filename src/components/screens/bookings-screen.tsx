"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarDays, CalendarX2, MessageCircle, Star, Video } from "lucide-react";
import { Modal, Rating as MRating } from "@mantine/core";
import { Avatar, Badge, Button, Card, EmptyState, PointsBadge, Segmented, Textarea, TopBar } from "@/components/ui";
import type { BookingStatus, LessonFormat } from "@/types/database";
import { AppShell } from "./app-shell";

/** Um agendamento visto por quem está logado (aprendiz ou mentor). */
export interface MyBookingVM {
  id: string;
  classId: string;
  classTitle: string;
  role: "aprendiz" | "mentor";
  other: { id: string; name: string; avatarUrl?: string | null };
  startsAt: string; // ISO
  durationMin: number;
  points: number;
  format: LessonFormat;
  meetingUrl?: string | null;
  conversationId?: string | null;
  status: BookingStatus;
  confirmedByMe: boolean;
  confirmedByOther: boolean;
  /** Aprendiz já avaliou esta aula. */
  reviewed: boolean;
}

export type BookingAction = "entrar" | "cancelar" | "confirmar" | "falta" | "avaliar";

/** Minutos depois do início em que já dá para registrar falta (espelha report_no_show). */
export const NO_SHOW_AFTER_MIN = 10;

/** Quais ações cabem a este agendamento agora. Regras espelham as funções do banco. */
export function bookingActions(b: MyBookingVM, now: Date = new Date()): BookingAction[] {
  const start = new Date(b.startsAt).getTime();
  const end = start + b.durationMin * 60_000;
  const t = now.getTime();
  if (b.status === "agendada") {
    if (t < start) return ["entrar", "cancelar"];
    const actions: BookingAction[] = [];
    if (t <= end) actions.push("entrar");
    if (!b.confirmedByMe) actions.push("confirmar");
    if (t >= start + NO_SHOW_AFTER_MIN * 60_000) actions.push("falta");
    return actions;
  }
  if (b.status === "concluida" && b.role === "aprendiz" && !b.reviewed) return ["avaliar"];
  return [];
}

/** Próximas = ainda em aberto (agendada). Histórico = encerradas. */
export function isUpcoming(b: MyBookingVM) {
  return b.status === "agendada";
}

type StatusTone = "brand" | "success" | "neutral" | "points";

/** Rótulos por status. "expirada" chega com o PR #3 do banco (48 h sem confirmação, pontos voltam ao aprendiz). */
const STATUS_INFO: Record<BookingStatus | "expirada", { label: string; tone: StatusTone }> = {
  agendada: { label: "Agendada", tone: "brand" },
  concluida: { label: "Concluída", tone: "success" },
  cancelada: { label: "Cancelada", tone: "neutral" },
  faltou_aprendiz: { label: "Aprendiz faltou", tone: "points" },
  faltou_mentor: { label: "Mentor faltou", tone: "points" },
  expirada: { label: "Encerrada sem confirmação", tone: "neutral" },
};

export interface BookingsScreenProps {
  bookings: MyBookingVM[];
  /** Id do agendamento com ação em andamento (mostra carregando no botão). */
  pendingId?: string | null;
  error?: string;
  onCancel?: (id: string) => void;
  onConfirm?: (id: string) => void;
  onNoShow?: (id: string) => void;
  onReview?: (id: string, rating: number, comment: string) => void;
  now?: Date;
}

export function BookingsScreen({ bookings, pendingId, error, onCancel, onConfirm, onNoShow, onReview, now }: BookingsScreenProps) {
  const [tab, setTab] = useState<"proximas" | "historico">("proximas");
  const [reviewing, setReviewing] = useState<MyBookingVM | null>(null);
  const [asking, setAsking] = useState<{ booking: MyBookingVM; action: "cancelar" | "falta" } | null>(null);

  const upcoming = bookings.filter(isUpcoming).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const history = bookings.filter((b) => !isUpcoming(b)).sort((a, b) => b.startsAt.localeCompare(a.startsAt));
  const list = tab === "proximas" ? upcoming : history;

  return (
    <AppShell className="pb-28">
      <TopBar title="Meus agendamentos" backHref="/perfil" />
      <main className="space-y-4 px-5 pt-4">
        <Segmented
          label="Filtrar agendamentos"
          value={tab}
          onChange={setTab}
          options={[
            { value: "proximas", label: `Próximas (${upcoming.length})` },
            { value: "historico", label: "Histórico" },
          ]}
          className="w-full"
        />

        {error && (
          <p role="alert" className="rounded-2xl bg-danger/10 p-3 text-sm font-semibold text-danger">
            {error}
          </p>
        )}

        {list.length === 0 ? (
          <EmptyState
            icon={tab === "proximas" ? <CalendarDays className="size-8" /> : <CalendarX2 className="size-8" />}
            title={tab === "proximas" ? "Nenhuma aula marcada" : "Nada no histórico ainda"}
            text={tab === "proximas" ? "Encontre alguém para aprender e use seus pontos." : "Suas aulas concluídas aparecem aqui."}
            action={
              tab === "proximas" ? (
                <Link href="/buscar" className="bg-cta shadow-cta inline-flex h-11 items-center rounded-2xl px-5 font-bold text-white">
                  Buscar aulas
                </Link>
              ) : undefined
            }
          />
        ) : (
          <ul className="space-y-3">
            {list.map((b) => (
              <li key={b.id}>
                <BookingCard
                  booking={b}
                  actions={bookingActions(b, now)}
                  pending={pendingId === b.id}
                  onAction={(action) => {
                    if (action === "confirmar") onConfirm?.(b.id);
                    else if (action === "avaliar") setReviewing(b);
                    else if (action === "cancelar" || action === "falta") setAsking({ booking: b, action });
                  }}
                />
              </li>
            ))}
          </ul>
        )}
      </main>

      <Modal
        opened={!!asking}
        onClose={() => setAsking(null)}
        centered
        radius="lg"
        title={asking?.action === "cancelar" ? "Cancelar aula?" : "Registrar falta?"}
      >
        {asking && (
          <div className="space-y-4">
            <p className="text-sm text-muted">
              {asking.action === "cancelar"
                ? asking.booking.role === "aprendiz"
                  ? `Os ${asking.booking.points} pontos voltam para você e o horário fica livre.`
                  : `Os ${asking.booking.points} pontos voltam para ${asking.booking.other.name} e o horário fica livre.`
                : `Use só se ${asking.booking.other.name} não apareceu. ${
                    asking.booking.role === "mentor" ? "Você recebe os pontos." : "Seus pontos voltam para você."
                  }`}
            </p>
            <div className="flex gap-3">
              <Button variant="outline" fullWidth onClick={() => setAsking(null)}>
                Voltar
              </Button>
              <Button
                variant="danger"
                fullWidth
                onClick={() => {
                  if (asking.action === "cancelar") onCancel?.(asking.booking.id);
                  else onNoShow?.(asking.booking.id);
                  setAsking(null);
                }}
              >
                {asking.action === "cancelar" ? "Cancelar aula" : "Registrar falta"}
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <ReviewModal
        booking={reviewing}
        onClose={() => setReviewing(null)}
        onSubmit={(rating, comment) => {
          if (reviewing) onReview?.(reviewing.id, rating, comment);
          setReviewing(null);
        }}
      />
    </AppShell>
  );
}

function BookingCard({
  booking: b,
  actions,
  pending,
  onAction,
}: {
  booking: MyBookingVM;
  actions: BookingAction[];
  pending: boolean;
  onAction: (a: BookingAction) => void;
}) {
  const start = new Date(b.startsAt);
  const day = start.toLocaleDateString("pt-BR", { weekday: "short", day: "numeric", month: "short" });
  const time = start.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const status = STATUS_INFO[b.status] ?? { label: b.status, tone: "neutral" as const };
  const joinHref = b.format === "videochamada" ? b.meetingUrl : b.conversationId ? `/chat/${b.conversationId}` : null;

  return (
    <Card className="space-y-3 p-4">
      <div className="flex items-start gap-3">
        <Avatar name={b.other.name} src={b.other.avatarUrl} size="md" />
        <div className="min-w-0 flex-1">
          <Link href={`/aulas/${b.classId}`} className="block truncate font-extrabold hover:underline">
            {b.classTitle}
          </Link>
          <p className="truncate text-sm text-muted">
            {b.role === "aprendiz" ? "com" : "para"} {b.other.name}
          </p>
        </div>
        <Badge tone={status.tone}>{status.label}</Badge>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
        <span className="inline-flex items-center gap-1.5">
          <CalendarDays aria-hidden className="size-4" />
          {day} · {time} · {b.durationMin} min
        </span>
        <span className="inline-flex items-center gap-1.5">
          {b.format === "videochamada" ? <Video aria-hidden className="size-4" /> : <MessageCircle aria-hidden className="size-4" />}
          {b.format === "videochamada" ? "Videochamada" : "Chat"}
        </span>
        <PointsBadge points={b.points} sign={b.role === "mentor" ? "+" : "-"} />
      </div>

      {b.status === "agendada" && (b.confirmedByMe || b.confirmedByOther) && (
        <p className="text-xs text-muted">
          {b.confirmedByMe ? `Você confirmou. Falta ${b.other.name} confirmar.` : `${b.other.name} já confirmou que a aula aconteceu.`}
        </p>
      )}

      {actions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {actions.includes("entrar") &&
            (joinHref ? (
              <a
                href={joinHref}
                target={b.format === "videochamada" ? "_blank" : undefined}
                rel="noreferrer"
                className="bg-cta shadow-cta inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-sm font-bold text-white"
              >
                {b.format === "videochamada" ? <Video aria-hidden className="size-4" /> : <MessageCircle aria-hidden className="size-4" />}
                Entrar na aula
              </a>
            ) : (
              <span className="text-xs text-muted">O link da aula aparece aqui quando o mentor cadastrar.</span>
            ))}
          {actions.includes("confirmar") && (
            <Button size="sm" loading={pending} onClick={() => onAction("confirmar")}>
              A aula aconteceu
            </Button>
          )}
          {actions.includes("avaliar") && (
            <Button size="sm" loading={pending} onClick={() => onAction("avaliar")}>
              <Star aria-hidden className="size-4" /> Avaliar
            </Button>
          )}
          {actions.includes("falta") && (
            <Button size="sm" variant="ghost" disabled={pending} onClick={() => onAction("falta")}>
              Registrar falta
            </Button>
          )}
          {actions.includes("cancelar") && (
            <Button size="sm" variant="ghost" disabled={pending} onClick={() => onAction("cancelar")}>
              Cancelar
            </Button>
          )}
        </div>
      )}
    </Card>
  );
}

function ReviewModal({
  booking,
  onClose,
  onSubmit,
}: {
  booking: MyBookingVM | null;
  onClose: () => void;
  onSubmit: (rating: number, comment: string) => void;
}) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  return (
    <Modal opened={!!booking} onClose={onClose} centered radius="lg" title="Como foi a aula?">
      {booking && (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (rating > 0) onSubmit(rating, comment.trim());
            setRating(0);
            setComment("");
          }}
        >
          <p className="text-sm text-muted">
            {booking.classTitle} com {booking.other.name}
          </p>
          <fieldset>
            <legend className="mb-2 text-xs font-semibold tracking-wide text-muted uppercase">Sua nota</legend>
            <MRating value={rating} onChange={setRating} size="xl" color="#f5a524" aria-label="Nota de 1 a 5" />
          </fieldset>
          <Textarea
            label="Comentário (opcional)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={500}
            placeholder="O que você mais gostou?"
          />
          <Button type="submit" fullWidth disabled={rating === 0}>
            Enviar avaliação
          </Button>
        </form>
      )}
    </Modal>
  );
}
