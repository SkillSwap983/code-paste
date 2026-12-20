/** Variáveis do Supabase local, exportadas por scripts/e2e-local.sh ou pelo CI. */
function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Defina ${name} (rode os testes com npm run e2e:local)`);
  return value;
}

export const env = {
  supabaseUrl: () => required("NEXT_PUBLIC_SUPABASE_URL"),
  publishableKey: () => required("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"),
  /** Chave secreta do Supabase LOCAL, só para preparar dados de teste. */
  secretKey: () => required("SUPABASE_SECRET_KEY"),
  mailpitUrl: () => process.env.MAILPIT_URL ?? "http://127.0.0.1:54324",
};

/** E-mail único por teste, para os testes rodarem em paralelo sem conflito. */
export function uniqueEmail(prefix: string): string {
  return `${prefix}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}@teste.skillswap.dev`;
}
