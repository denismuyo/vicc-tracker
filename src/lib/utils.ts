import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(amount)
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

export function getStageColor(stage: string): string {
  const colors: Record<string, string> = {
    Idea: 'bg-violet-500/20 text-violet-300 border-violet-500/30',
    Validation: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    Prototype: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    MVP: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    Live: 'bg-green-500/20 text-green-300 border-green-500/30',
  }
  return colors[stage] || 'bg-gray-500/20 text-gray-300 border-gray-500/30'
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    Applied: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    Shortlisted: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    Won: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    Rejected: 'bg-red-500/20 text-red-300 border-red-500/30',
  }
  return colors[status] || 'bg-gray-500/20 text-gray-300 border-gray-500/30'
}

export function getPriorityLabel(score: number): string {
  if (score >= 8) return 'Critical'
  if (score >= 6) return 'High'
  if (score >= 4) return 'Medium'
  return 'Low'
}

export function getPriorityColor(score: number): string {
  if (score >= 8) return 'text-red-400'
  if (score >= 6) return 'text-orange-400'
  if (score >= 4) return 'text-amber-400'
  return 'text-slate-400'
}
