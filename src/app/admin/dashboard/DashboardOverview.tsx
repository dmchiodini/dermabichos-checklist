'use client'

import React, { useState, useEffect } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { FuncionarioAdmin } from '@/types/database.types'
import { DatePicker } from '@/components/date-picker'
import { Label } from '@/components/ui/label'
import { addDays, format } from 'date-fns'
import { getDashboardStats, DashboardStats } from '@/app/actions/dashboard'
import { startOfLocalDay, todayLocalISODate } from '@/lib/dates'
import { rotuloTosas, TIPOS_TOSA } from '@/lib/tosa'

// Cores da identidade (mesmos valores de globals.css)
const BRAND = {
  ceu: '#79b7de',
  ceuDeep: '#2b6a92',
  rosa: '#cd8da7',
  tinta: '#1b3244',
  muted: '#5b7286',
  border: '#dbe7f0',
}
const tooltipStyle = { borderRadius: '12px', border: `1px solid ${BRAND.border}`, boxShadow: '0 8px 24px -12px rgb(27 50 68 / 0.25)' }
import { BarChart3, Bath, ClipboardCheck, Dog } from 'lucide-react'

// O gráfico mostra no máximo um ano, dia a dia
const MAX_RANGE_DAYS = 365
const shiftDays = (date: string, days: number) => format(addDays(startOfLocalDay(date), days), 'yyyy-MM-dd')

export default function DashboardOverview({ funcionarios }: { funcionarios: FuncionarioAdmin[] }) {
  const [funcionarioId, setFuncionarioId] = useState('todos')
  const opcoesFuncionario = [
    { value: 'todos', label: 'Toda a equipe' },
    ...funcionarios.filter((f) => f.role === 'operacional').map((f) => ({ value: f.id, label: f.nome })),
  ]
  // Vazio significa todas as tosas
  const [tosas, setTosas] = useState<string[]>([])
  // Sempre abre no dia atual
  const today = todayLocalISODate()
  const [period, setPeriod] = useState({ start: today, end: today })

  // Se uma data ultrapassar a outra (ou o limite de um ano), a outra acompanha
  const changeStart = (start: string) => setPeriod(({ end }) => {
    const limit = shiftDays(start, MAX_RANGE_DAYS)
    return { start, end: end < start ? start : end > limit ? limit : end }
  })
  const changeEnd = (end: string) => setPeriod(({ start }) => {
    const limit = shiftDays(end, -MAX_RANGE_DAYS)
    return { end, start: start > end ? end : start < limit ? limit : start }
  })
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Ignora a resposta de um período que já foi trocado
    let outdated = false

    async function loadData() {
      setLoading(true)
      try {
        const statsData = await getDashboardStats(
          period.start,
          period.end,
          funcionarioId === 'todos' ? undefined : funcionarioId,
          tosas
        )
        if (!outdated) setStats(statsData)
      } catch (error) {
        console.error('Erro ao carregar estatísticas:', error)
      } finally {
        if (!outdated) setLoading(false)
      }
    }

    loadData()
    return () => { outdated = true }
  }, [period, funcionarioId, tosas])

  if (!stats && loading) {
    return <div className="py-20 flex justify-center"><div className="size-12 animate-spin rounded-full border-4 border-ceu border-t-transparent" /></div>
  }

  // Abre a aba Checklists com o mesmo período e funcionário
  const listaHref = (status: string) => {
    const params = new URLSearchParams({ tab: 'checklists', startDate: period.start, endDate: period.end, status })
    if (funcionarioId !== 'todos') params.set('funcionario', funcionarioId)
    if (tosas.length) params.set('tosa', tosas.join(','))
    return `/admin/dashboard?${params.toString()}`
  }

  const statusData = [
    { name: 'Finalizados', value: stats?.finalizados || 0 },
    { name: 'Em andamento', value: stats?.abertos || 0 }
  ]

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-border bg-white p-4 sm:p-5 shadow-sm flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <h2 className="text-xl font-bold text-foreground">Visão Geral</h2>
          <p className="text-sm text-muted-foreground">Estatísticas e métricas do sistema</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 items-start lg:w-3/4 lg:max-w-4xl">
          <div className="space-y-1.5">
            <Label htmlFor="visao-funcionario" className="text-sm font-semibold text-muted-foreground">Funcionário</Label>
            <Select items={opcoesFuncionario} value={funcionarioId} onValueChange={(val) => setFuncionarioId(val || 'todos')}>
              <SelectTrigger id="visao-funcionario" className="h-11 sm:h-12 data-[size=default]:h-11 sm:data-[size=default]:h-12 w-full bg-muted/20 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {opcoesFuncionario.map((o) => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="visao-tosa" className="text-sm font-semibold text-muted-foreground">Tipo de tosa</Label>
            <Select multiple value={tosas} onValueChange={(val) => setTosas(val ?? [])}>
              <SelectTrigger id="visao-tosa" className="h-11 sm:h-12 data-[size=default]:h-11 sm:data-[size=default]:h-12 w-full bg-muted/20 text-sm">
                <SelectValue>
                  {(selecionadas: string[]) => rotuloTosas(selecionadas ?? []) || 'Todas as tosas'}
                </SelectValue>
              </SelectTrigger>
              <SelectContent alignItemWithTrigger={false}>
                {TIPOS_TOSA.map((o) => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
                {tosas.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setTosas([])}
                    className="w-full border-t border-border py-3 text-sm font-semibold text-ceu-deep hover:bg-accent"
                  >
                    Limpar seleção
                  </button>
                )}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="visao-inicio" className="text-sm font-semibold text-muted-foreground">Data início</Label>
            <DatePicker id="visao-inicio" value={period.start} onChange={changeStart} max={today} className="h-11 sm:h-12 bg-muted/20 text-sm" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="visao-fim" className="text-sm font-semibold text-muted-foreground">Data fim</Label>
            <DatePicker id="visao-fim" value={period.end} onChange={changeEnd} max={today} className="h-11 sm:h-12 bg-muted/20 text-sm" />
          </div>
        </div>
      </div>

      {loading && <div className="h-1 bg-ceu/20 w-full rounded-full overflow-hidden"><div className="h-full bg-ceu w-1/2 animate-pulse" /></div>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="rounded-2xl border-none shadow-sm bg-white overflow-hidden relative">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Bath className="size-16" />
          </div>
          <CardHeader className="pb-2">
            <CardDescription className="font-semibold text-muted-foreground">Total de Banhos</CardDescription>
            <CardTitle className="text-4xl text-ceu-deep">{stats?.total || 0}</CardTitle>
          </CardHeader>
        </Card>
        
        <Card className="rounded-2xl border-none shadow-sm bg-white overflow-hidden relative">
          <div className="absolute top-0 right-0 p-4 opacity-10 text-green-600">
            <ClipboardCheck className="size-16" />
          </div>
          <CardHeader className="pb-2">
            <CardDescription className="font-semibold text-muted-foreground">Finalizados</CardDescription>
            <CardTitle className="text-4xl text-green-600">{stats?.finalizados || 0}</CardTitle>
          </CardHeader>
        </Card>

        <Card className="rounded-2xl border-none shadow-sm bg-white overflow-hidden relative">
          <div className="absolute top-0 right-0 p-4 opacity-10 text-amber-500">
            <BarChart3 className="size-16" />
          </div>
          <CardHeader className="pb-2">
            <CardDescription className="font-semibold text-muted-foreground">Em andamento</CardDescription>
            <CardTitle className="text-4xl text-amber-500">{stats?.abertos || 0}</CardTitle>
          </CardHeader>
        </Card>

        <Card className="rounded-2xl border-none shadow-sm bg-white overflow-hidden relative">
          <div className="absolute top-0 right-0 p-4 opacity-10 text-rosa">
            <Dog className="size-16" />
          </div>
          <CardHeader className="pb-2">
            <CardDescription className="font-semibold text-muted-foreground">Canina vs Felina</CardDescription>
            <div className="flex items-end gap-2 mt-1">
              <span className="text-2xl font-bold text-foreground">{stats?.canina || 0}</span>
              <span className="text-sm text-muted-foreground mb-1">Cães</span>
              <span className="text-muted-foreground/30 mx-1">|</span>
              <span className="text-2xl font-bold text-foreground">{stats?.felina || 0}</span>
              <span className="text-sm text-muted-foreground mb-1">Gatos</span>
            </div>
          </CardHeader>
        </Card>
      </div>

      {/* Volume de Banhos ocupando a largura total */}
      <Card className="rounded-2xl border-none shadow-sm bg-white">
        <CardHeader>
          <CardTitle>Volume de Banhos</CardTitle>
          <CardDescription>Quantidade de checklists ao longo do período selecionado</CardDescription>
        </CardHeader>
        <CardContent className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats?.volumeDiario} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={BRAND.border} />
              <XAxis dataKey="dia" axisLine={false} tickLine={false} tick={{fill: BRAND.muted, fontSize: 12}} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: BRAND.muted, fontSize: 12}} allowDecimals={false} />
              <Tooltip
                cursor={{ fill: 'rgb(121 183 222 / 0.12)' }}
                contentStyle={tooltipStyle}
              />
              <Bar dataKey="total" name="Banhos" fill={BRAND.ceuDeep} radius={[6, 6, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border-none shadow-sm bg-white">
        <CardHeader>
          <CardTitle>Tipos de Tosa</CardTitle>
          <CardDescription>Banhos por tipo de tosa no período, incluindo os banhos sem tosa. Um banho pode ter mais de um tipo.</CardDescription>
        </CardHeader>
        <CardContent className="h-[260px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats?.porTosa} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={BRAND.border} />
              <XAxis dataKey="tipo" axisLine={false} tickLine={false} tick={{fill: BRAND.tinta, fontWeight: 600}} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: BRAND.muted, fontSize: 12}} allowDecimals={false} />
              <Tooltip cursor={{ fill: 'rgb(121 183 222 / 0.12)' }} contentStyle={tooltipStyle} />
              <Bar dataKey="total" name="Banhos" fill={BRAND.ceu} radius={[6, 6, 0, 0]} maxBarSize={72} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Ranking de Funcionários e Status lado a lado */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="rounded-2xl border-none shadow-sm bg-white">
          <CardHeader>
            <CardTitle>Ranking de Funcionários (Operacional)</CardTitle>
            <CardDescription>Quantidade de banhos finalizados por funcionário</CardDescription>
          </CardHeader>
          <CardContent className="h-[350px]">
            {stats && stats.porFuncionario.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.porFuncionario} layout="vertical" margin={{top: 5, right: 30, left: 20, bottom: 5}}>
                  <CartesianGrid strokeDasharray="3 3" vertical={true} horizontal={false} stroke={BRAND.border} />
                  <XAxis type="number" axisLine={false} tickLine={false} tick={{fill: BRAND.muted}} allowDecimals={false} />
                  <YAxis dataKey="nome" type="category" axisLine={false} tickLine={false} tick={{fill: BRAND.tinta, fontWeight: 600}} width={120} />
                  <Tooltip
                    cursor={{ fill: 'rgb(205 141 167 / 0.12)' }}
                    contentStyle={tooltipStyle}
                  />
                  <Bar dataKey="finalizados" name="Finalizados" fill={BRAND.rosa} radius={[0, 6, 6, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
               <div className="h-full flex items-center justify-center text-muted-foreground">Nenhum funcionário operacional realizou banhos neste período.</div>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-none shadow-sm bg-white">
          <CardHeader>
            <CardTitle>Status</CardTitle>
            <CardDescription>Proporção de concluídos</CardDescription>
          </CardHeader>
          <CardContent className="h-[350px] flex flex-col items-center justify-center">
            {stats && stats.total > 0 ? (
              <>
                <div className="w-full h-[260px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={65}
                        outerRadius={95}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        <Cell fill="#16a34a" /> {/* Green */}
                        <Cell fill="#f59e0b" /> {/* Amber */}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex items-center justify-center gap-2 text-sm font-semibold mt-2">
                  <Link href={listaHref('Finalizado')} className="flex min-h-10 items-center gap-2 rounded-xl px-3 text-green-700 underline-offset-4 hover:bg-muted hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                    <span className="size-3 rounded-full bg-green-600 inline-block" />
                    <span>Finalizados ({stats.finalizados})</span>
                  </Link>
                  <Link href={listaHref('andamento')} className="flex min-h-10 items-center gap-2 rounded-xl px-3 text-amber-700 underline-offset-4 hover:bg-muted hover:underline focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                    <span className="size-3 rounded-full bg-amber-500 inline-block" />
                    <span>Em andamento ({stats.abertos})</span>
                  </Link>
                </div>
              </>
            ) : (
              <div className="text-muted-foreground text-center">Sem dados no período</div>
            )}
          </CardContent>
        </Card>
      </div>

    </div>
  )
}
