import * as Sentry from '@sentry/nextjs'
import { sentryOptions } from '@/lib/sentry'

export function register() {
  Sentry.init(sentryOptions)
}

// Erros do servidor (páginas, server actions e proxy)
export const onRequestError = Sentry.captureRequestError
