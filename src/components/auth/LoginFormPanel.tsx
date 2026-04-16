import { LoginAuthForm } from './LoginAuthForm'

export function LoginFormPanel() {
  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-y-auto bg-surface p-8 md:p-12 xl:p-20 lg:w-1/3">
      <div className="w-full max-w-md">
        <div className="mb-12 flex items-center gap-3 lg:hidden">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary">
            <span className="material-symbols-outlined text-white" style={{ fontVariationSettings: '"FILL" 1' }}>
              architecture
            </span>
          </div>
          <h1 className="text-xl font-black tracking-tighter text-on-surface">ARK Admin</h1>
        </div>

        <div className="mb-10">
          <h3 className="mb-2 text-3xl font-black tracking-tighter text-on-surface">Sign In</h3>
          <p className="text-sm font-medium text-slate-500">Access the curator management portal.</p>
        </div>

        <LoginAuthForm />
      </div>
    </div>
  )
}