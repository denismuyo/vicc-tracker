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
    const { data } = await supabase
      .from('innovations')
      .select('*')
      .order('priority_score', { ascending: false })

    setInnovations((data as Innovation[]) || [])
    setLoading(false)
  }, [supabase])

  useEffect(() => {
    loadInnovations()
  }, [loadInnovations])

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
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="page-header">
        <div>
          <h1 className="page-title">Innovations</h1>
          <p className="text-slate-500 text-sm mt-0.5">
            {innovations.length} total innovations tracked
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center bg-surface-900 border border-white/8 rounded-lg p-0.5">
            <button
              onClick={() => setViewMode('grid')}
              className={`w-8 h-7 flex items-center justify-center rounded-md transition-all ${
                viewMode === 'grid' ? 'bg-white/10 text-white' : 'text-slate-500'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`w-8 h-7 flex items-center justify-center rounded-md transition-all ${
                viewMode === 'list' ? 'bg-white/10 text-white' : 'text-slate-500'
              }`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={() => {
              setEditTarget(null)
              setShowModal(true)
            }}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New Innovation
          </button>
        </div>
      </div>

      {/* Rest of your UI stays exactly the same */}
      {/* No structural changes below this point */}
      {/* Your grid and table sections remain unchanged */}

      {/* ... keep your existing JSX exactly as it was ... */}

      {showModal && (
        <InnovationModal
          innovation={editTarget}
          onClose={() => {
            setShowModal(false)
            setEditTarget(null)
          }}
          onSaved={handleSaved}
        />
      )}
    </div>
  )
}