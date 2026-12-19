export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

/** false enquanto o .env.local não estiver configurado (o app mostra um aviso). */
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);
