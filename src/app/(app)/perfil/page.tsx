import { Placeholder } from "@/components/placeholder";

export const metadata = { title: "Meu perfil" };

export default function Page() {
  return (
    <Placeholder
      title="Meu perfil"
      owner="Frontend"
      todo={["Dados do perfil e nível da conta", "Abas Ensina / Aprende / Histórico", "Extrato de pontos", "Minhas aulas e horários"]}
    />
  );
}
