'use client'

import { useEffect } from 'react'
import * as Sentry from '@sentry/nextjs'

// Última barreira: erro que derrubou a página inteira
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    Sentry.captureException(error)
  }, [error])

  return (
    <html lang="pt-BR">
      <body style={{ fontFamily: 'system-ui, sans-serif', display: 'grid', placeItems: 'center', minHeight: '100vh', margin: 0, padding: 24, textAlign: 'center' }}>
        <div>
          <h1 style={{ fontSize: 22, marginBottom: 8 }}>Algo deu errado</h1>
          <p style={{ color: '#5b7286', marginBottom: 20 }}>O erro foi registrado. Tente novamente.</p>
          <button type="button" onClick={reset} style={{ height: 48, padding: '0 24px', borderRadius: 12, border: 'none', background: '#2b6a92', color: '#fff', fontSize: 16, fontWeight: 600 }}>
            Tentar novamente
          </button>
        </div>
      </body>
    </html>
  )
}
