export const dynamic = 'force-dynamic'
'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from 'recharts'
import { Lightbulb, Trophy, DollarSign, TrendingUp, Clock, CheckCircle2, Loader2 } from 'lucide-react'
import { formatCurrency, formatDate, getStageColor } from '@/lib/utils'
import type { Innovation, GrantCompetition, InnovationUpdate } from '@/types'

const STAGE_COLORS = {
  Idea: '#8b5cf6',
  Validation: '#f59e0b',
  Prototype: '#3b82f6',
  MVP: '#10b981',
  Live: '#22c55e',
}

const STAGES = ['Idea', 'Validation', 'Prototype', 'MVP', 'Live'] as const

export default function DashboardPage() {
  const [innovations, setInnovations] = useState<Innovation[]>([])
  const [grants, setGrants] = useState<GrantCompetition[]>([])
  const [updates, setUpdates] = useState<InnovationUpdate[]>([])
  const [loading, setLoading] = useState(true)
  const supabase = createClient()

  useEffect(() => {
    async function loadData() {
      const [{ data: innov }, { data: gr }, { data: upd }] = await Promise.all([
        supabase.from('innovations').select('*').order('created_at', { ascending: false }),
        supabase.from('grants_competitions').select('*').order('created_at', { ascending: false }),
        supabase.from('innovation_updates').select('*').order('created_at', { ascending: false }).limit(10),
      ])
      setInnovations(innov || [])
      setGrants(gr || [])
      setUpdates(upd || [])
      setLoading(false)
    }
    loadData()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
      </div>
    )
  }

  const totalInnovations = innovations.length
  const totalGrantsApplied = grants.length
  const totalGrantsWon = grants.filter(g => g.status === 'Won').length
  const totalFundingSecured = grants.filter(g => g.status === 'Won').reduce((acc, g) => acc + (g.amount_awarded || 0), 0)
  const winRate = totalGrantsApplied ? Math.round((totalGrantsWon / totalGrantsApplied) * 100) : 0

  // Stage distribution for pie chart
  const stageData = STAGES.map(stage => ({
    name: stage,
    value: innovations.filter(i => i.stage === stage).length,
    color: STAGE_COLORS[stage],
  })).filter(d => d.value > 0)

  // Funding per innovation for bar chart
  const fundingData = innovations.slice(0, 8).map(innov => ({
    name: innov.name.length > 15 ? innov.name.slice(0, 14) + '…' : innov.name,
    requested: grants.filter(g => g.innovation_id === innov.id).reduce((acc, g) => acc + (g.amount_requested || 0), 0),
    awarded: grants.filter(g => g.innovation_id === innov.id && g.status === 'Won').reduce((acc, g) => acc + (g.amount_awarded || 0), 0),
  })).filter(d => d.requested > 0 || d.awarded > 0)

  const stats = [
    { label: 'Total Innovations', value: totalInnovations, icon: Lightbulb, color: 'text-brand-400', bg: 'bg-brand-500/10' },
    { label: 'Grants Applied', value: totalGrantsApplied, icon: Trophy, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { label: 'Grants Won', value: `${totalGrantsWon} (${winRate}%)`, icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'Funding Secured', value: formatCurrency(totalFundingSecured), icon: DollarSign, color: 'text-green-400', bg: 'bg-green-500/10' },
  ]

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="stat-card">
            <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center`}>
              <Icon className={`w-4 h-4 ${color}`} />
            </div>
            <div>
              <div className="text-2xl font-bold text-white font-mono">{value}</div>
              <div className="text-xs text-slate-500">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Stage Distribution Pie */}
        <div className="card p-5">
          <h3 className="section-title mb-4">Stage Distribution</h3>
          {stageData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-slate-500 text-sm">
              No innovations yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={stageData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {stageData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#f1f5f9' }}
                />
                <Legend
                  formatter={(value) => <span style={{ color: '#94a3b8', fontSize: '12px' }}>{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Funding Bar Chart */}
        <div className="card p-5">
          <h3 className="section-title mb-4">Funding per Innovation</h3>
          {fundingData.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-slate-500 text-sm">
              No grant data yet
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={fundingData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} tickFormatter={(v) => `$${(v/1000).toFixed(0)}k`} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#f1f5f9' }}
                  formatter={(v: number) => formatCurrency(v)}
                />
                <Legend formatter={(value) => <span style={{ color: '#94a3b8', fontSize: '12px' }}>{value}</span>} />
                <Bar dataKey="requested" name="Requested" fill="rgba(74,90,247,0.5)" radius={[4,4,0,0]} />
                <Bar dataKey="awarded" name="Awarded" fill="#10b981" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Bottom Row: Innovations + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Innovations */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="section-title">Recent Innovations</h3>
            <a href="/innovations" className="text-xs text-brand-400 hover:text-brand-300 transition-colors">View all →</a>
          </div>
          <div className="space-y-2">
            {innovations.slice(0, 5).map(innov => (
              <a key={innov.id} href={`/innovations/${innov.id}`} className="flex items-center justify-between p-3 rounded-lg hover:bg-white/5 transition-colors group">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-200 group-hover:text-white truncate">{innov.name}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{innov.category} · {formatDate(innov.created_at)}</div>
                </div>
                <span className={`badge ml-3 flex-shrink-0 ${getStageColor(innov.stage)}`}>
                  {innov.stage}
                </span>
              </a>
            ))}
            {innovations.length === 0 && (
              <p className="text-slate-500 text-sm text-center py-6">No innovations yet</p>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-slate-400" />
            <h3 className="section-title">Recent Activity</h3>
          </div>
          <div className="space-y-3">
            {updates.slice(0, 6).map(update => (
              <div key={update.id} className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 bg-brand-500 rounded-full mt-2 flex-shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm text-slate-200 font-medium leading-snug">{update.title}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {update.created_by} · {formatDate(update.created_at)}
                  </div>
                </div>
              </div>
            ))}
            {grants.slice(0, Math.max(0, 6 - updates.length)).map(grant => (
              <div key={grant.id} className="flex items-start gap-3">
                <div className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-2 flex-shrink-0" />
                <div className="min-w-0">
                  <div className="text-sm text-slate-200 font-medium leading-snug">
                    {grant.status === 'Won' ? '🏆' : '📋'} {grant.name} — {grant.status}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">Grant · {formatDate(grant.created_at)}</div>
                </div>
              </div>
            ))}
            {updates.length === 0 && grants.length === 0 && (
              <p className="text-slate-500 text-sm text-center py-6">No recent activity</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
