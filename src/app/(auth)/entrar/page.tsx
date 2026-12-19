import { LoginForm } from "./login-form";

export const metadata = { title: "Entrar" };

export default async function Page({ searchParams }: PageProps<"/entrar">) {
  const params = await searchParams;
  const next = typeof params.next === "string" && params.next.startsWith("/") ? params.next : "/inicio";
  const linkError = params.erro === "link-invalido";

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-center gap-6 p-6">
      <header>
        <h1 className="text-3xl font-bold">SkillSwap</h1>
        <p className="opacity-70">Aprenda. Ensine. Cresça juntos.</p>
        <p className="mt-2 text-sm">Ganhe 100 pontos ao criar sua conta.</p>
      </header>
      {linkError && <p role="alert" className="text-sm text-red-600">O link expirou ou é inválido. Peça um novo.</p>}
      <LoginForm next={next} />
    </main>
  );
}
