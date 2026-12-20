import { env } from "./env";

type MailpitList = { messages: { ID: string; To: { Address: string }[] }[] };

/**
 * Espera chegar na caixa local do Supabase (Mailpit) o e-mail de login enviado para `email`
 * e devolve o link de acesso que está nele.
 */
export async function waitForLoginLink(email: string, timeoutMs = 15_000): Promise<string> {
  const base = env.mailpitUrl();
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const res = await fetch(`${base}/api/v1/search?query=${encodeURIComponent(`to:"${email}"`)}`);
    if (res.ok) {
      const list = (await res.json()) as MailpitList;
      const message = list.messages?.[0];
      if (message) {
        const full = (await (await fetch(`${base}/api/v1/message/${message.ID}`)).json()) as { HTML: string; Text: string };
        const body = `${full.HTML ?? ""}\n${full.Text ?? ""}`;
        const match = body.match(/https?:\/\/[^"'\s<>]+\/auth\/v1\/verify\?[^"'\s<>]+/);
        if (match) return match[0].replaceAll("&amp;", "&");
      }
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`Nenhum e-mail de login chegou para ${email} em ${timeoutMs} ms`);
}
