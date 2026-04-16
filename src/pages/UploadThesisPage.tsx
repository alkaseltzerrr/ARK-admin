import { AdminPageLayout } from '../components/admin/AdminPageLayout'

export default function UploadThesisPage() {
  return (
    <AdminPageLayout
      activeSidebarPath="/thesis/upload"
      activeTopPath="/thesis/manage"
      searchPlaceholder="Search Thesis Library..."
      contentClassName="px-12 py-10"
    >
      <div className="mb-12 max-w-5xl">
        <span className="mb-4 block text-sm font-bold uppercase tracking-[0.3em] text-primary">Submission Portal</span>
        <h1 className="mb-6 text-5xl font-extrabold leading-none tracking-tight text-on-surface">Upload Thesis Project</h1>
        <p className="max-w-2xl text-lg leading-relaxed text-on-surface-variant">Curate architectural legacy with complete metadata and media assets.</p>
      </div>

      <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
        <aside className="space-y-8 lg:col-span-1">
          <section className="rounded-lg bg-surface-container-low p-8">
            <h3 className="mb-8 text-xs font-bold uppercase tracking-widest text-on-surface">Submission Steps</h3>
            <ol className="space-y-6 text-sm">
              <li className="font-bold text-primary">1. Core Identity</li>
              <li className="text-on-surface-variant">2. Contextual Meta</li>
              <li className="text-on-surface-variant">3. Media Vault</li>
            </ol>
          </section>

          <section className="rounded-lg bg-primary-container p-8 text-on-primary-container">
            <h4 className="text-base font-bold">Curator Tip</h4>
            <p className="mt-2 text-sm opacity-80">High-resolution thumbnails increase catalog visibility by up to 40%.</p>
          </section>
        </aside>

        <div className="space-y-8 lg:col-span-2">
          <section className="rounded-lg bg-surface-container-lowest p-10 shadow-[0px_10px_30px_rgba(24,28,30,0.04)]">
            <h2 className="mb-8 border-b border-surface-container pb-4 text-xl font-bold text-on-surface">Core Project Identity</h2>
            <div className="space-y-6">
              <input className="w-full rounded-md border border-outline-variant/20 bg-surface-container-low px-4 py-3" placeholder="Project title" type="text" />
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <input className="w-full rounded-md border border-outline-variant/20 bg-surface-container-low px-4 py-3" placeholder="Authors" type="text" />
                <select className="w-full rounded-md border border-outline-variant/20 bg-surface-container-low px-4 py-3">
                  <option>2024</option>
                  <option>2023</option>
                </select>
              </div>
              <input className="w-full rounded-md border border-outline-variant/20 bg-surface-container-low px-4 py-3" placeholder="University / Studio" type="text" />
            </div>
          </section>

          <section className="rounded-lg bg-surface-container-lowest p-10 shadow-[0px_10px_30px_rgba(24,28,30,0.04)]">
            <h2 className="mb-8 border-b border-surface-container pb-4 text-xl font-bold text-on-surface">Contextual Narrative</h2>
            <textarea
              className="w-full resize-none rounded-md border border-outline-variant/20 bg-surface-container-low px-4 py-3"
              rows={6}
              placeholder="Abstract and architectural method..."
            />
          </section>

          <section className="rounded-lg bg-surface-container-lowest p-10 shadow-[0px_10px_30px_rgba(24,28,30,0.04)]">
            <h2 className="mb-8 border-b border-surface-container pb-4 text-xl font-bold text-on-surface">Media Vault</h2>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
              <label className="aspect-video cursor-pointer rounded-lg border-2 border-dashed border-outline-variant/30 bg-surface-container-low flex flex-col items-center justify-center">
                <span className="material-symbols-outlined text-4xl text-outline">image</span>
                <span className="mt-2 text-xs font-bold text-on-surface-variant">Hero Thumbnail</span>
                <input className="hidden" type="file" />
              </label>
              <label className="aspect-video cursor-pointer rounded-lg border-2 border-dashed border-outline-variant/30 bg-surface-container-low flex flex-col items-center justify-center">
                <span className="material-symbols-outlined text-4xl text-outline">picture_as_pdf</span>
                <span className="mt-2 text-xs font-bold text-on-surface-variant">Thesis PDF</span>
                <input className="hidden" type="file" />
              </label>
            </div>
          </section>

          <div className="flex items-center justify-end gap-4">
            <button className="rounded-full bg-surface-container-high px-8 py-4 font-bold text-on-surface-variant" type="button">
              Save Draft
            </button>
            <button className="rounded-full bg-primary px-10 py-4 font-bold text-white shadow-lg shadow-primary/20" type="button">
              Publish Project
            </button>
          </div>
        </div>
      </div>
    </AdminPageLayout>
  )
}
