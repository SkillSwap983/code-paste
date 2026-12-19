import { Placeholder } from "@/components/placeholder";

export const metadata = { title: "Agendamentos" };

export default function Page() {
  return (
    <Placeholder
      title="Agendamentos"
      owner="Frontend + Backend"
      todo={["Próximas aulas e histórico", "Confirmar aula realizada, cancelar, registrar falta", "Avaliar aula concluída"]}
    />
  );
}
