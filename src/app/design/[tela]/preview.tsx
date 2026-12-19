"use client";

import { useState } from "react";
import { BottomNav, SideNav } from "@/components/ui";
import {
  BookingScreen,
  ChatListScreen,
  ChatThreadScreen,
  ClassDetailScreen,
  HomeScreen,
  LoginScreen,
  ProfileScreen,
  SearchScreen,
  type LoginStatus,
  type MessageVM,
} from "@/components/screens";
import * as mock from "@/components/screens/mock-data";
import { BookingsScreen } from "@/components/screens/bookings-screen";
import { LessonFormScreen } from "@/components/screens/lesson-form-screen";
import { mockBookings } from "@/components/screens/mock-bookings";
import { OnboardingScreen } from "@/components/screens/onboarding-screen";
import { ProfileEditScreen } from "@/components/screens/profile-edit-screen";
import { SlotsScreen } from "@/components/screens/slots-screen";

/** Renderiza cada tela com dados de exemplo para revisão visual. */
export function Preview({ tela }: { tela: string }) {
  const [loginStatus, setLoginStatus] = useState<LoginStatus>("idle");
  const [confirmed, setConfirmed] = useState(false);
  const [messages, setMessages] = useState<MessageVM[]>(mock.mockMessages);

  const screen = render();
  const withNav = !["entrar", "boas-vindas"].includes(tela);
  if (!withNav) return screen;
  const detail = ["aula", "aula-sem-pontos", "agendar", "conversa"].includes(
    tela,
  );
  return (
    <div className="min-h-dvh bg-surface md:pl-20 lg:pl-64">
      <SideNav unreadChats={3} />
      {screen}
      {!detail && <BottomNav unreadChats={3} />}
    </div>
  );

  function render() {
    switch (tela) {
      case "entrar":
        return (
          <LoginScreen
            status={loginStatus}
            onEmail={() => {
              setLoginStatus("sending");
              setTimeout(() => setLoginStatus("sent"), 800);
            }}
          />
        );
      case "inicio":
        return (
          <>
            <HomeScreen
              user={mock.mockUser}
              categories={mock.mockCategories}
              recommended={mock.mockClasses}
              instructors={mock.mockInstructors}
              nextBooking={mock.mockNextBooking}
            />
          </>
        );
      case "buscar":
        return (
          <>
            <SearchScreen
              classes={mock.mockClasses}
              instructors={mock.mockInstructors}
              categories={mock.mockCategories}
            />
          </>
        );
      case "aula":
        return (
          <ClassDetailScreen
            cls={mock.mockClasses[0]}
            balance={mock.mockUser.points}
            reviews={mock.mockReviews}
            bookHref="/design/agendar"
          />
        );
      case "aula-sem-pontos":
        return (
          <ClassDetailScreen
            cls={mock.mockClasses[2]}
            balance={20}
            reviews={[]}
            bookHref="/design/agendar"
          />
        );
      case "agendar":
        return (
          <BookingScreen
            cls={mock.mockClasses[0]}
            slotsFor={() =>
              mock.mockSlots.map((time) => ({
                time,
                available: !mock.mockUnavailable.includes(time),
              }))
            }
            onConfirm={() => setConfirmed(true)}
            confirmed={confirmed}
          />
        );
      case "chat":
        return (
          <>
            <ChatListScreen conversations={mock.mockConversations} />
          </>
        );
      case "conversa":
        return (
          <ChatThreadScreen
            contact={mock.mockConversations[0].with}
            messages={messages}
            onSend={(text) =>
              setMessages((m) => [
                ...m,
                { id: String(m.length + 1), mine: true, text, at: "agora" },
              ])
            }
          />
        );
      case "perfil":
        return (
          <>
            <ProfileScreen
              user={mock.mockUser}
              stats={{ taught: 12, learned: 8, rating: 4.7 }}
              teaches={mock.mockTeaches}
              learns={mock.mockLearns}
              history={mock.mockHistory}
            />
          </>
        );
      case "boas-vindas":
        return (
          <OnboardingScreen
            initialName={mock.mockUser.name}
            categories={mock.mockCategories.map((c, i) => ({ id: i + 1, name: c.name, emoji: c.emoji }))}
          />
        );
      case "agendamentos":
        return <BookingsScreen bookings={mockBookings} />;
      case "editar-perfil":
        return (
          <ProfileEditScreen
            initial={{ fullName: mock.mockUser.name, course: "Design", institution: "FASEC", city: "São Paulo", bio: "" }}
            skills={[
              ...mock.mockTeaches.map((s) => ({ ...s, kind: "ensina" as const })),
              ...mock.mockLearns.map((s) => ({ ...s, kind: "aprende" as const })),
            ]}
          />
        );
      case "nova-aula":
        return (
          <LessonFormScreen
            categories={mock.mockCategories.map((c, i) => ({ id: i + 1, name: c.name, emoji: c.emoji }))}
            allowedLevels={["basica"]}
          />
        );
      case "horarios":
        return (
          <SlotsScreen
            lessonTitle={mock.mockClasses[0].title}
            lessonHref="/design"
            slots={[1, 2, 5].map((d) => ({ id: String(d), startsAt: new Date(Date.UTC(2027, 0, d, 22)).toISOString() }))}
          />
        );
      default:
        return <p className="p-6">Tela não encontrada.</p>;
    }
  }
}
