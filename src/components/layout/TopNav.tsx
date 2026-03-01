'use client'

import { usePathname } from 'next/navigation'
import { Bell, Sun, Moon, Search } from 'lucide-react'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/types'

const pageTitles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/innovations': 'Innovations',
  '/grants': 'Grants & Competitions',
}

export default function TopNav() {
  const pathname = usePathname()
  const [darkMode, setDarkMode] = useState(true)
  const [profile, setProfile] = useState<Profile | null>(null)
  const supabase = createClient()

  useEffect(() => {
    async function loadProfile() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      if (data) setProfile(data)
    }
    loadProfile()
  }, [])

  function toggleDarkMode() {
    setDarkMode(!darkMode)
    document.documentElement.classList.toggle('dark')
  }

  const title = Object.entries(pageTitles).find(([path]) => pathname.startsWith(path))?.[1] || 'VICC'

  return (
    <header className="h-14 border-b border-white/8 flex items-center justify-between px-6 bg-surface-950/50 backdrop-blur-xl sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <h2 className="font-semibold text-white">{title}</h2>
        <span className="text-slate-600 text-sm font-mono">VersaTech Global Solutions</span>
      </div>

      <div className="flex items-center gap-2">
        {/* Search */}
        <button className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-200 hover:bg-white/8 transition-all">
          <Search className="w-4 h-4" />
        </button>

        {/* Notifications */}
        <button className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-200 hover:bg-white/8 transition-all relative">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-brand-500 rounded-full" />
        </button>

        {/* Dark mode */}
        <button
          onClick={toggleDarkMode}
          className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-200 hover:bg-white/8 transition-all"
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Divider */}
        <div className="w-px h-5 bg-white/10 mx-1" />

        {/* User avatar */}
        {profile && (
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-gradient-to-br from-brand-400 to-violet-500 rounded-full flex items-center justify-center text-xs font-bold text-white">
              {(profile.full_name || profile.email || 'U').charAt(0).toUpperCase()}
            </div>
            <div className="hidden sm:block">
              <div className="text-xs font-medium text-slate-200 leading-none">
                {profile.full_name || profile.email}
              </div>
              <div className="text-[10px] text-slate-500 mt-0.5 capitalize">{profile.role}</div>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
