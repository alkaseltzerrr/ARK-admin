export type AdminNavItem = {
  label: string
  to: string
  icon: string
}

export const ADMIN_SIDEBAR_ITEMS: AdminNavItem[] = [
  { label: 'Dashboard', to: '/dashboard', icon: 'dashboard' },
  { label: 'Project Library', to: '/thesis/manage', icon: 'library_books' },
  { label: 'Learning Materials', to: '/materials/manage', icon: 'school' },
  { label: 'Catalog Sync', to: '/materials/upload', icon: 'sync' },
  { label: 'User Management', to: '/thesis/upload', icon: 'group' },
]

export const ADMIN_TOP_LINKS: AdminNavItem[] = [
  { label: 'Classroom', to: '/materials/manage', icon: 'school' },
  { label: 'Thesis Papers', to: '/thesis/manage', icon: 'library_books' },
  { label: 'Media', to: '/materials/upload', icon: 'perm_media' },
]