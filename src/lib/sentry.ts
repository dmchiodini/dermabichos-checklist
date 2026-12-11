// Endereço público do projeto no Sentry (não é segredo: também vai para o navegador)
export const SENTRY_DSN =
  process.env.NEXT_PUBLIC_SENTRY_DSN ||
  'https://49797c3fbf3c05880a0798a9aea03614@o4512580856578048.ingest.us.sentry.io/4512580862541824'

// Opções comuns ao servidor e ao navegador
export const sentryOptions = {
  dsn: SENTRY_DSN,
  // Só envia erros do sistema no ar, não do ambiente de desenvolvimento
  enabled: process.env.NODE_ENV === 'production',
  // As fichas têm dados de tutores: não enviar IP, cookies nem dados pessoais
  sendDefaultPii: false,
  // Apenas erros, sem medição de desempenho
  tracesSampleRate: 0,
}
