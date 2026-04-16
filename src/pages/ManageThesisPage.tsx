import { AdminPageLayout } from '../components/admin/AdminPageLayout'

export default function ManageThesisPage() {
  return (
    <AdminPageLayout
      activeSidebarPath="/thesis/manage"
      activeTopPath="/thesis/manage"
      searchPlaceholder="Search repositories..."
      contentClassName="px-12 py-10"
    >
      <section className="mb-12 grid grid-cols-1 gap-8 md:grid-cols-3">
        <article className="h-48 rounded-xl bg-primary p-8 text-white shadow-lg">
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-80">Total Projects</p>
          <h3 className="mt-2 text-5xl font-black">1,284</h3>
          <p className="mt-4 text-xs">+12.5% from last semester</p>
        </article>
        <article className="h-48 rounded-xl border border-outline-variant/10 bg-surface-container-lowest p-8">
          <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Pending Review</p>
          <h3 className="mt-2 text-5xl font-black text-primary">42</h3>
          <p className="mt-4 text-xs text-on-surface-variant">8 require urgent attention</p>
        </article>
        <article className="h-48 rounded-xl border border-outline-variant/10 bg-surface-container-lowest p-8">
          <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Published</p>
          <h3 className="mt-2 text-5xl font-black text-secondary">891</h3>
          <p className="mt-4 text-xs text-on-surface-variant">All indexed in digital library</p>
        </article>
      </section>

      <section className="rounded-xl border border-outline-variant/10 bg-surface-container-lowest shadow-sm overflow-hidden">
        <header className="flex items-center justify-between border-b border-outline-variant/10 bg-surface-container-low p-4">
          <h4 className="text-sm font-bold text-on-surface">Active Thesis Projects</h4>
          <button className="rounded-full bg-primary px-4 py-2 text-xs font-bold text-white" type="button">
            New Project
          </button>
        </header>

        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-outline-variant/10 bg-surface-container-low">
              <th className="p-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Project</th>
              <th className="p-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Student</th>
              <th className="p-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Advisor</th>
              <th className="p-4 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/5">
            <tr className="hover:bg-surface-container-low transition-colors">
              <td className="p-4 text-sm font-bold text-on-surface">Vertical Forests in Neo-Tokyo</td>
              <td className="p-4 text-sm text-on-surface">Kenji Sato</td>
              <td className="p-4 text-sm text-on-surface-variant">Dr. Aris Thorne</td>
              <td className="p-4 text-xs font-bold text-primary">85% Complete</td>
            </tr>
            <tr className="hover:bg-surface-container-low transition-colors">
              <td className="p-4 text-sm font-bold text-on-surface">Acoustic Landscapes</td>
              <td className="p-4 text-sm text-on-surface">Maya Lin-Kovacs</td>
              <td className="p-4 text-sm text-on-surface-variant">Prof. Julian Vane</td>
              <td className="p-4 text-xs font-bold text-secondary">Verified</td>
            </tr>
            <tr className="hover:bg-surface-container-low transition-colors">
              <td className="p-4 text-sm font-bold text-on-surface">The Digital Atheneum</td>
              <td className="p-4 text-sm text-on-surface">Liam O'Connor</td>
              <td className="p-4 text-sm text-on-surface-variant">Dr. Sarah Jenkins</td>
              <td className="p-4 text-xs font-bold text-on-surface-variant">45% Draft</td>
            </tr>
          </tbody>
        </table>
      </section>
    </AdminPageLayout>
  )
}
