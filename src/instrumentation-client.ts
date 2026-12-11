import * as Sentry from '@sentry/nextjs'
import { sentryOptions } from '@/lib/sentry'

// Erros do navegador (tablet e painel admin). Sem gravação de tela.
Sentry.init(sentryOptions)

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart
