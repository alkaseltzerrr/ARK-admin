import type { PropsWithChildren } from 'react'
import { AdminSidebar } from './AdminSidebar'
import { AdminTopBar } from './AdminTopBar'
import { ADMIN_SIDEBAR_ITEMS, ADMIN_TOP_LINKS } from './navigation'

type AdminPageLayoutProps = PropsWithChildren<{
  activeSidebarPath: string
  activeTopPath: string
  searchPlaceholder: string
  contentClassName?: string
}>

export function AdminPageLayout({
  activeSidebarPath,
  activeTopPath,
  searchPlaceholder,
  contentClassName,
  children,
}: AdminPageLayoutProps) {
  return (
    <div className="min-h-screen bg-surface">
      <AdminSidebar items={ADMIN_SIDEBAR_ITEMS} activePath={activeSidebarPath} />

      <div className="ml-72 min-h-screen">
        <AdminTopBar links={ADMIN_TOP_LINKS} activePath={activeTopPath} searchPlaceholder={searchPlaceholder} />
        <main className={contentClassName ?? 'px-12 py-10'}>{children}</main>
      </div>
    </div>
  )
}
