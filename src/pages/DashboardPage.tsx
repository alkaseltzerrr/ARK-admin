import { AdminPageLayout } from '../components/admin/AdminPageLayout'

export default function DashboardPage() {
  return (
    <AdminPageLayout
      activeSidebarPath="/dashboard"
      activeTopPath="/materials/manage"
      searchPlaceholder="Search Archives..."
      contentClassName="px-12 py-10"
    >
      <section className="relative mb-12 min-h-[320px] overflow-hidden rounded-xl bg-primary p-10 flex flex-col justify-end">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-tr from-primary via-primary/80 to-transparent z-10" />
          <img
            alt="Architectural abstraction"
            className="h-full w-full object-cover"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuBSK2GpuxtfQXekVILfNcg7-IzdaeTCQkrjedUvKsGElsLoB0nieBpLF5EXsEVR88nFFYO8rJASruhWM6_bPK585PmxKUOBlafpzFVLlka6_t3XeYJqHAwoMrUftLWkhZeIr62iRDbbg6BxwU_iaKkz87Z-lz9cL28yTD8MrqBdzW-awDAfjKnG3LhznDzdMmUe6MgeO-_JJGjZD_j8ceR_ZVuw5FtU1tFaoWp_CMrQiD_L8wk5cBBS1PQGm3zrlwVZiOLgYLdQ32GQ"
          />
        </div>

        <div className="relative z-20 max-w-2xl">
          <span className="mb-4 block text-[10px] font-black uppercase tracking-[0.3em] text-violet-200">System Snapshot</span>
          <h2 className="mb-6 text-5xl font-extrabold leading-tight tracking-tighter text-white">Curating Future of Architectural Education.</h2>
          <div className="flex gap-4">
            <button className="rounded-full bg-white px-6 py-3 text-sm font-bold text-primary hover:scale-95 transition-transform" type="button">
              Upload New Project
            </button>
            <button className="rounded-full border border-white/20 bg-white/10 px-6 py-3 text-sm font-bold text-white hover:bg-white/20 transition-all" type="button">
              Sync Catalog
            </button>
          </div>
        </div>
      </section>

      <section className="mb-12 grid grid-cols-12 gap-8">
        <article className="col-span-12 rounded-xl bg-surface-container-lowest p-8 shadow-[0px_10px_30px_rgba(24,28,30,0.04)] md:col-span-4">
          <p className="mb-1 text-sm font-medium text-slate-500">Thesis Projects</p>
          <h3 className="text-4xl font-black text-on-surface">1,284</h3>
          <p className="mt-4 text-[10px] uppercase tracking-wider text-emerald-600">+12 this week</p>
        </article>

        <article className="col-span-12 rounded-xl bg-surface-container-lowest p-8 shadow-[0px_10px_30px_rgba(24,28,30,0.04)] md:col-span-4">
          <p className="mb-1 text-sm font-medium text-slate-500">Classroom Materials</p>
          <h3 className="text-4xl font-black text-on-surface">452</h3>
          <p className="mt-4 text-xs text-slate-400">Active resources across 14 architectural departments.</p>
        </article>

        <article className="col-span-12 rounded-xl bg-violet-900 p-8 text-white shadow-[0px_10px_30px_rgba(83,42,168,0.2)] md:col-span-4">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-violet-200">Catalog Live Sync</p>
          <h3 className="text-2xl font-bold">Sync Operational</h3>
          <p className="mt-2 text-sm text-violet-300">Last successful handshake: 4 minutes ago.</p>
        </article>
      </section>

      <section className="rounded-xl bg-surface-container-low p-10">
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight text-on-surface">Curation Activity</h2>
            <p className="text-sm text-slate-500">Real-time repository updates and system events.</p>
          </div>
          <button className="text-xs font-bold text-primary hover:underline" type="button">
            View Full Archive
          </button>
        </div>

        <div className="space-y-4">
          <div className="rounded-lg bg-surface-container-lowest p-6 hover:bg-slate-50 transition-colors">
            <h4 className="text-sm font-bold text-on-surface">Modernist Adaptation - Thesis Submission</h4>
            <p className="text-xs text-slate-500">Uploaded by Sarah Jenkins • Architecture Dept.</p>
          </div>
          <div className="rounded-lg bg-surface-container-lowest p-6 hover:bg-slate-50 transition-colors">
            <h4 className="text-sm font-bold text-on-surface">Lecture Series: Brutalist Shadows</h4>
            <p className="text-xs text-slate-500">New video content added to Classroom Materials.</p>
          </div>
          <div className="rounded-lg bg-surface-container-lowest p-6 hover:bg-slate-50 transition-colors">
            <h4 className="text-sm font-bold text-on-surface">Mobile Catalog Sync Complete</h4>
            <p className="text-xs text-slate-500">Version 4.2.0 pushed to all edge nodes successfully.</p>
          </div>
        </div>
      </section>
    </AdminPageLayout>
  )
}
