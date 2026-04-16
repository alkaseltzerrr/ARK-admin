import { Link } from 'react-router-dom'
import type { AdminNavItem } from './navigation'

type AdminSidebarProps = {
  items: AdminNavItem[]
  activePath: string
}

export function AdminSidebar({ items, activePath }: AdminSidebarProps) {
  return (
    <aside className="fixed left-0 top-0 z-50 flex h-screen w-72 flex-col bg-violet-900 py-8 font-['Manrope'] tracking-tight font-semibold shadow-[0px_10px_30px_rgba(24,28,30,0.06)] dark:bg-slate-950">
      <div className="px-8 mb-10 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-white text-violet-900 flex items-center justify-center">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: '"FILL" 1' }}>
            architecture
          </span>
        </div>
        <div>
          <h1 className="text-2xl font-black tracking-tighter text-white">ARK Admin</h1>
          <p className="text-[10px] uppercase tracking-[0.2em] text-violet-300/60">Architectural Curator</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1">
        {items.map((item) => {
          const isActive = item.to === activePath

          return (
            <Link
              key={item.to}
              to={item.to}
              className={
                isActive
                  ? 'relative flex items-center gap-3 bg-violet-800 px-6 py-4 font-bold text-white after:absolute after:right-0 after:h-8 after:w-1 after:rounded-l-full after:bg-white'
                  : 'flex items-center gap-3 px-6 py-4 text-violet-300/70 transition-all hover:bg-violet-800/50 hover:text-white'
              }
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              {item.label}
            </Link>
          )
        })}
      </nav>

      <div className="mt-auto border-t border-white/10 pt-8 space-y-1">
        <button
          type="button"
          className="flex w-full items-center gap-3 px-6 py-4 text-left text-violet-300/70 transition-all hover:bg-violet-800/50 hover:text-white"
        >
          <span className="material-symbols-outlined">settings</span>
          Settings
        </button>
        <button
          type="button"
          className="flex w-full items-center gap-3 px-6 py-4 text-left text-violet-300/70 transition-all hover:bg-violet-800/50 hover:text-white"
        >
          <span className="material-symbols-outlined">help</span>
          Support
        </button>
      </div>
    </aside>
  )
}
