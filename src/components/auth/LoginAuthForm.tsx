import { Link } from 'react-router-dom'

const ROLE_HINTS = ['ADMIN', 'EDITOR', 'ARCHIVIST'] as const

export function LoginAuthForm() {
  return (
    <>
      <form className="space-y-6">
        <div className="space-y-1.5">
          <label className="ml-1 text-[11px] font-bold uppercase tracking-widest text-slate-400" htmlFor="email">
            Email Address
          </label>
          <div className="relative group">
            <input
              className="w-full rounded-xl border-2 border-transparent bg-surface-container-low px-5 py-4 text-sm font-medium text-on-surface outline-none transition-all focus:border-primary/20 focus:bg-white focus:ring-0"
              id="email"
              placeholder="curator@ark.edu"
              type="email"
            />
            <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 scale-75 text-emerald-500 opacity-0">
              check_circle
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between px-1">
            <label className="text-[11px] font-bold uppercase tracking-widest text-slate-400" htmlFor="password">
              Password
            </label>
            <Link className="text-[11px] font-bold text-primary hover:underline" to="/login">
              Forgot Password?
            </Link>
          </div>
          <div className="relative">
            <input
              className="w-full rounded-xl border-2 border-error/20 bg-surface-container-low px-5 py-4 text-sm font-medium text-on-surface outline-none transition-all focus:border-error focus:ring-0"
              id="password"
              placeholder="••••••••"
              type="password"
            />
            <span className="material-symbols-outlined absolute right-4 top-1/2 -translate-y-1/2 scale-75 text-error">error</span>
          </div>
          <p className="ml-1 mt-1.5 text-[10px] font-semibold text-error">The password you entered is incorrect.</p>
        </div>

        <div className="flex items-center gap-3 py-2">
          <input
            className="h-5 w-5 cursor-pointer rounded-md border-slate-200 text-primary transition-all focus:ring-primary/20"
            id="remember"
            type="checkbox"
          />
          <label className="cursor-pointer text-xs font-medium text-slate-500" htmlFor="remember">
            Stay signed in for 30 days
          </label>
        </div>

        <button
          className="group flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-4 font-bold text-white shadow-lg shadow-primary/20 transition-all hover:bg-violet-800"
          type="submit"
        >
          <span>Sign into Dashboard</span>
          <span className="material-symbols-outlined text-sm transition-transform group-hover:translate-x-1">arrow_forward</span>
        </button>
      </form>

      <div className="mt-16">
        <p className="mb-4 px-1 text-[10px] font-bold uppercase tracking-widest text-slate-400">Select Role Hint</p>
        <div className="flex flex-wrap gap-2">
          {ROLE_HINTS.map((role) => (
            <button
              key={role}
              className="rounded-full bg-surface-container-high px-4 py-2 text-[10px] font-bold text-slate-600 transition-all hover:bg-primary/10 hover:text-primary"
              type="button"
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-12 flex items-start gap-4 rounded-xl border border-slate-100 bg-surface-container-lowest p-5">
        <span className="material-symbols-outlined mt-0.5 scale-90 text-slate-400">verified_user</span>
        <p className="text-[10px] font-medium italic leading-relaxed text-slate-400">
          Security protocol active. All curator login attempts are encrypted and logged for auditing. Version 4.2.0 secure-node
          handshake required.
        </p>
      </div>
    </>
  )
}