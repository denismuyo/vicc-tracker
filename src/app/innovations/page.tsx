'use client'
export const dynamic = 'force-dynamic'

import { useEffect, useState, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Plus, Pencil, Trash2, Loader2, ExternalLink, LayoutGrid, List } from 'lucide-react'
import { getStageColor, getPriorityColor, getPriorityLabel, formatDate } from '@/lib/utils'
import InnovationModal from '@/components/innovations/InnovationModal'
import Link from 'next/link'
import type { Innovation } from '@/types'

export default function InnovationsPage() {
  const [innovations, setInnovations] = useState<Innovation[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editTarget, setEditTarget] = useState<Innovation | null>(null)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const supabase = createClient()

  const loadInnovations = useCallback(async () => {
    const { data } = await supabase.from('innovations').select('*').order('priority_score', { ascending: false })
    setInnovations(data || [])
    setLoading(false)
  }, [])

  useEffect(() => { loadInnovations() }, [loadInnovations])

  async function handleDelete(id: string) {
    if (!confirm('Delete this innovation? This cannot be undone.')) return
    await supabase.from('innovations').delete().eq('id', id)
    setInnovations(prev => prev.filter(i => i.id !== id))
  }

  function openEdit(innov: Innovation) {
    setEditTarget(innov)
    setShowModal(true)
  }

  function handleSaved() {
    setShowModal(false)
    setEditTarget(null)
    loadInnovations()
  }

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 text-brand-400 animate-spin" /></div>
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Innovations</h1>
          <p className="text-slate-500 text-sm mt-0.5">{innovations.length} total innovations tracked</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-surface-900 border border-white/8 rounded-lg p-0.5">
            <button onClick={() => setViewMode('grid')} className={`w-8 h-7 flex items-center justify-center rounded-md transition-all ${viewMode === 'grid' ? 'bg-white/10 text-white' : 'text-slate-500'}`}>
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button onClick={() => setViewMode('list')} className={`w-8 h-7 flex items-center justify-center rounded-md transition-all ${viewMode === 'list' ? 'bg-white/10 text-white' : 'text-slate-500'}`}>
              <List className="w-3.5 h-3.5" />
            </button>
          </div>
          <button onClick={() => { setEditTarget(null); setShowModal(true) }} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />
            New Innovation
          </button>
        </div>
      </div>

      {/* Grid/List */}
      {innovations.length === 0 ? (
        <div className="card p-16 text-center">
          <div className="text-4xl mb-3">💡</div>
          <h3 className="text-white font-semibold mb-1">No innovations yet</h3>
          <p className="text-slate-500 text-sm mb-4">Start tracking your first innovation</p>
          <button onClick={() => setShowModal(true)} className="btn-primary inline-flex items-center gap-2">
            <Plus className="w-4 h-4" /> Create Innovation
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {innovations.map(innov => (
            <div key={innov.id} className="card-hover p-5 group">
              <div className="flex items-start justify-between mb-3">
                <span className={`badge ${getStageColor(innov.stage)}`}>{innov.stage}</span>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Link href={`/innovations/${innov.id}`} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-all">
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                  <button onClick={() => openEdit(innov)} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-white/10 text-slate-400 hover:text-white transition-all">
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button onClick={() => handleDelete(innov.id)} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-all">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <Link href={`/innovations/${innov.id}`}>
                <h3 className="font-semibold text-white hover:text-brand-300 transition-colors mb-1 leading-snug">{innov.name}</h3>
              </Link>
              <p className="text-xs text-slate-500 mb-3 line-clamp-2">{innov.problem_statement || innov.vision || 'No description'}</p>

              <div className="flex items-center gap-2 text-xs text-slate-500 mb-3">
                <span className="px-2 py-0.5 bg-white/5 rounded">{innov.category}</span>
                <span className="px-2 py-0.5 bg-white/5 rounded">{innov.layer}</span>
              </div>

              {/* Progress */}
              <div className="mt-auto">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-slate-500">Completion</span>
                  <span className="text-xs text-slate-300 font-mono">{innov.completion_percent}%</span>
                </div>
                <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-brand-500 rounded-full transition-all"
                    style={{ width: `${innov.completion_percent}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
                <span className={`text-xs font-medium ${getPriorityColor(innov.priority_score)}`}>
                  {getPriorityLabel(innov.priority_score)} Priority
                </span>
                <span className="text-xs text-slate-600">{formatDate(innov.created_at)}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/8">
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Name</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Stage</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Category</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Progress</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Priority</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {innovations.map((innov, i) => (
                <tr key={innov.id} className={`border-b border-white/5 hover:bg-white/3 transition-colors ${i === innovations.length - 1 ? 'border-0' : ''}`}>
                  <td className="px-4 py-3">
                    <Link href={`/innovations/${innov.id}`} className="font-medium text-slate-200 hover:text-white transition-colors">
                      {innov.name}
                    </Link>
                    <div className="text-xs text-slate-500 mt-0.5">{innov.layer}</div>
                  </td>
                  <td className="px-4 py-3"><span className={`badge ${getStageColor(innov.stage)}`}>{innov.stage}</span></td>
                  <td className="px-4 py-3 text-sm text-slate-400">{innov.category}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-20 h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full bg-brand-500 rounded-full" style={{ width: `${innov.completion_percent}%` }} />
                      </div>
                      <span className="text-xs text-slate-400 font-mono">{innov.completion_percent}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-sm font-medium ${getPriorityColor(innov.priority_score)}`}>
                      {getPriorityLabel(innov.priority_score)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      <Link href={`/innovations/${innov.id}`} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-white/10 text-slate-500 hover:text-white transition-all">
                        <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                      <button onClick={() => openEdit(innov)} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-white/10 text-slate-500 hover:text-white transition-all">
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button onClick={() => handleDelete(innov.id)} className="w-7 h-7 flex items-center justify-center rounded-md hover:bg-red-500/20 text-slate-500 hover:text-red-400 transition-all">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <InnovationModal
          innovation={editTarget}
          onClose={() => { setShowModal(false); setEditTarget(null) }}
          onSaved={handleSaved}
        />
      )}
    </div>
  )
}
