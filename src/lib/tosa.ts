const CAMPOS_TOSA = ['higienica', 'maquina', 'tesoura'] as const

export const TIPOS_TOSA = [
  { value: 'higienica', label: 'Higiênica' },
  { value: 'maquina', label: 'Máquina' },
  { value: 'tesoura', label: 'Tesoura' },
  // Nenhuma das três marcada: foi só banho
  { value: 'sem', label: 'Banho sem tosa' },
] as const

export type TipoTosa = (typeof TIPOS_TOSA)[number]['value']
type Tosa = Partial<Record<(typeof CAMPOS_TOSA)[number], boolean>> | null

export function isTipoTosa(value: unknown): value is TipoTosa {
  return TIPOS_TOSA.some((tipo) => tipo.value === value)
}

export function temTipoTosa(tosa: Tosa, tipo: TipoTosa): boolean {
  if (tipo === 'sem') return !CAMPOS_TOSA.some((campo) => tosa?.[campo])
  return Boolean(tosa?.[tipo])
}

/** Texto para exibir os tipos selecionados, ex.: "Máquina, Tesoura". */
export function rotuloTosas(tipos: readonly string[]): string {
  return TIPOS_TOSA.filter((tipo) => tipos.includes(tipo.value)).map((tipo) => tipo.label).join(', ')
}

function condicaoTosa(tipo: TipoTosa): string {
  if (tipo !== 'sem') return `tosa->>${tipo}.eq.true`

  const nenhuma = CAMPOS_TOSA.map((campo) => `or(tosa->>${campo}.is.null,tosa->>${campo}.neq.true)`)
  return `and(${nenhuma.join(',')})`
}

/** Filtra uma consulta de checklists, trazendo os banhos que se encaixam em qualquer um dos tipos. */
export function filtrarPorTosa<Q extends { or(filters: string): Q }>(query: Q, tipos: TipoTosa[]): Q {
  return tipos.length ? query.or(tipos.map(condicaoTosa).join(',')) : query
}
