import { AdminPageLayout } from '../components/admin/AdminPageLayout'

export default function ManageMaterialsPage() {
  return (
    <AdminPageLayout
      activeSidebarPath="/materials/manage"
      activeTopPath="/materials/manage"
      searchPlaceholder="Search Materials, Lectures, Archives..."
      contentClassName="px-12 py-10 space-y-10"
    >
      <section className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <span className="mb-3 block text-xs font-bold uppercase tracking-[0.3em] text-primary">Educational Repository</span>
          <h2 className="mb-4 text-5xl font-extrabold tracking-tight text-on-surface">Learning Materials</h2>
          <p className="max-w-2xl text-on-surface-variant">Curated architectural pedagogy and technical resources for students and practitioners.</p>
        </div>
        <button className="self-start rounded-full bg-primary px-8 py-4 font-bold text-white shadow-lg transition-all hover:bg-surface-tint active:scale-95 md:self-end" type="button">
          Add Material
        </button>
      </section>

      <section className="rounded-xl bg-surface-container-low p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button className="rounded-md bg-primary px-5 py-2 text-sm font-semibold text-white" type="button">
            All Resources
          </button>
          <button className="text-sm font-medium text-slate-500 hover:text-primary" type="button">
            Lecture Notes
          </button>
          <button className="text-sm font-medium text-slate-500 hover:text-primary" type="button">
            Reading Lists
          </button>
        </div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Fall 2024 • Urban Morphologies</p>
      </section>

      <section className="grid grid-cols-1 gap-8 md:grid-cols-3 lg:grid-cols-4">
        <article className="rounded-xl bg-surface-container-lowest p-8 shadow-sm md:col-span-2">
          <span className="inline-flex rounded-full bg-primary-fixed px-4 py-1 text-[10px] font-black uppercase tracking-widest text-on-primary-fixed-variant">
            Featured Module
          </span>
          <h3 className="mt-8 text-3xl font-bold tracking-tight">Parametric Urbanism: Synthesis of Data and Form</h3>
          <p className="mt-4 text-sm leading-loose text-on-surface-variant">Comprehensive 12-week syllabus with parametric modeling scripts and case studies.</p>
          <button className="mt-6 rounded-full bg-primary px-6 py-3 text-sm font-bold text-white" type="button">
            Download Package (450MB)
          </button>
        </article>

        <article className="rounded-xl border border-outline-variant/10 bg-surface-container-lowest p-6 shadow-sm">
          <h4 className="text-lg font-bold">Sustainable Materials Checklist</h4>
          <p className="mt-2 text-sm text-on-surface-variant">Guide for carbon footprint evaluation in structural materials.</p>
        </article>

        <article className="rounded-xl border border-outline-variant/10 bg-surface-container-lowest p-6 shadow-sm">
          <h4 className="text-lg font-bold">Rhino-Grasshopper Library</h4>
          <p className="mt-2 text-sm text-on-surface-variant">Institutional component repositories for facade modeling.</p>
        </article>

        <article className="rounded-xl bg-surface-container-low p-6 md:col-span-2">
          <h5 className="text-xs font-black uppercase tracking-widest text-on-surface-variant">Upcoming Assignments</h5>
          <div className="mt-4 space-y-3">
            <div className="rounded-lg bg-surface-container-lowest p-4">
              <p className="text-sm font-bold">Site Analysis: Tiergarten District</p>
              <p className="text-xs text-slate-400">Due in 4 days • Studio III</p>
            </div>
            <div className="rounded-lg bg-surface-container-lowest p-4">
              <p className="text-sm font-bold">Drafting Standards Manual v2.1</p>
              <p className="text-xs text-slate-400">Updated June 2024 • All Levels</p>
            </div>
          </div>
        </article>

        <article className="rounded-xl bg-violet-900 p-8 text-center text-white">
          <span className="text-xs font-bold uppercase tracking-widest text-violet-300">Archive Utilization</span>
          <p className="mt-3 text-5xl font-black">1,248</p>
          <p className="mt-3 text-[10px] leading-relaxed text-violet-200/70">Resources downloaded by students this semester.</p>
        </article>
      </section>
    </AdminPageLayout>
  )
}
