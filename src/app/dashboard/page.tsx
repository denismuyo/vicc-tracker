'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import type { Innovation, GrantCompetition } from '@/types'

type Stat = {
  label: string
  value: number | string
  sub?: string
  accent?: boolean
}

export default function DashboardPage() {
  const [innovations, setInnovations] = useState<Innovation[]>([])
  const [grants, setGrants] = useState<GrantCompetition[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchData() {
      setLoading(true)
      setError(null)

      const [innovRes, grantRes] = await Promise.all([
        supabase.from('innovations').select('*'),
        supabase.from('grant_competitions').select('*'),
      ])

      if (innovRes.error) {
        setError(innovRes.error.message)
        setLoading(false)
        return
      }
      if (grantRes.error) {
        setError(grantRes.error.message)
        setLoading(false)
        return
      }

      setInnovations(innovRes.data ?? [])
      setGrants(grantRes.data ?? [])
      setLoading(false)
    }

    fetchData()
  }, [])

  const totalWon = grants.filter((g) => g.status === 'won').length
  const totalSecured = grants
    .filter((g) => g.amount_awarded != null)
    .reduce((sum, g) => sum + (g.amount_awarded ?? 0), 0)

  const stats: Stat[] = [
    {
      label: 'Total Innovations',
      value: innovations.length,
      sub: 'across all stages',
    },
    {
      label: 'Total Grants',
      value: grants.length,
      sub: 'applications tracked',
    },
    {
      label: 'Grants Won',
      value: totalWon,
      sub: 'successful applications',
      accent: true,
    },
    {
      label: 'Funding Secured',
      value: `$${totalSecured.toLocaleString()}`,
      sub: 'total awarded',
      accent: true,
    },
  ]

  if (loading) {
    return (
      <div className="p-8 flex items-center gap-3 text-text-dim">
        <span className="font-mono text-accent animate-pulse">◈</span>
        <span className="text-sm">Loading dashboard…</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-8">
        <div className="card border-red-900 text-red-400 text-sm font-mono">
          Error: {error}
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-text tracking-tight">Dashboard</h1>
        <p className="text-text-dim text-sm mt-1">Overview of your innovation portfolio</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {stats.map((stat) => (
          <div key={stat.label} className="card">
            <p className="text-xs text-text-dim font-mono uppercase tracking-widest mb-2">
              {stat.label}
            </p>
            <p className={`text-3xl font-semibold font-mono ${stat.accent ? 'text-accent' : 'text-text'}`}>
              {stat.value}
            </p>
            {stat.sub && (
              <p className="text-xs text-muted mt-1">{stat.sub}</p>
            )}
          </div>
        ))}
      </div>

      {/* Recent Innovations */}
      <div className="mb-8">
        <h2 className="text-sm font-mono text-text-dim uppercase tracking-widest mb-4">
          Recent Innovations
        </h2>
        {innovations.length === 0 ? (
          <div className="card text-text-dim text-sm">No innovations yet.</div>
        ) : (
          <div className="space-y-2">
            {innovations.slice(0, 5).map((inn) => (
              <div key={inn.id} className="card flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-text">{inn.name}</p>
                  <p className="text-xs text-text-dim font-mono mt-0.5">
                    {inn.category} · {inn.stage}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-xs text-text-dim font-mono">{inn.completion_percent}%</p>
                    <div className="w-24 h-1.5 bg-border rounded-full mt-1">
                      <div
                        className="h-full bg-accent rounded-full transition-all"
                        style={{ width: `${inn.completion_percent}%` }}
                      />
                    </div>
                  </div>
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
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Grants */}
      <div>
        <h2 className="text-sm font-mono text-text-dim uppercase tracking-widest mb-4">
          Recent Grants
        </h2>
        {grants.length === 0 ? (
          <div className="card text-text-dim text-sm">No grants yet.</div>
        ) : (
          <div className="space-y-2">
            {grants.slice(0, 5).map((grant) => (
              <div key={grant.id} className="card flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-text">{grant.name}</p>
                  <p className="text-xs text-text-dim font-mono mt-0.5">
                    {grant.organizer ?? '—'} · {grant.type}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  {grant.amount_awarded != null && (
                    <span className="text-xs font-mono text-accent">
                      ${grant.amount_awarded.toLocaleString()}
                    </span>
                  )}
                  <span
                    className={`badge ${
                      grant.status === 'won'
                        ? 'bg-green-900/40 text-green-300'
                        : grant.status === 'submitted'
                        ? 'bg-blue-900/40 text-blue-300'
                        : grant.status === 'rejected'
                        ? 'bg-red-900/40 text-red-300'
                        : 'bg-border text-text-dim'
                    }`}
                  >
                    {grant.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
