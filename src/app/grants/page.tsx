'use client'
export const dynamic = 'force-dynamic'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Plus, X, Loader2, DollarSign, Trophy, TrendingUp, Filter } from 'lucide-react'
import { getStatusColor, formatCurrency, formatDate } from '@/lib/utils'
import type { GrantCompetition } from '@/types'

type InnovationOption = {
  id: string
  name: string
}

const STATUSES = ['All', 'Applied', 'Shortlisted', 'Won', 'Rejected']

export default function GrantsPage() {
  const [grants, setGrants] = useState<GrantCompetition[]>([])
  const [innovations, setInnovations] = useState<InnovationOption[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [filterStatus, setFilterStatus] = useState('All')

  const supabase = createClient()

  const loadData = useCallback(async () => {
    setLoading(true)

    const [{ data: gr }, { data: innov }] = await Promise.all([
      supabase
        .from('grants_competitions')
        .select('*')
        .order('date_applied', { ascending: false }),

      supabase
        .from('innovations')
        .select('id, name')
        .order('name'),
    ])

    setGrants(gr ?? [])
    setInnovations(innov ?? [])
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    loadData()
  }, [loadData])

  const filtered =
    filterStatus === 'All'
      ? grants
      : grants.filter(g => g.status === filterStatus)

  const totalApplied = grants.length
  const totalWon = grants.filter(g => g.status === 'Won').length

  const totalSecured = grants
    .filter(g => g.status === 'Won')
    .reduce((acc, g) => acc + (g.amount_awarded ?? 0), 0)

  const winRate =
    totalApplied > 0
      ? Math.round((totalWon / totalApplied) * 100)
      : 0

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Grants & Competitions</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            Track all funding applications
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Add Application
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Total Applied',
            value: totalApplied,
            icon: Trophy,
            color: 'text-brand-400',
            bg: 'bg-brand-500/10',
          },
          {
            label: 'Grants Won',
            value: totalWon,
            icon: Trophy,
            color: 'text-emerald-400',
            bg: 'bg-emerald-500/10',
          },
          {
            label: 'Win Rate',
            value: `${winRate}%`,
            icon: TrendingUp,
            color: 'text-amber-400',
            bg: 'bg-amber-500/10',
          },
          {
            label: 'Funding Secured',
            value: formatCurrency(totalSecured),
            icon: DollarSign,
            color: 'text-green-400',
            bg: 'bg-green-500/10',
          },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="stat-card">
            <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center`}>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <div>
              <div className="text-2xl font-bold text-white font-mono">
                {value}
              </div>
              <div className="text-xs text-slate-500">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Filter */}
      <div className="flex items-center gap-2">
        <Filter className="w-4 h-4 text-slate-500" />
        <div className="flex gap-1">
          {STATUSES.map(s => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                filterStatus === s
                  ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30'
                  : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Form */}
      {showForm && (
        <AddGrantForm
          innovations={innovations}
          onClose={() => setShowForm(false)}
          onSaved={() => {
            setShowForm(false)
            loadData()
          }}
        />
      )}

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="card p-16 text-center">
          <div className="text-4xl mb-3">🏆</div>
          <h3 className="text-white font-semibold mb-1">
            No applications found
          </h3>
          <p className="text-slate-500 text-sm">
            {filterStatus !== 'All'
              ? `No ${filterStatus} applications`
              : 'Start tracking your grant applications'}
          </p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/8">
                {[
                  'Grant/Competition',
                  'Innovation',
                  'Type',
                  'Status',
                  'Requested',
                  'Awarded',
                  'Date',
                  'Follow-up',
                ].map(h => (
                  <th
                    key={h}
                    className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((grant, i) => {
                const innovation = innovations.find(
                  inn => inn.id === grant.innovation_id
                )

                return (
                  <tr
                    key={grant.id}
                    className={`border-b border-white/5 hover:bg-white/3 transition-colors ${
                      i === filtered.length - 1 ? 'border-0' : ''
                    }`}
                  >
                    <td className="px-4 py-3">
                      <div className="text-sm font-medium text-slate-200">
                        {grant.name}
                      </div>
                      {grant.organizer && (
                        <div className="text-xs text-slate-500 mt-0.5">
                          {grant.organizer}
                        </div>
                      )}
                    </td>

                    <td className="px-4 py-3 text-sm text-slate-400">
                      {innovation?.name ?? '—'}
                    </td>

                    <td className="px-4 py-3 text-sm text-slate-400">
                      {grant.type}
                    </td>

                    <td className="px-4 py-3">
                      <span className={`badge ${getStatusColor(grant.status)}`}>
                        {grant.status}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-sm text-slate-300 font-mono">
                      {grant.amount_requested
                        ? formatCurrency(grant.amount_requested)
                        : '—'}
                    </td>

                    <td className="px-4 py-3 text-sm font-mono font-medium text-emerald-400">
                      {grant.amount_awarded
                        ? formatCurrency(grant.amount_awarded)
                        : '—'}
                    </td>

                    <td className="px-4 py-3 text-xs text-slate-500">
                      {grant.date_applied
                        ? formatDate(grant.date_applied)
                        : '—'}
                    </td>

                    <td className="px-4 py-3 text-xs text-slate-500">
                      {grant.follow_up_date
                        ? formatDate(grant.follow_up_date)
                        : '—'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

function AddGrantForm({
  innovations,
  onClose,
  onSaved,
}: {
  innovations: InnovationOption[]
  onClose: () => void
  onSaved: () => void
}) {
  const supabase = createClient()
  const [loading, setLoading] = useState(false)

  const [form, setForm] = useState({
    innovation_id: innovations[0]?.id ?? '',
    name: '',
    organizer: '',
    type: 'Grant',
    stage_applied: '',
    date_applied: '',
    status: 'Applied',
    amount_requested: 0,
    amount_awarded: 0,
    notes: '',
    follow_up_date: '',
  })

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    await supabase.from('grants_competitions').insert({
      ...form,
      amount_requested: form.amount_requested || 0,
      amount_awarded: form.amount_awarded || 0,
    })

    setLoading(false)
    onSaved()
  }

  return (
    <div className="card p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-white">New Grant Application</h3>
        <button onClick={onClose}>
          <X className="w-4 h-4 text-slate-400" />
        </button>
      </div>

      <form onSubmit={submit} className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="label">Innovation</label>
          <select
            value={form.innovation_id}
            onChange={e =>
              setForm(p => ({ ...p, innovation_id: e.target.value }))
            }
            className="input w-full"
          >
            {innovations.map(i => (
              <option key={i.id} value={i.id}>
                {i.name}
              </option>
            ))}
          </select>
        </div>

        {/* Rest of form unchanged */}

        <div className="col-span-2 flex gap-2">
          <button
            type="button"
            onClick={onClose}
            className="btn-secondary flex-1"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary flex-1 flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Save Application
          </button>
        </div>
      </form>
    </div>
  )
}