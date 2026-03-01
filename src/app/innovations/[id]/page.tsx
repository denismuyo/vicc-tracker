'use client'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useParams, useRouter } from 'next/navigation'
import {
  ArrowLeft, Loader2, Plus, X, Pencil, Trash2,
  Info, ListTodo, Trophy, BarChart2
} from 'lucide-react'
import Link from 'next/link'
import { getStageColor, getStatusColor, getPriorityColor, getPriorityLabel, formatDate, formatCurrency, cn } from '@/lib/utils'
import type { Innovation, InnovationUpdate, GrantCompetition } from '@/types'
import InnovationModal from '@/components/innovations/InnovationModal'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const TABS = [
  { id: 'overview', label: 'Overview', icon: Info },
  { id: 'progress', label: 'Progress Log', icon: ListTodo },
  { id: 'grants', label: 'Grants & Competitions', icon: Trophy },
  { id: 'metrics', label: 'Metrics', icon: BarChart2 },
]

export default function InnovationDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const supabase = createClient()
  const [innovation, setInnovation] = useState<Innovation | null>(null)
  const [updates, setUpdates] = useState<InnovationUpdate[]>([])
  const [grants, setGrants] = useState<GrantCompetition[]>([])
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [showEdit, setShowEdit] = useState(false)
  const [showUpdateForm, setShowUpdateForm] = useState(false)
  const [showGrantForm, setShowGrantForm] = useState(false)

  const loadData = useCallback(async () => {
    const [{ data: innov }, { data: upd }, { data: gr }] = await Promise.all([
      supabase.from('innovations').select('*').eq('id', id).single(),
      supabase.from('innovation_updates').select('*').eq('innovation_id', id).order('created_at', { ascending: false }),
      supabase.from('grants_competitions').select('*').eq('innovation_id', id).order('date_applied', { ascending: false }),
    ])
    setInnovation(innov)
    setUpdates(upd || [])
    setGrants(gr || [])
    setLoading(false)
  }, [id])

  useEffect(() => { loadData() }, [loadData])

  if (loading) return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 text-brand-400 animate-spin" /></div>
  if (!innovation) return <div className="text-center text-slate-400 py-16">Innovation not found</div>

  const totalRequested = grants.reduce((acc, g) => acc + (g.amount_requested || 0), 0)
  const totalAwarded = grants.filter(g => g.status === 'Won').reduce((acc, g) => acc + (g.amount_awarded || 0), 0)
  const winRate = grants.length ? Math.round((grants.filter(g => g.status === 'Won').length / grants.length) * 100) : 0

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-start gap-4">
        <Link href="/innovations" className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-white/8 text-slate-400 hover:text-white transition-all mt-0.5">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <span className={`badge ${getStageColor(innovation.stage)}`}>{innovation.stage}</span>
            <span className="text-xs text-slate-500">{innovation.category} · {innovation.layer}</span>
            <span className={`text-xs font-medium ${getPriorityColor(innovation.priority_score)}`}>
              {getPriorityLabel(innovation.priority_score)} Priority
            </span>
          </div>
          <h1 className="page-title mt-1">{innovation.name}</h1>
        </div>
        <button onClick={() => setShowEdit(true)} className="btn-secondary flex items-center gap-2 flex-shrink-0">
          <Pencil className="w-4 h-4" /> Edit
        </button>
      </div>

      {/* Progress Bar */}
      <div className="card p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-slate-400">Completion Progress</span>
          <span className="text-sm font-bold text-white font-mono">{innovation.completion_percent}%</span>
        </div>
        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
          <div className="h-full bg-gradient-to-r from-brand-500 to-violet-500 rounded-full transition-all duration-500" style={{ width: `${innovation.completion_percent}%` }} />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/8 gap-1">
        {TABS.map(({ id: tabId, label, icon: Icon }) => (
          <button
            key={tabId}
            onClick={() => setActiveTab(tabId)}
            className={cn(
              'flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-all',
              activeTab === tabId ? 'tab-active' : 'tab-inactive'
            )}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { label: 'Problem Statement', value: innovation.problem_statement },
            { label: 'Vision', value: innovation.vision },
            { label: 'Revenue Model', value: innovation.revenue_model },
          ].map(({ label, value }) => (
            <div key={label} className={`card p-5 ${label === 'Problem Statement' ? 'md:col-span-1' : ''}`}>
              <div className="label mb-2">{label}</div>
              <p className="text-sm text-slate-300 leading-relaxed">{value || <span className="text-slate-600">Not specified</span>}</p>
            </div>
          ))}
          <div className="card p-5">
            <div className="label mb-3">Quick Stats</div>
            <div className="space-y-2">
              {[
                ['Category', innovation.category],
                ['Layer', innovation.layer],
                ['Stage', innovation.stage],
                ['Priority Score', `${innovation.priority_score}/10`],
                ['Created', formatDate(innovation.created_at)],
                ['Updated', formatDate(innovation.updated_at)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between text-sm">
                  <span className="text-slate-500">{k}</span>
                  <span className="text-slate-200">{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'progress' && (
        <ProgressTab
          innovationId={id}
          updates={updates}
          onAdd={() => setShowUpdateForm(true)}
          onReload={loadData}
          showForm={showUpdateForm}
          onCloseForm={() => setShowUpdateForm(false)}
        />
      )}

      {activeTab === 'grants' && (
        <GrantsTab
          innovationId={id}
          grants={grants}
          onAdd={() => setShowGrantForm(true)}
          onReload={loadData}
          showForm={showGrantForm}
          onCloseForm={() => setShowGrantForm(false)}
          totalRequested={totalRequested}
          totalAwarded={totalAwarded}
          winRate={winRate}
        />
      )}

      {activeTab === 'metrics' && (
        <MetricsTab innovation={innovation} grants={grants} updates={updates} />
      )}

      {showEdit && (
        <InnovationModal
          innovation={innovation}
          onClose={() => setShowEdit(false)}
          onSaved={() => { setShowEdit(false); loadData() }}
        />
      )}
    </div>
  )
}

// ----- Progress Tab -----
function ProgressTab({ innovationId, updates, onAdd, onReload, showForm, onCloseForm }: {
  innovationId: string
  updates: InnovationUpdate[]
  onAdd: () => void
  onReload: () => void
  showForm: boolean
  onCloseForm: () => void
}) {
  const supabase = createClient()
  const [form, setForm] = useState({ title: '', description: '', status_change: '', created_by: '' })
  const [loading, setLoading] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    await supabase.from('innovation_updates').insert({ ...form, innovation_id: innovationId })
    setLoading(false)
    setForm({ title: '', description: '', status_change: '', created_by: '' })
    onCloseForm()
    onReload()
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <p className="text-slate-500 text-sm">{updates.length} updates logged</p>
        <button onClick={onAdd} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Update
        </button>
      </div>

      {showForm && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white">New Progress Update</h3>
            <button onClick={onCloseForm} className="text-slate-500 hover:text-white"><X className="w-4 h-4" /></button>
          </div>
          <form onSubmit={submit} className="space-y-3">
            <div><label className="label">Title *</label><input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} className="input w-full" required /></div>
            <div><label className="label">Description</label><textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} className="input w-full min-h-[80px] resize-none" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Status Change (optional)</label><input value={form.status_change} onChange={e => setForm(p => ({ ...p, status_change: e.target.value }))} className="input w-full" placeholder="e.g. Moved to Prototype" /></div>
              <div><label className="label">Created By *</label><input value={form.created_by} onChange={e => setForm(p => ({ ...p, created_by: e.target.value }))} className="input w-full" placeholder="Your name" required /></div>
            </div>
            <div className="flex gap-2 pt-1">
              <button type="button" onClick={onCloseForm} className="btn-secondary flex-1">Cancel</button>
              <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
                {loading && <Loader2 className="w-4 h-4 animate-spin" />} Save Update
              </button>
            </div>
          </form>
        </div>
      )}

      {updates.length === 0 ? (
        <div className="card p-12 text-center text-slate-500 text-sm">No progress updates yet.</div>
      ) : (
        <div className="relative pl-4">
          <div className="absolute left-1.5 top-0 bottom-0 w-px bg-white/8" />
          <div className="space-y-4">
            {updates.map(update => (
              <div key={update.id} className="relative">
                <div className="absolute -left-[19px] top-4 w-3 h-3 bg-brand-500 rounded-full border-2 border-surface-950" />
                <div className="card p-4 ml-2">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-medium text-white text-sm">{update.title}</div>
                      {update.status_change && (
                        <span className="text-xs text-brand-400 font-medium">→ {update.status_change}</span>
                      )}
                    </div>
                    <div className="text-xs text-slate-500 flex-shrink-0">{formatDate(update.created_at)}</div>
                  </div>
                  {update.description && <p className="text-sm text-slate-400 mt-2 leading-relaxed">{update.description}</p>}
                  <div className="text-xs text-slate-600 mt-2">— {update.created_by}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ----- Grants Tab -----
function GrantsTab({ innovationId, grants, onAdd, onReload, showForm, onCloseForm, totalRequested, totalAwarded, winRate }: {
  innovationId: string
  grants: GrantCompetition[]
  onAdd: () => void
  onReload: () => void
  showForm: boolean
  onCloseForm: () => void
  totalRequested: number
  totalAwarded: number
  winRate: number
}) {
  const supabase = createClient()
  const [form, setForm] = useState({
    name: '', organizer: '', type: 'Grant', stage_applied: '', date_applied: '', status: 'Applied',
    amount_requested: 0, amount_awarded: 0, notes: '', follow_up_date: ''
  })
  const [loading, setLoading] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    await supabase.from('grants_competitions').insert({ ...form, innovation_id: innovationId })
    setLoading(false)
    onCloseForm()
    onReload()
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Total Requested', value: formatCurrency(totalRequested) },
          { label: 'Total Secured', value: formatCurrency(totalAwarded) },
          { label: 'Win Rate', value: `${winRate}%` },
        ].map(({ label, value }) => (
          <div key={label} className="stat-card">
            <div className="text-xl font-bold text-white font-mono">{value}</div>
            <div className="text-xs text-slate-500">{label}</div>
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center">
        <p className="text-slate-500 text-sm">{grants.length} applications</p>
        <button onClick={onAdd} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Application
        </button>
      </div>

      {showForm && (
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-white">New Grant/Competition</h3>
            <button onClick={onCloseForm}><X className="w-4 h-4 text-slate-400" /></button>
          </div>
          <form onSubmit={submit} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Name *</label><input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} className="input w-full" required /></div>
              <div><label className="label">Organizer</label><input value={form.organizer} onChange={e => setForm(p => ({ ...p, organizer: e.target.value }))} className="input w-full" /></div>
              <div>
                <label className="label">Type</label>
                <select value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))} className="input w-full">
                  {['Grant', 'Competition', 'Accelerator'].map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Status</label>
                <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))} className="input w-full">
                  {['Applied', 'Shortlisted', 'Won', 'Rejected'].map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div><label className="label">Date Applied</label><input type="date" value={form.date_applied} onChange={e => setForm(p => ({ ...p, date_applied: e.target.value }))} className="input w-full" /></div>
              <div><label className="label">Follow-up Date</label><input type="date" value={form.follow_up_date} onChange={e => setForm(p => ({ ...p, follow_up_date: e.target.value }))} className="input w-full" /></div>
              <div><label className="label">Amount Requested ($)</label><input type="number" value={form.amount_requested} onChange={e => setForm(p => ({ ...p, amount_requested: parseFloat(e.target.value) }))} className="input w-full" /></div>
              <div><label className="label">Amount Awarded ($)</label><input type="number" value={form.amount_awarded} onChange={e => setForm(p => ({ ...p, amount_awarded: parseFloat(e.target.value) }))} className="input w-full" /></div>
            </div>
            <div><label className="label">Notes</label><textarea value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} className="input w-full min-h-[60px] resize-none" /></div>
            <div className="flex gap-2">
              <button type="button" onClick={onCloseForm} className="btn-secondary flex-1">Cancel</button>
              <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
                {loading && <Loader2 className="w-4 h-4 animate-spin" />} Save
              </button>
            </div>
          </form>
        </div>
      )}

      {grants.length === 0 ? (
        <div className="card p-12 text-center text-slate-500 text-sm">No grant applications yet.</div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/8">
                {['Name', 'Type', 'Status', 'Requested', 'Awarded', 'Date'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {grants.map((grant, i) => (
                <tr key={grant.id} className={`border-b border-white/5 hover:bg-white/3 ${i === grants.length - 1 ? 'border-0' : ''}`}>
                  <td className="px-4 py-3">
                    <div className="text-sm font-medium text-slate-200">{grant.name}</div>
                    <div className="text-xs text-slate-500">{grant.organizer}</div>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-400">{grant.type}</td>
                  <td className="px-4 py-3"><span className={`badge ${getStatusColor(grant.status)}`}>{grant.status}</span></td>
                  <td className="px-4 py-3 text-sm text-slate-300 font-mono">{formatCurrency(grant.amount_requested)}</td>
                  <td className="px-4 py-3 text-sm font-mono font-medium text-emerald-400">{grant.amount_awarded ? formatCurrency(grant.amount_awarded) : '—'}</td>
                  <td className="px-4 py-3 text-xs text-slate-500">{grant.date_applied ? formatDate(grant.date_applied) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// ----- Metrics Tab -----
function MetricsTab({ innovation, grants, updates }: { innovation: Innovation; grants: GrantCompetition[]; updates: InnovationUpdate[] }) {
  const statusCounts = ['Applied', 'Shortlisted', 'Won', 'Rejected'].map(status => ({
    status, count: grants.filter(g => g.status === status).length
  }))

  const monthlyUpdates = updates.reduce((acc, u) => {
    const month = new Date(u.created_at).toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
    acc[month] = (acc[month] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  const activityData = Object.entries(monthlyUpdates).map(([month, count]) => ({ month, count }))

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="card p-5">
        <h3 className="section-title mb-4">Grant Status Breakdown</h3>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={statusCounts}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="status" tick={{ fill: '#64748b', fontSize: 11 }} />
            <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
            <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#f1f5f9' }} />
            <Bar dataKey="count" fill="#4a5af7" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="card p-5">
        <h3 className="section-title mb-4">Monthly Activity</h3>
        {activityData.length === 0 ? (
          <div className="h-48 flex items-center justify-center text-slate-500 text-sm">No update activity yet</div>
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={activityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#f1f5f9' }} />
              <Bar dataKey="count" name="Updates" fill="#10b981" radius={[4,4,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="card p-5">
        <h3 className="section-title mb-3">Innovation Health</h3>
        <div className="space-y-3">
          {[
            { label: 'Completion', value: innovation.completion_percent, max: 100, color: 'bg-brand-500' },
            { label: 'Priority Score', value: innovation.priority_score * 10, max: 100, color: 'bg-amber-500' },
            { label: 'Grant Win Rate', value: grants.length ? Math.round(grants.filter(g => g.status === 'Won').length / grants.length * 100) : 0, max: 100, color: 'bg-emerald-500' },
          ].map(({ label, value, color }) => (
            <div key={label}>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-400">{label}</span>
                <span className="text-slate-200 font-mono">{value}%</span>
              </div>
              <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div className={`h-full ${color} rounded-full`} style={{ width: `${value}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="card p-5">
        <h3 className="section-title mb-3">Key Numbers</h3>
        <div className="space-y-3">
          {[
            ['Progress Updates', updates.length],
            ['Grant Applications', grants.length],
            ['Grants Won', grants.filter(g => g.status === 'Won').length],
            ['Total Requested', formatCurrency(grants.reduce((a, g) => a + (g.amount_requested || 0), 0))],
            ['Total Secured', formatCurrency(grants.filter(g => g.status === 'Won').reduce((a, g) => a + (g.amount_awarded || 0), 0))],
          ].map(([k, v]) => (
            <div key={String(k)} className="flex justify-between text-sm">
              <span className="text-slate-500">{k}</span>
              <span className="text-white font-medium font-mono">{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
