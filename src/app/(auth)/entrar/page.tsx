import { LoginForm } from "./login-form";

export const metadata = { title: "Entrar" };

export default async function Page({ searchParams }: PageProps<"/entrar">) {
  const params = await searchParams;
  const next = typeof params.next === "string" && params.next.startsWith("/") ? params.next : "/inicio";
  const linkError = params.erro === "link-invalido";

  return <LoginForm next={next} notice={linkError ? "O link expirou ou é inválido. Peça um novo." : undefined} />;
}
