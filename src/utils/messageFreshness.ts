/**
 * A IA so responde mensagens recentes. Quando o WhatsApp fica horas sem entregar e depois despeja a fila de uma
 * vez, responder tudo de uma so vez manda "boa noite" de tarde e dispara dezenas de transferencias para a equipe.
 * Mensagem mais velha que o limite continua gravada e visivel no painel, mas a IA nao responde sozinha.
 *
 * CHATBOT_MAX_MESSAGE_AGE_MINUTES: padrao 30; 0 desliga a protecao.
 */
export const DEFAULT_MAX_MESSAGE_AGE_MINUTES = 30;

export const maxMessageAgeMinutes = (): number => {
  const raw = process.env.CHATBOT_MAX_MESSAGE_AGE_MINUTES;
  if (raw === undefined || raw.trim() === '') return DEFAULT_MAX_MESSAGE_AGE_MINUTES;
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 ? value : DEFAULT_MAX_MESSAGE_AGE_MINUTES;
};

/** `messageTimestamp` do WhatsApp: segundos (numero, texto ou Long). Sem data valida, a mensagem vale como recente. */
export const isStaleMessage = (messageTimestamp: unknown, now = Date.now(), maxAgeMinutes = maxMessageAgeMinutes()) => {
  if (!maxAgeMinutes) return false;
  const raw =
    typeof messageTimestamp === 'object' && messageTimestamp !== null && 'toNumber' in messageTimestamp
      ? (messageTimestamp as { toNumber(): number }).toNumber()
      : Number(messageTimestamp);
  if (!Number.isFinite(raw) || raw <= 0) return false;
  return now - raw * 1000 > maxAgeMinutes * 60_000;
};
