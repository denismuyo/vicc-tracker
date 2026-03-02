'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { GrantCompetition, Innovation } from '@/types'

const STATUSES = ['all', 'draft', 'submitted', 'under_review', 'won', 'rejected']
const TYPES = ['Grant', 'Competition', 'Fellowship', 'Prize', 'Contract', 'Other']

type FormState = {
  innovation_id: string
  name: string
  organizer: string
  type: string
  status: string
  amount_requested: string
  amount_awarded: string
  date_applied: string
  follow_up_date: string
}

const defaultForm: FormState = {
  innovation_id: '',
  name: '',
  organizer: '',
  type: TYPES[0],
  status: 'draft',
  amount_requested: '',
  amount_awarded: '',
  date_applied: '',
  follow_up_date: '',
}

export default function GrantsPage() {
  const [grants, setGrants] = useState<GrantCompetition[]>([])
  const [innovations, setInnovations] = useState<Innovation[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(defaultForm)
  const [showForm, setShowForm] = useState(false)
  const [statusFilter, setStatusFilter] = useState('all')

  useEffect(() => {
    fetchAll()
  }, [])

  async function fetchAll() {
    setLoading(true)
    setError(null)

    const [grantRes, innovRes] = await Promise.all([
      supabase.from('grant_competitions').select('*').order('created_at', { ascending: false }),
      supabase.from('innovations').select('*').order('name'),
    ])

    if (grantRes.error) {
      setError(grantRes.error.message)
      setLoading(false)
      return
    }
    if (innovRes.error) {
      setError(innovRes.error.message)
      setLoading(false)
      return
    }

    setGrants(grantRes.data ?? [])
    setInnovations(innovRes.data ?? [])
    setLoading(false)
  }

  async function handleAdd() {
    if (!form.name.trim()) return
    setSubmitting(true)
    setError(null)

    const { error: err } = await supabase.from('grant_competitions').insert({
      innovation_id: form.innovation_id || null,
      name: form.name.trim(),
      organizer: form.organizer.trim() || null,
      type: form.type,
      status: form.status,
      amount_requested: form.amount_requested ? parseFloat(form.amount_requested) : null,
      amount_awarded: form.amount_awarded ? parseFloat(form.amount_awarded) : null,
      date_applied: form.date_applied || null,
      follow_up_date: form.follow_up_date || null,
    })

    if (err) {
      setError(err.message)
    } else {
      setForm(defaultForm)
      setShowForm(false)
      await fetchAll()
    }
    setSubmitting(false)
  }

  async function handleDelete(id: string) {
    const { error: err } = await supabase.from('grant_competitions').delete().eq('id', id)
    if (err) {
      setError(err.message)
    } else {
      setGrants((prev) => prev.filter((g) => g.id !== id))
    }
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const filtered =
    statusFilter === 'all' ? grants : grants.filter((g) => g.status === statusFilter)

  const totalRequested = grants.reduce((s, g) => s + (g.amount_requested ?? 0), 0)
  const totalAwarded = grants.reduce((s, g) => s + (g.amount_awarded ?? 0), 0)
  const won = grants.filter((g) => g.status === 'won').length

  const innovationMap = innovations.reduce<Record<string, string>>((acc, i) => {
    acc[i.id] = i.name
    return acc
  }, {})

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-text tracking-tight">Grants</h1>
          <p className="text-text-dim text-sm mt-1">{grants.length} application{grants.length !== 1 ? 's' : ''} tracked</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm((v) => !v)}>
          {showForm ? '✕ Cancel' : '+ New Grant'}
        </button>
      </div>

      {/* Totals */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="card">
          <p className="text-xs text-text-dim font-mono uppercase tracking-widest mb-1">Requested</p>
          <p className="text-2xl font-mono font-semibold text-text">${totalRequested.toLocaleString()}</p>
        </div>
        <div className="card">
          <p className="text-xs text-text-dim font-mono uppercase tracking-widest mb-1">Awarded</p>
          <p className="text-2xl font-mono font-semibold text-accent">${totalAwarded.toLocaleString()}</p>
        </div>
        <div className="card">
          <p className="text-xs text-text-dim font-mono uppercase tracking-widest mb-1">Won</p>
          <p className="text-2xl font-mono font-semibold text-green-400">{won}</p>
        </div>
      </div>

      {error && (
        <div className="card border-red-900 text-red-400 text-sm font-mono mb-4">
          {error}
        </div>
      )}

      {/* Inline form */}
      {showForm && (
        <div className="card mb-6 space-y-4">
          <h2 className="text-sm font-mono text-text-dim uppercase tracking-widest">New Grant Application</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-text-dim mb-1">Grant Name *</label>
              <input className="input" name="name" value={form.name} onChange={handleChange} placeholder="Grant name" />
            </div>
            <div>
              <label className="block text-xs text-text-dim mb-1">Innovation</label>
              <select className="input" name="innovation_id" value={form.innovation_id} onChange={handleChange}>
                <option value="">— Select Innovation —</option>
                {innovations.map((i) => (
                  <option key={i.id} value={i.id}>{i.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-text-dim mb-1">Organizer</label>
              <input className="input" name="organizer" value={form.organizer} onChange={handleChange} placeholder="Organizer" />
            </div>
            <div>
              <label className="block text-xs text-text-dim mb-1">Type</label>
              <select className="input" name="type" value={form.type} onChange={handleChange}>
                {TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-text-dim mb-1">Status</label>
              <select className="input" name="status" value={form.status} onChange={handleChange}>
                {STATUSES.filter((s) => s !== 'all').map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-text-dim mb-1">Amount Requested ($)</label>
              <input className="input" type="number" name="amount_requested" value={form.amount_requested} onChange={handleChange} placeholder="0" />
            </div>
            <div>
              <label className="block text-xs text-text-dim mb-1">Amount Awarded ($)</label>
              <input className="input" type="number" name="amount_awarded" value={form.amount_awarded} onChange={handleChange} placeholder="0" />
            </div>
            <div>
              <label className="block text-xs text-text-dim mb-1">Date Applied</label>
              <input className="input" type="date" name="date_applied" value={form.date_applied} onChange={handleChange} />
            </div>
            <div>
              <label className="block text-xs text-text-dim mb-1">Follow-up Date</label>
              <input className="input" type="date" name="follow_up_date" value={form.follow_up_date} onChange={handleChange} />
            </div>
          </div>
          <div className="flex gap-3">
            <button className="btn-primary" onClick={handleAdd} disabled={submitting || !form.name.trim()}>
              {submitting ? 'Saving…' : 'Save Grant'}
            </button>
            <button className="btn-ghost" onClick={() => { setShowForm(false); setForm(defaultForm) }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Status Filter */}
      <div className="flex gap-2 mb-5 flex-wrap">
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`btn text-xs font-mono ${
              statusFilter === s ? 'bg-accent text-white' : 'bg-border text-text-dim hover:text-text'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="flex items-center gap-3 text-text-dim text-sm">
          <span className="font-mono text-accent animate-pulse">◎</span> Loading…
        </div>
      ) : filtered.length === 0 ? (
        <div className="card text-text-dim text-sm">No grants matching this filter.</div>
      ) : (
        <div className="space-y-3">
          {filtered.map((grant) => (
            <div key={grant.id} className="card flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1 flex-wrap">
                  <p className="text-sm font-semibold text-text">{grant.name}</p>
                  <span className="badge bg-border text-text-dim">{grant.type}</span>
                  <span
                    className={`badge ${
                      grant.status === 'won'
                        ? 'bg-green-900/40 text-green-300'
                        : grant.status === 'submitted'
                        ? 'bg-blue-900/40 text-blue-300'
                        : grant.status === 'under_review'
                        ? 'bg-yellow-900/40 text-yellow-300'
                        : grant.status === 'rejected'
                        ? 'bg-red-900/40 text-red-300'
                        : 'bg-border text-text-dim'
                    }`}
                  >
                    {grant.status}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-text-dim font-mono flex-wrap">
                  {grant.organizer && <span>{grant.organizer}</span>}
                  {grant.innovation_id && innovationMap[grant.innovation_id] && (
                    <span>→ {innovationMap[grant.innovation_id]}</span>
                  )}
                  {grant.amount_requested != null && (
                    <span>Requested: ${grant.amount_requested.toLocaleString()}</span>
                  )}
                  {grant.amount_awarded != null && (
                    <span className="text-accent">Awarded: ${grant.amount_awarded.toLocaleString()}</span>
                  )}
                  {grant.date_applied && <span>Applied: {grant.date_applied}</span>}
                  {grant.follow_up_date && <span>Follow-up: {grant.follow_up_date}</span>}
                </div>
              </div>
              <button
                className="btn-danger text-xs flex-shrink-0"
                onClick={() => handleDelete(grant.id)}
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
