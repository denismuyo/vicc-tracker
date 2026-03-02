'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: '⬡' },
  { href: '/innovations', label: 'Innovations', icon: '◈' },
  { href: '/grants', label: 'Grants', icon: '◎' },
]

export default function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()

  return (
    <div className="flex h-screen overflow-hidden bg-bg">
      {/* Sidebar */}
      <aside className="w-56 flex-shrink-0 border-r border-border flex flex-col bg-surface">
        <div className="px-5 py-6 border-b border-border">
          <div className="flex items-center gap-2">
            <span className="text-accent text-xl font-mono">◈</span>
            <span className="text-text font-semibold tracking-tight text-sm">
              InnoTrack
            </span>
          </div>
          <p className="text-text-dim text-xs mt-1 font-mono">innovation os</p>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const active = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all duration-150 ${
                  active
                    ? 'bg-accent/15 text-accent border border-accent/20'
                    : 'text-text-dim hover:text-text hover:bg-border'
                }`}
              >
                <span className="font-mono text-base leading-none">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="px-4 py-4 border-t border-border">
          <p className="text-xs text-muted font-mono">v0.1.0</p>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}
