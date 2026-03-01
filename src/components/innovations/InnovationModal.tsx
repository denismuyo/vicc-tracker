'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { X, Loader2 } from 'lucide-react'
import type { Innovation } from '@/types'

interface InnovationModalProps {
  innovation?: Innovation | null
  onClose: () => void
  onSaved: () => void
}

const stages = ['Idea', 'Validation', 'Prototype', 'MVP', 'Live']
const categories = ['AI/ML', 'FinTech', 'HealthTech', 'EdTech', 'CleanTech', 'AgriTech', 'PropTech', 'Other']
const layers = ['Core Product', 'Platform', 'Service', 'Research', 'Infrastructure']

export default function InnovationModal({ innovation, onClose, onSaved }: InnovationModalProps) {
  const isEdit = !!innovation
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [form, setForm] = useState({
    name: innovation?.name || '',
    category: innovation?.category || categories[0],
    layer: innovation?.layer || layers[0],
    stage: innovation?.stage || 'Idea',
    completion_percent: innovation?.completion_percent || 0,
    problem_statement: innovation?.problem_statement || '',
    vision: innovation?.vision || '',
    revenue_model: innovation?.revenue_model || '',
    priority_score: innovation?.priority_score || 5,
  })

  function set(key: string, value: string | number) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const payload = { ...form }

    if (isEdit) {
      const { error } = await supabase
        .from('innovations')
        .update(payload)
        .eq('id', innovation!.id)

      if (error) {
        setError(error.message)
        setLoading(false)
        return
      }
    } else {
      const { error } = await supabase
        .from('innovations')
        .insert(payload)

      if (error) {
        setError(error.message)
        setLoading(false)
        return
      }
    }

    setLoading(false)
    onSaved()
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-slide-up">
        <div className="flex items-center justify-between p-6 border-b border-white">
          <h2 className="text-lg font-bold text-white">
            {isEdit ? 'Edit Innovation' : 'New Innovation'}
          </h2>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Innovation Name *</label>
              <input
                value={form.name}
                onChange={e => set('name', e.target.value)}
                className="input w-full"
                placeholder="e.g. AI-Powered Crop Monitor"
                required
              />
            </div>

            <div>
              <label className="label">Category</label>
              <select
                value={form.category}
                onChange={e => set('category', e.target.value)}
                className="input w-full"
              >
                {categories.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Layer</label>
              <select
                value={form.layer}
                onChange={e => set('layer', e.target.value)}
                className="input w-full"
              >
                {layers.map(l => (
                  <option key={l} value={l}>{l}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Stage</label>
              <select
                value={form.stage}
                onChange={e => set('stage', e.target.value)}
                className="input w-full"
              >
                {stages.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Completion ({form.completion_percent}%)</label>
              <input
                type="range"
                min={0}
                max={100}
                value={form.completion_percent}
                onChange={e => set('completion_percent', parseInt(e.target.value))}
                className="w-full mt-2 accent-brand-500"
              />
            </div>

            <div>
              <label className="label">Priority Score (1-10)</label>
              <input
                type="number"
                min={1}
                max={10}
                value={form.priority_score}
                onChange={e => set('priority_score', parseInt(e.target.value))}
                className="input w-full"
              />
            </div>
          </div>

          <div>
            <label className="label">Problem Statement</label>
            <textarea
              value={form.problem_statement}
              onChange={e => set('problem_statement', e.target.value)}
              className="input w-full min-h-[80px] resize-none"
              placeholder="What problem does this solve?"
            />
          </div>

          <div>
            <label className="label">Vision</label>
            <textarea
              value={form.vision}
              onChange={e => set('vision', e.target.value)}
              className="input w-full min-h-[80px] resize-none"
              placeholder="What's the long-term vision?"
            />
          </div>

          <div>
            <label className="label">Revenue Model</label>
            <textarea
              value={form.revenue_model}
              onChange={e => set('revenue_model', e.target.value)}
              className="input w-full min-h-[60px] resize-none"
              placeholder="How will this generate revenue?"
            />
          </div>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500 rounded-lg text-red-400 text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex-1 flex items-center justify-center gap-2"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {isEdit ? 'Save Changes' : 'Create Innovation'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}