import { z } from "zod";

export const MESSAGE_MAX = 2000;

export const sendMessageSchema = z.object({
  conversationId: z.uuid("Conversa inválida."),
  body: z.string().trim().min(1, "Escreva uma mensagem.").max(MESSAGE_MAX, `Use no máximo ${MESSAGE_MAX} caracteres.`),
});
export type SendMessageInput = z.input<typeof sendMessageSchema>;
