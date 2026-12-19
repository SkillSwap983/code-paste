-- Novo status: aula encerrada automaticamente porque ninguém confirmou nem
-- registrou falta em 48h após o fim. O aprendiz recebe os pontos de volta.
-- (Fica numa migração separada porque o Postgres não deixa usar um valor novo
-- de enum na mesma transação em que ele foi criado.)
alter type public.booking_status add value if not exists 'expirada';
