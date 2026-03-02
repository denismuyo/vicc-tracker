'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Innovation } from '@/types'

const STAGES = ['Idea', 'Research', 'Prototype', 'Testing', 'Launch', 'Live']
const CATEGORIES = ['Product', 'Process', 'Service', 'Technology', 'Business Model', 'Other']
const LAYERS = ['Core', 'Platform', 'Application', 'Interface', 'Other']

type FormState = {
  name: string
  category: string
  layer: string
  stage: string
  completion_percent: string
  priority_score: string
  problem_statement: string
  vision: string
}

const defaultForm: FormState = {
  name: '',
  category: CATEGORIES[0],
  layer: LAYERS[0],
  stage: STAGES[0],
  completion_percent: '0',
  priority_score: '5',
  problem_statement: '',
  vision: '',
}

export default function InnovationsPage() {
  const [innovations, setInnovations] = useState<Innovation[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(defaultForm)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    fetchInnovations()
  }, [])

  async function fetchInnovations() {
    setLoading(true)
    const { data, error: err } = await supabase
      .from('innovations')
      .select('*')
      .order('created_at', { ascending: false })

    if (err) {
      setError(err.message)
    } else {
      setInnovations(data ?? [])
    }
    setLoading(false)
  }

  async function handleAdd() {
    if (!form.name.trim()) return
    setSubmitting(true)
    setError(null)

    const { error: err } = await supabase.from('innovations').insert({
      name: form.name.trim(),
      category: form.category,
      layer: form.layer,
      stage: form.stage,
      completion_percent: parseInt(form.completion_percent, 10),
      priority_score: parseInt(form.priority_score, 10),
      problem_statement: form.problem_statement.trim() || null,
      vision: form.vision.trim() || null,
    })

    if (err) {
      setError(err.message)
    } else {
      setForm(defaultForm)
      setShowForm(false)
      await fetchInnovations()
    }
    setSubmitting(false)
  }

  async function handleDelete(id: string) {
    const { error: err } = await supabase.from('innovations').delete().eq('id', id)
    if (err) {
      setError(err.message)
    } else {
      setInnovations((prev) => prev.filter((i) => i.id !== id))
    }
  }

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-text tracking-tight">Innovations</h1>
          <p className="text-text-dim text-sm mt-1">{innovations.length} innovation{innovations.length !== 1 ? 's' : ''} tracked</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm((v) => !v)}>
          {showForm ? '✕ Cancel' : '+ New Innovation'}
        </button>
      </div>

      {error && (
        <div className="card border-red-900 text-red-400 text-sm font-mono mb-4">
          {error}
        </div>
      )}

      {/* Inline form */}
      {showForm && (
        <div className="card mb-6 space-y-4">
          <h2 className="text-sm font-mono text-text-dim uppercase tracking-widest">New Innovation</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-text-dim mb-1">Name *</label>
              <input
                className="input"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Innovation name"
              />
            </div>
            <div>
              <label className="block text-xs text-text-dim mb-1">Category</label>
              <select className="input" name="category" value={form.category} onChange={handleChange}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-text-dim mb-1">Layer</label>
              <select className="input" name="layer" value={form.layer} onChange={handleChange}>
                {LAYERS.map((l) => <option key={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-text-dim mb-1">Stage</label>
              <select className="input" name="stage" value={form.stage} onChange={handleChange}>
                {STAGES.map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-xs text-text-dim mb-1">Completion % (0–100)</label>
              <input
                className="input"
                type="number"
                name="completion_percent"
                min={0}
                max={100}
                value={form.completion_percent}
                onChange={handleChange}
              />
            </div>
            <div>
              <label className="block text-xs text-text-dim mb-1">Priority Score (1–10)</label>
              <input
                className="input"
                type="number"
                name="priority_score"
                min={1}
                max={10}
                value={form.priority_score}
                onChange={handleChange}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs text-text-dim mb-1">Problem Statement</label>
              <textarea
                className="input resize-none"
                name="problem_statement"
                rows={2}
                value={form.problem_statement}
                onChange={handleChange}
                placeholder="What problem does this solve?"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs text-text-dim mb-1">Vision</label>
              <textarea
                className="input resize-none"
                name="vision"
                rows={2}
                value={form.vision}
                onChange={handleChange}
                placeholder="What does success look like?"
              />
            </div>
          </div>
          <div className="flex gap-3">
            <button className="btn-primary" onClick={handleAdd} disabled={submitting || !form.name.trim()}>
              {submitting ? 'Saving…' : 'Save Innovation'}
            </button>
            <button className="btn-ghost" onClick={() => { setShowForm(false); setForm(defaultForm) }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* List */}
      {loading ? (
        <div className="flex items-center gap-3 text-text-dim text-sm">
          <span className="font-mono text-accent animate-pulse">◈</span> Loading…
        </div>
      ) : innovations.length === 0 ? (
        <div className="card text-text-dim text-sm">No innovations yet. Add one above.</div>
      ) : (
        <div className="space-y-3">
          {innovations.map((inn) => (
            <div key={inn.id} className="card flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1 flex-wrap">
                  <p className="text-sm font-semibold text-text">{inn.name}</p>
                  <span className="badge bg-border text-text-dim">{inn.category}</span>
                  <span className="badge bg-border text-text-dim">{inn.layer}</span>
                  <span
                    className={`badge ${
                      inn.priority_score >= 8
                        ? 'bg-red-900/40 text-red-300'
                        : inn.priority_score >= 5
                        ? 'bg-yellow-900/40 text-yellow-300'
                        : 'bg-border text-text-dim'
                    }`}
                  >
                    P{inn.priority_score}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-text-dim font-mono mb-2">
                  <span>{inn.stage}</span>
                  <span>{inn.completion_percent}% complete</span>
                </div>
                <div className="w-full h-1.5 bg-border rounded-full">
                  <div
                    className="h-full bg-accent rounded-full"
                    style={{ width: `${inn.completion_percent}%` }}
                  />
                </div>
                {inn.problem_statement && (
                  <p className="text-xs text-text-dim mt-2 line-clamp-1">{inn.problem_statement}</p>
                )}
              </div>
              <button
                className="btn-danger text-xs flex-shrink-0"
                onClick={() => handleDelete(inn.id)}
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
