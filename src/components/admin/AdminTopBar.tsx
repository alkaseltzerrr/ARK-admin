import { Link } from 'react-router-dom'
import type { AdminNavItem } from './navigation'

type AdminTopBarProps = {
  links: AdminNavItem[]
  activePath: string
  searchPlaceholder: string
}

export function AdminTopBar({ links, activePath, searchPlaceholder }: AdminTopBarProps) {
  return (
    <header className="sticky top-0 z-40 flex w-full items-center justify-between bg-slate-50/90 px-12 py-6 backdrop-blur-xl dark:bg-slate-900/90">
      <div className="flex flex-1 items-center gap-8">
        <div className="relative w-full max-w-sm">
          <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">search</span>
          <input
            type="text"
            placeholder={searchPlaceholder}
            className="w-full rounded-full border-none bg-slate-100 py-3 pl-11 pr-4 text-sm transition-all placeholder:text-slate-400 focus:ring-2 focus:ring-primary/20 dark:bg-slate-800"
          />
        </div>

        <nav className="flex items-center gap-6">
          {links.map((link) => {
            const isActive = link.to === activePath

            return (
              <Link
                key={link.to}
                to={link.to}
                className={
                  isActive
                    ? 'border-b-2 border-violet-600 pb-1 text-sm font-bold uppercase tracking-widest text-violet-900'
                    : 'text-sm font-medium uppercase tracking-widest text-slate-500 transition-all hover:text-violet-600 dark:text-slate-400'
                }
              >
                {link.label}
              </Link>
            )
          })}
        </nav>
      </div>

      <div className="ml-10 flex items-center gap-6">
        <button className="relative text-slate-500 transition-colors hover:text-primary" type="button">
          <span className="material-symbols-outlined">notifications</span>
          <span className="absolute right-0 top-0 h-2 w-2 rounded-full border-2 border-slate-50 bg-error" />
        </button>

        <div className="h-10 w-10 overflow-hidden rounded-full border-2 border-primary/20">
          <img
            alt="User profile"
            className="h-full w-full object-cover"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuATWUlxPSJpb86r1ixFqY1fXpEkER9WE3n4BiiJqRbi3GesDCNxwGE41d274FwD3m3p98dlqcx3PGPpj99rF26yxuws0wIyNU_gt0YiewB6xuJ7ALb_WCjC8YbAnu7-1vKDpfkBxH7MhD4iu_QLpfNU6VSZ4MruwTLhCwuoJXs1GYcW6n2Cc-JxO-P3xewuHZPP9oadxTrNRPzkiZo9ebrGapJolkp4Ee4i9tjJ3rCV-QcVoJWtP22nPrZ6SUlCT7chDlQdzs5ayzv3"
          />
        </div>

        <Link
          to="/login"
          className="font-['Inter'] text-xs font-bold uppercase tracking-widest text-slate-500 transition-colors hover:text-error dark:text-slate-400"
        >
          Sign Out
        </Link>
      </div>
    </header>
  )
}
