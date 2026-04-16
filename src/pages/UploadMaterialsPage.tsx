import { Link } from 'react-router-dom'
import { AdminPageLayout } from '../components/admin/AdminPageLayout'

export default function UploadMaterialsPage() {
  return (
    <AdminPageLayout
      activeSidebarPath="/materials/upload"
      activeTopPath="/materials/upload"
      searchPlaceholder="Search Materials, Lectures, Archives..."
      contentClassName="px-12 py-10"
    >
      <div className="mb-10 flex flex-col gap-2">
        <Link to="/materials/manage" className="w-fit flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary hover:-translate-x-1 transition-transform">
          <span className="material-symbols-outlined text-sm">arrow_back</span>
          Back to Learning Materials
        </Link>
        <h2 className="text-4xl font-extrabold tracking-tight text-on-surface">Upload Classroom Material</h2>
        <p className="max-w-2xl text-on-surface-variant">Publish lectures, studio briefs, handouts, and references for institutional repository.</p>
      </div>

      <div className="grid grid-cols-12 gap-10">
        <div className="col-span-12 space-y-8 lg:col-span-8">
          <section className="rounded-xl border-2 border-dashed border-primary/20 bg-primary/5 p-12 text-center hover:bg-primary/10 transition-colors">
            <span className="material-symbols-outlined text-5xl text-primary">upload_file</span>
            <h3 className="mt-5 text-xl font-bold">Drop classroom assets here</h3>
            <p className="mt-2 text-sm text-on-surface-variant">PDF, ZIP, JPG, MP4 • max 2GB per file.</p>
            <button className="mt-6 rounded-full bg-primary px-8 py-3 font-bold text-white shadow-md" type="button">
              Bulk File Picker
            </button>
          </section>

          <section className="rounded-xl bg-surface-container-lowest p-8 shadow-[0_4px_24px_-1px_rgba(0,0,0,0.02)]">
            <h4 className="mb-6 text-xs font-black uppercase tracking-widest text-on-surface-variant">Material Classification</h4>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <label className="space-y-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                Material Type
                <select className="w-full rounded-xl bg-surface-container-low px-6 py-4 text-sm font-semibold">
                  <option>Lecture Notes</option>
                  <option>Studio Brief</option>
                  <option>Rubric</option>
                </select>
              </label>
              <label className="space-y-2 text-xs font-bold uppercase tracking-wider text-slate-500">
                Subject
                <select className="w-full rounded-xl bg-surface-container-low px-6 py-4 text-sm font-semibold">
                  <option>Urban Morphologies</option>
                  <option>Sustainable Tectonics</option>
                  <option>Digital Fabrication</option>
                </select>
              </label>
            </div>
          </section>
        </div>

        <aside className="col-span-12 space-y-6 lg:col-span-4">
          <section className="rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-6">
            <h4 className="mb-3 text-sm font-bold tracking-tight">AI Metadata Suggestions</h4>
            <p className="text-xs text-on-surface-variant">Suggested title: Computational Morphology Workshop v2.</p>
            <button className="mt-4 w-full rounded-lg bg-primary/10 py-3 text-xs font-bold text-primary" type="button">
              Apply Suggestions
            </button>
          </section>

          <section className="rounded-xl border border-outline-variant/20 bg-surface-container-lowest p-6">
            <h4 className="mb-4 text-xs font-black uppercase tracking-widest text-on-surface-variant">Quality Checklist</h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2 text-on-surface"><span className="material-symbols-outlined text-green-600">check_circle</span> Valid format</li>
              <li className="flex items-center gap-2 text-on-surface"><span className="material-symbols-outlined text-green-600">check_circle</span> Studio tagged</li>
              <li className="flex items-center gap-2 text-slate-400"><span className="material-symbols-outlined">circle</span> Accessibility tags</li>
            </ul>
            <button className="mt-6 w-full rounded-full bg-primary py-4 font-bold text-white" type="button">
              Publish Material
            </button>
          </section>
        </aside>
      </div>
    </AdminPageLayout>
  )
}
