import axios, { AxiosError } from 'axios'
import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import MediaModule from './modules/MediaModule'
import OverviewModule from './modules/OverviewModule'
import PapersModule from './modules/PapersModule'
import SyncModule from './modules/SyncModule'
import './App.css'

type PaperStatus = 'published' | 'archived' | 'draft'

type PaperImage = {
  url: string
  caption?: string
  order?: number
}

type Paper = {
  _id: string
  title: string
  authors: string[]
  year: number
  university: string
  keywords: string[]
  abstract: string
  pdf_link: string
  status: PaperStatus
  thumbnail_url?: string
  images: PaperImage[]
  deletedAt?: string | null
  revision: number
  createdAt: string
  updatedAt: string
}

type ApiResult = {
  label: string
  ok: boolean
  timestamp: string
  payload: unknown
}

type MobileBootstrapResponse = {
  apiVersion: string
  cursor: string | null
  hasMore?: boolean
  papers: Paper[]
  removedIds: string[]
}

type MobileChangesResponse = {
  apiVersion: string
  cursor: string
  hasMore: boolean
  papers: Paper[]
  removedIds: string[]
}

type MobileMetaResponse = {
  apiVersion: string
  serverTime: string
  recommendedSyncIntervalMinutes: number
  totalPublishedPapers: number
  latestCursor: string | null
  latestPublishedCursor?: string | null
}

type SyncRun = {
  id: string
  mode: 'bootstrap' | 'changes' | 'meta'
  scope: 'single-page' | 'full-run' | 'meta'
  pages: number
  upserts: number
  removed: number
  startCursor: string | null
  endCursor: string | null
  durationMs: number
  timestamp: string
  note?: string
}

type CreatePaperForm = {
  title: string
  authors: string
  year: string
  university: string
  keywords: string
  abstract: string
  status: PaperStatus
  thumbnail_url: string
  pdf_link: string
  images_json: string
}

type UpdatePaperForm = {
  id: string
  title: string
  authors: string
  year: string
  university: string
  keywords: string
  abstract: string
  status: '' | PaperStatus
  thumbnail_url: string
  pdf_link: string
  images_json: string
}

const INPUT_CLASS =
  'field-input'

const TEXTAREA_CLASS = `${INPUT_CLASS} field-textarea`

const BUTTON_CLASS =
  'btn-primary'

const SECONDARY_BUTTON_CLASS =
  'btn-secondary'

const initialCreateForm: CreatePaperForm = {
  title: '',
  authors: '',
  year: String(new Date().getFullYear()),
  university: '',
  keywords: '',
  abstract: '',
  status: 'draft',
  thumbnail_url: '',
  pdf_link: '',
  images_json: '[]',
}

const initialUpdateForm: UpdatePaperForm = {
  id: '',
  title: '',
  authors: '',
  year: '',
  university: '',
  keywords: '',
  abstract: '',
  status: '',
  thumbnail_url: '',
  pdf_link: '',
  images_json: '',
}

const rawApiBase =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ||
  (import.meta.env.VITE_API_URL as string | undefined) ||
  'http://localhost:3000/api'

const normalizeApiBase = (value: string): string => {
  const trimmed = value.trim().replace(/\/+$/, '')
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`
}

const splitByComma = (value: string): string[] =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)

const splitByLines = (value: string): string[] =>
  value
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean)

const parsePositiveInt = (value: string, fallback: number): number => {
  const parsed = Number.parseInt(value, 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

const parseImages = (value: string): PaperImage[] => {
  if (!value.trim()) {
    return []
  }

  const parsed = JSON.parse(value)
  if (!Array.isArray(parsed)) {
    throw new Error('Images JSON must be an array')
  }

  return parsed as PaperImage[]
}

const toMessage = (payload: unknown): string => {
  if (!payload || typeof payload !== 'object') {
    return 'Login failed. Check credentials and try again.'
  }

  const candidate = payload as {
    message?: string
    data?: { error?: string; message?: string }
  }

  return candidate.data?.error ?? candidate.data?.message ?? candidate.message ?? 'Login failed. Check credentials and try again.'
}

const navItems = [
  { to: '/', label: 'Dashboard' },
  { to: '/papers', label: 'Project Library' },
  { to: '/media', label: 'Media Library' },
  { to: '/mobile-sync', label: 'Catalog Sync' },
]

const routeCards = [
  {
    title: 'Project Library',
    path: '/papers',
    text: 'Create and maintain architecture papers, drafts, and published records.',
  },
  {
    title: 'Media Library',
    path: '/media',
    text: 'Manage thumbnails and gallery images for every paper record.',
  },
  {
    title: 'Catalog Sync',
    path: '/mobile-sync',
    text: 'Keep offline and mobile catalogs up to date after content changes.',
  },
]

const pageDescriptions: Record<string, string> = {
  '/': 'Manage architecture program content with clear, task-based tools.',
  '/papers': 'Create, update, and archive architecture paper records.',
  '/media': 'Upload, replace, and organize images used in project records.',
  '/mobile-sync': 'Refresh catalog data delivered to mobile and offline users.',
}

const actionLabels: Record<string, string> = {
  'GET /health': 'Service check completed',
  'POST /api/auth/login': 'Signed in successfully',
  'Session cleared': 'Signed out',
  'GET /api/papers': 'Project list loaded',
  'GET /api/papers/:id': 'Project details opened',
  'POST /api/papers': 'Project created',
  'PUT /api/papers/:id': 'Project updated',
  'DELETE /api/papers/:id': 'Project archived',
  'POST /api/papers/:id/thumbnail': 'Thumbnail updated',
  'POST /api/papers/:id/images': 'Images uploaded',
  'DELETE /api/papers/:id/images': 'Image removed',
  'PUT /api/papers/:id/images/order': 'Image order updated',
  'GET /api/mobile/papers/bootstrap': 'Catalog sync page loaded',
  'SYNC bootstrap (all pages)': 'Full catalog sync completed',
  'GET /api/mobile/papers/changes': 'Incremental changes loaded',
  'SYNC changes (all pages)': 'Full incremental sync completed',
  'GET /api/mobile/sync/meta': 'Sync status checked',
}

const formatActionLabel = (label: string | null): string => {
  if (!label) {
    return 'No recent actions'
  }

  return actionLabels[label] ?? label
}

function App() {
  const apiBase = normalizeApiBase(rawApiBase)
  const serverBase = apiBase.replace(/\/api$/, '')

  const [token, setToken] = useState<string>(() => localStorage.getItem('arkAdminToken') ?? '')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const [createForm, setCreateForm] = useState<CreatePaperForm>(initialCreateForm)
  const [createPdfFile, setCreatePdfFile] = useState<File | null>(null)

  const [updateForm, setUpdateForm] = useState<UpdatePaperForm>(initialUpdateForm)
  const [updatePdfFile, setUpdatePdfFile] = useState<File | null>(null)

  const [deletePaperId, setDeletePaperId] = useState('')

  const [thumbnailPaperId, setThumbnailPaperId] = useState('')
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null)

  const [imagesPaperId, setImagesPaperId] = useState('')
  const [imageFiles, setImageFiles] = useState<File[]>([])
  const [imageCaptions, setImageCaptions] = useState('')
  const [imageStartOrder, setImageStartOrder] = useState('0')

  const [removeImagePaperId, setRemoveImagePaperId] = useState('')
  const [removeImageUrl, setRemoveImageUrl] = useState('')

  const [reorderPaperId, setReorderPaperId] = useState('')
  const [orderedUrls, setOrderedUrls] = useState('')

  const [changesCursor, setChangesCursor] = useState('')
  const [changesLimit, setChangesLimit] = useState('500')
  const [bootstrapCursor, setBootstrapCursor] = useState('')
  const [bootstrapLimit, setBootstrapLimit] = useState('500')

  const [busyAction, setBusyAction] = useState<string | null>(null)
  const [lastResult, setLastResult] = useState<ApiResult | null>(null)
  const [lastSyncMeta, setLastSyncMeta] = useState<MobileMetaResponse | null>(null)
  const [syncRuns, setSyncRuns] = useState<SyncRun[]>([])
  const location = useLocation()
  const isBusy = busyAction !== null
  const currentNav = navItems.find((item) => item.to === location.pathname) ?? navItems[0]
  const pageDescription = pageDescriptions[location.pathname] ?? pageDescriptions['/']

  const dashboardStats = [
    {
      label: 'Work Areas',
      value: String(navItems.length),
      tone: 'neutral',
      note: 'Admin sections available',
    },
    {
      label: 'Session',
      value: token ? 'Active' : 'Signed out',
      tone: token ? 'good' : 'warn',
      note: token ? 'Ready for updates' : 'Sign in required',
    },
    {
      label: 'Recent Activity',
      value: formatActionLabel(busyAction ?? lastResult?.label ?? null),
      tone: 'neutral',
      note: 'Latest admin task',
    },
    {
      label: 'Sync Batch Size',
      value: `${changesLimit || '500'} items`,
      tone: 'neutral',
      note: 'Current incremental sync window',
    },
  ]

  const api = useMemo(() => {
    const client = axios.create({
      baseURL: apiBase,
      timeout: 30000,
    })

    if (token) {
      client.defaults.headers.common.Authorization = `Bearer ${token}`
    }

    return client
  }, [apiBase, token])

  const syncHealth = useMemo(() => {
    const bootstrapRuns = syncRuns.filter((run) => run.mode === 'bootstrap')
    const changesRuns = syncRuns.filter((run) => run.mode === 'changes')

    const totalPages = syncRuns.reduce((sum, run) => sum + run.pages, 0)
    const totalUpserts = syncRuns.reduce((sum, run) => sum + run.upserts, 0)
    const totalRemoved = syncRuns.reduce((sum, run) => sum + run.removed, 0)
    const averageRuntimeMs = syncRuns.length
      ? Math.round(syncRuns.reduce((sum, run) => sum + run.durationMs, 0) / syncRuns.length)
      : 0

    return {
      totalRuns: syncRuns.length,
      bootstrapRuns: bootstrapRuns.length,
      changesRuns: changesRuns.length,
      totalPages,
      totalUpserts,
      totalRemoved,
      averageRuntimeMs,
      lastRun: syncRuns[0] ?? null,
      suggestedIntervalMinutes: lastSyncMeta?.recommendedSyncIntervalMinutes ?? null,
      latestMetaCursor: lastSyncMeta?.latestCursor ?? null,
      latestPublishedMetaCursor: lastSyncMeta?.latestPublishedCursor ?? null,
    }
  }, [syncRuns, lastSyncMeta])

  const saveResult = (label: string, ok: boolean, payload: unknown): void => {
    setLastResult({
      label,
      ok,
      payload,
      timestamp: new Date().toLocaleString(),
    })
  }

  const formatError = (error: unknown): unknown => {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError<{ error?: string; message?: string }>
      return {
        status: axiosError.response?.status,
        data: axiosError.response?.data,
        message: axiosError.message,
      }
    }

    if (error instanceof Error) {
      return { message: error.message }
    }

    return { message: 'Unknown error' }
  }

  const runAction = async (label: string, action: () => Promise<void>): Promise<void> => {
    setBusyAction(label)
    try {
      await action()
    } catch (error) {
      saveResult(label, false, formatError(error))
    } finally {
      setBusyAction(null)
    }
  }

  const recordSyncRun = (run: Omit<SyncRun, 'id' | 'timestamp'>): void => {
    const entry: SyncRun = {
      ...run,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      timestamp: new Date().toLocaleString(),
    }

    setSyncRuns((prev) => [entry, ...prev].slice(0, 12))
  }

  const handleLogin = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    await runAction('POST /api/auth/login', async () => {
      const response = await api.post('/auth/login', {
        username: username.trim(),
        password,
      })

      const nextToken = response.data?.token as string
      localStorage.setItem('arkAdminToken', nextToken)
      setToken(nextToken)
      saveResult('POST /api/auth/login', true, response.data)
    })
  }

  const handleLogout = (): void => {
    localStorage.removeItem('arkAdminToken')
    setToken('')
    saveResult('Session cleared', true, { message: 'Token removed from local storage.' })
  }

  const handleHealth = async (): Promise<void> => {
    await runAction('GET /health', async () => {
      const response = await axios.get(`${serverBase}/health`)
      saveResult('GET /health', true, response.data)
    })
  }

  const handleCreatePaper = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()

    await runAction('POST /api/papers', async () => {
      const authors = splitByComma(createForm.authors)
      const keywords = splitByComma(createForm.keywords)

      if (!createPdfFile && !createForm.pdf_link.trim()) {
        throw new Error('Provide either a PDF file upload or a direct PDF URL.')
      }

      const formData = new FormData()
      formData.append('title', createForm.title.trim())
      formData.append('authors', JSON.stringify(authors))
      formData.append('year', String(Number(createForm.year)))
      formData.append('university', createForm.university.trim())
      formData.append('keywords', JSON.stringify(keywords))
      formData.append('abstract', createForm.abstract.trim())
      formData.append('status', createForm.status)

      if (createForm.thumbnail_url.trim()) {
        formData.append('thumbnail_url', createForm.thumbnail_url.trim())
      }

      if (createPdfFile) {
        formData.append('pdf_file', createPdfFile)
      } else {
        formData.append('pdf_link', createForm.pdf_link.trim())
      }

      const images = parseImages(createForm.images_json)
      if (images.length > 0) {
        formData.append('images', JSON.stringify(images))
      }

      const response = await api.post('/papers', formData)
      saveResult('POST /api/papers', true, response.data)
    })
  }

  const handleUpdatePaper = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()

    await runAction('PUT /api/papers/:id', async () => {
      const id = updateForm.id.trim()
      if (!id) {
        throw new Error('Paper ID is required for updates.')
      }

      const formData = new FormData()

      if (updateForm.title.trim()) formData.append('title', updateForm.title.trim())
      if (updateForm.authors.trim()) formData.append('authors', JSON.stringify(splitByComma(updateForm.authors)))
      if (updateForm.year.trim()) formData.append('year', String(Number(updateForm.year)))
      if (updateForm.university.trim()) formData.append('university', updateForm.university.trim())
      if (updateForm.keywords.trim()) formData.append('keywords', JSON.stringify(splitByComma(updateForm.keywords)))
      if (updateForm.abstract.trim()) formData.append('abstract', updateForm.abstract.trim())
      if (updateForm.status) formData.append('status', updateForm.status)
      if (updateForm.thumbnail_url.trim()) formData.append('thumbnail_url', updateForm.thumbnail_url.trim())
      if (updateForm.pdf_link.trim()) formData.append('pdf_link', updateForm.pdf_link.trim())
      if (updatePdfFile) formData.append('pdf_file', updatePdfFile)

      if (updateForm.images_json.trim()) {
        const images = parseImages(updateForm.images_json)
        formData.append('images', JSON.stringify(images))
      }

      if ([...formData.keys()].length === 0) {
        throw new Error('No updates to submit. Add at least one field.')
      }

      const response = await api.put(`/papers/${id}`, formData)
      saveResult('PUT /api/papers/:id', true, response.data)
    })
  }

  const handleDeletePaper = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()

    await runAction('DELETE /api/papers/:id', async () => {
      const response = await api.delete(`/papers/${deletePaperId.trim()}`)
      saveResult('DELETE /api/papers/:id', true, response.data)
    })
  }

  const handleUploadThumbnail = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()

    await runAction('POST /api/papers/:id/thumbnail', async () => {
      if (!thumbnailFile) {
        throw new Error('Select a thumbnail file before uploading.')
      }

      const formData = new FormData()
      formData.append('thumbnail_file', thumbnailFile)

      const response = await api.post(`/papers/${thumbnailPaperId.trim()}/thumbnail`, formData)
      saveResult('POST /api/papers/:id/thumbnail', true, response.data)
    })
  }

  const handleUploadImages = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()

    await runAction('POST /api/papers/:id/images', async () => {
      if (imageFiles.length === 0) {
        throw new Error('Select at least one image file.')
      }

      const startOrder = Number(imageStartOrder)
      const orderStart = Number.isFinite(startOrder) ? startOrder : 0
      const captions = splitByLines(imageCaptions)

      const formData = new FormData()
      imageFiles.forEach((file) => {
        formData.append('image_files', file)
      })

      const imageMeta = imageFiles.map((_, idx) => ({
        caption: captions[idx],
        order: orderStart + idx,
      }))
      formData.append('image_meta', JSON.stringify(imageMeta))

      const response = await api.post(`/papers/${imagesPaperId.trim()}/images`, formData)
      saveResult('POST /api/papers/:id/images', true, response.data)
    })
  }

  const handleRemoveImage = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()

    await runAction('DELETE /api/papers/:id/images', async () => {
      const response = await api.delete(`/papers/${removeImagePaperId.trim()}/images`, {
        data: { url: removeImageUrl.trim() },
      })
      saveResult('DELETE /api/papers/:id/images', true, response.data)
    })
  }

  const handleReorderImages = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()

    await runAction('PUT /api/papers/:id/images/order', async () => {
      const urls = splitByLines(orderedUrls)
      if (urls.length === 0) {
        throw new Error('Enter at least one image URL to reorder.')
      }

      const response = await api.put(`/papers/${reorderPaperId.trim()}/images/order`, {
        orderedUrls: urls,
      })
      saveResult('PUT /api/papers/:id/images/order', true, response.data)
    })
  }

  const handleMobileBootstrap = async (): Promise<void> => {
    await runAction('GET /api/mobile/papers/bootstrap', async () => {
      const startedAt = Date.now()
      const limit = parsePositiveInt(bootstrapLimit, 500)
      const cursor = bootstrapCursor.trim()

      const response = await api.get<MobileBootstrapResponse>('/mobile/papers/bootstrap', {
        params: {
          limit,
          cursor: cursor || undefined,
        },
      })

      if (response.data.cursor) {
        setBootstrapCursor(response.data.cursor)
      }

      recordSyncRun({
        mode: 'bootstrap',
        scope: 'single-page',
        pages: 1,
        upserts: response.data.papers.length,
        removed: response.data.removedIds.length,
        startCursor: cursor || null,
        endCursor: response.data.cursor,
        durationMs: Date.now() - startedAt,
        note: response.data.hasMore ? 'More pages available' : 'Completed page fetch',
      })

      saveResult('GET /api/mobile/papers/bootstrap', true, response.data)
    })
  }

  const handleMobileBootstrapAllPages = async (): Promise<void> => {
    await runAction('SYNC bootstrap (all pages)', async () => {
      const startedAt = Date.now()
      const limit = parsePositiveInt(bootstrapLimit, 500)
      const initialCursor = bootstrapCursor.trim() || ''
      let nextCursor = initialCursor
      let hasMore = true
      let pageCount = 0
      let totalPapers = 0
      const samplePaperIds: string[] = []

      while (hasMore) {
        const response = await api.get<MobileBootstrapResponse>('/mobile/papers/bootstrap', {
          params: {
            limit,
            cursor: nextCursor || undefined,
          },
        })

        pageCount += 1
        totalPapers += response.data.papers.length

        if (samplePaperIds.length < 10) {
          response.data.papers.forEach((paper) => {
            if (samplePaperIds.length < 10) {
              samplePaperIds.push(paper._id)
            }
          })
        }

        nextCursor = response.data.cursor ?? nextCursor
        hasMore = Boolean(response.data.hasMore)

        if (pageCount > 500) {
          throw new Error('Sync loop aborted after 500 pages for safety.')
        }
      }

      setBootstrapCursor(nextCursor)

      recordSyncRun({
        mode: 'bootstrap',
        scope: 'full-run',
        pages: pageCount,
        upserts: totalPapers,
        removed: 0,
        startCursor: initialCursor || null,
        endCursor: nextCursor || null,
        durationMs: Date.now() - startedAt,
        note: `Limit ${limit}`,
      })

      saveResult('SYNC bootstrap (all pages)', true, {
        pageCount,
        totalPapers,
        finalCursor: nextCursor,
        samplePaperIds,
      })
    })
  }

  const handleMobileChanges = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()

    await runAction('GET /api/mobile/papers/changes', async () => {
      const startedAt = Date.now()
      const sinceCursor = changesCursor.trim()
      const response = await api.get<MobileChangesResponse>('/mobile/papers/changes', {
        params: {
          since: sinceCursor,
          limit: parsePositiveInt(changesLimit, 500),
        },
      })

      setChangesCursor(response.data.cursor)

      recordSyncRun({
        mode: 'changes',
        scope: 'single-page',
        pages: 1,
        upserts: response.data.papers.length,
        removed: response.data.removedIds.length,
        startCursor: sinceCursor || null,
        endCursor: response.data.cursor,
        durationMs: Date.now() - startedAt,
        note: response.data.hasMore ? 'More pages available' : 'Reached latest page',
      })

      saveResult('GET /api/mobile/papers/changes', true, response.data)
    })
  }

  const handleMobileChangesAllPages = async (): Promise<void> => {
    await runAction('SYNC changes (all pages)', async () => {
      const startedAt = Date.now()
      const since = changesCursor.trim()
      if (!since) {
        throw new Error('Since cursor is required before running full incremental sync.')
      }

      const limit = parsePositiveInt(changesLimit, 500)
      let nextCursor = since
      let hasMore = true
      let pageCount = 0
      let upsertCount = 0
      let removedCount = 0

      while (hasMore) {
        const response = await api.get<MobileChangesResponse>('/mobile/papers/changes', {
          params: {
            since: nextCursor,
            limit,
          },
        })

        pageCount += 1
        upsertCount += response.data.papers.length
        removedCount += response.data.removedIds.length
        nextCursor = response.data.cursor
        hasMore = response.data.hasMore

        if (pageCount > 500) {
          throw new Error('Incremental sync loop aborted after 500 pages for safety.')
        }
      }

      setChangesCursor(nextCursor)

      recordSyncRun({
        mode: 'changes',
        scope: 'full-run',
        pages: pageCount,
        upserts: upsertCount,
        removed: removedCount,
        startCursor: since,
        endCursor: nextCursor,
        durationMs: Date.now() - startedAt,
        note: `Limit ${limit}`,
      })

      saveResult('SYNC changes (all pages)', true, {
        pageCount,
        upsertCount,
        removedCount,
        finalCursor: nextCursor,
      })
    })
  }

  const handleMobileMeta = async (): Promise<void> => {
    await runAction('GET /api/mobile/sync/meta', async () => {
      const startedAt = Date.now()
      const response = await api.get<MobileMetaResponse>('/mobile/sync/meta')

      setLastSyncMeta(response.data)

      if (response.data.latestCursor) {
        setChangesCursor(response.data.latestCursor)
      }

      recordSyncRun({
        mode: 'meta',
        scope: 'meta',
        pages: 0,
        upserts: 0,
        removed: 0,
        startCursor: null,
        endCursor: response.data.latestCursor,
        durationMs: Date.now() - startedAt,
        note: `Suggested interval ${response.data.recommendedSyncIntervalMinutes}m`,
      })

      saveResult('GET /api/mobile/sync/meta', true, response.data)
    })
  }

  const loginErrorMessage =
    !token && lastResult && !lastResult.ok && lastResult.label === 'POST /api/auth/login'
      ? toMessage(lastResult.payload)
      : null

  if (!token) {
    return (
      <div className="auth-gate">
        <section className="auth-gate-panel" aria-label="Admin sign in">
          <p className="auth-kicker">ARK Admin Portal</p>
          <h1 className="auth-title">Sign in to continue</h1>
          <p className="auth-copy">Authenticate with admin account before opening console modules.</p>

          <form className="form-grid" onSubmit={handleLogin}>
            <label className="field-stack" htmlFor="admin-username">
              <span>Username</span>
              <input
                id="admin-username"
                className={INPUT_CLASS}
                value={username}
                onChange={(event) => setUsername(event.target.value)}
                placeholder="admin"
                required
              />
            </label>

            <label className="field-stack" htmlFor="admin-password">
              <span>Password</span>
              <input
                id="admin-password"
                className={INPUT_CLASS}
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter admin password"
                required
              />
            </label>

            <div className="button-row auth-actions">
              <button className={BUTTON_CLASS} disabled={isBusy} type="submit">
                {busyAction === 'POST /api/auth/login' ? 'Signing in...' : 'Sign in'}
              </button>
              <button className={SECONDARY_BUTTON_CLASS} disabled={isBusy} onClick={handleHealth} type="button">
                {busyAction === 'GET /health' ? 'Checking...' : 'Check service health'}
              </button>
            </div>
          </form>

          {loginErrorMessage ? <p className="auth-error">{loginErrorMessage}</p> : null}
        </section>
      </div>
    )
  }

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark">A</div>
          <div>
            <p className="brand-title">ARK Admin</p>
            <p className="brand-subtitle">Architecture Program</p>
          </div>
        </div>

        <nav aria-label="Primary" className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} key={item.to} to={item.to}>
              <span className="sidebar-dot" aria-hidden="true" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-meta">
          <p>{token ? 'Signed in' : 'Signed out'}</p>
          <p>Support: Content Operations</p>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <p className="crumb-line">Admin / {currentNav.label}</p>
            <h1 className="page-title">{currentNav.label}</h1>
            <p className="page-subtitle">{pageDescription}</p>
          </div>
          <div className="topbar-tools">
            <div className="topbar-badges">
              <span className={`status-chip ${token ? 'ok' : 'warn'}`}>{token ? 'Signed in' : 'Signed out'}</span>
              <span className="status-chip neutral">{busyAction ? 'Processing task' : 'Ready'}</span>
            </div>
            <button className={SECONDARY_BUTTON_CLASS} disabled={isBusy} onClick={handleHealth} type="button">
              {busyAction === 'GET /health' ? 'Checking...' : 'System status'}
            </button>
            <button className={SECONDARY_BUTTON_CLASS} disabled={isBusy} onClick={handleLogout} type="button">
              Sign out
            </button>
          </div>
        </header>

        <section className="dashboard-workspace">
          <Routes>
            <Route
              path="/"
              element={
                <OverviewModule
                  dashboardStats={dashboardStats}
                  routeCards={routeCards}
                />
              }
            />

            <Route
              path="/papers"
              element={
                <PapersModule
                  inputClass={INPUT_CLASS}
                  textareaClass={TEXTAREA_CLASS}
                  buttonClass={BUTTON_CLASS}
                  secondaryButtonClass={SECONDARY_BUTTON_CLASS}
                  isBusy={isBusy}
                  busyAction={busyAction}
                  createForm={createForm}
                  updateForm={updateForm}
                  deletePaperId={deletePaperId}
                  onCreateFormChange={setCreateForm}
                  onUpdateFormChange={setUpdateForm}
                  onDeletePaperIdChange={setDeletePaperId}
                  onCreatePdfFileChange={setCreatePdfFile}
                  onUpdatePdfFileChange={setUpdatePdfFile}
                  onCreateSubmit={handleCreatePaper}
                  onUpdateSubmit={handleUpdatePaper}
                  onDeleteSubmit={handleDeletePaper}
                />
              }
            />

            <Route
              path="/media"
              element={
                <MediaModule
                  inputClass={INPUT_CLASS}
                  textareaClass={TEXTAREA_CLASS}
                  buttonClass={BUTTON_CLASS}
                  secondaryButtonClass={SECONDARY_BUTTON_CLASS}
                  isBusy={isBusy}
                  busyAction={busyAction}
                  thumbnailPaperId={thumbnailPaperId}
                  imagesPaperId={imagesPaperId}
                  imageStartOrder={imageStartOrder}
                  imageCaptions={imageCaptions}
                  removeImagePaperId={removeImagePaperId}
                  removeImageUrl={removeImageUrl}
                  reorderPaperId={reorderPaperId}
                  orderedUrls={orderedUrls}
                  onThumbnailPaperIdChange={setThumbnailPaperId}
                  onImagesPaperIdChange={setImagesPaperId}
                  onImageStartOrderChange={setImageStartOrder}
                  onImageCaptionsChange={setImageCaptions}
                  onRemoveImagePaperIdChange={setRemoveImagePaperId}
                  onRemoveImageUrlChange={setRemoveImageUrl}
                  onReorderPaperIdChange={setReorderPaperId}
                  onOrderedUrlsChange={setOrderedUrls}
                  onThumbnailFileChange={setThumbnailFile}
                  onImageFilesChange={setImageFiles}
                  onUploadThumbnailSubmit={handleUploadThumbnail}
                  onUploadImagesSubmit={handleUploadImages}
                  onRemoveImageSubmit={handleRemoveImage}
                  onReorderImagesSubmit={handleReorderImages}
                />
              }
            />

            <Route
              path="/mobile-sync"
              element={
                <SyncModule
                  inputClass={INPUT_CLASS}
                  buttonClass={BUTTON_CLASS}
                  secondaryButtonClass={SECONDARY_BUTTON_CLASS}
                  isBusy={isBusy}
                  busyAction={busyAction}
                  bootstrapCursor={bootstrapCursor}
                  bootstrapLimit={bootstrapLimit}
                  changesCursor={changesCursor}
                  changesLimit={changesLimit}
                  syncHealth={syncHealth}
                  syncRuns={syncRuns}
                  onBootstrapCursorChange={setBootstrapCursor}
                  onBootstrapLimitChange={setBootstrapLimit}
                  onChangesCursorChange={setChangesCursor}
                  onChangesLimitChange={setChangesLimit}
                  onBootstrapRun={handleMobileBootstrap}
                  onBootstrapAllPagesRun={handleMobileBootstrapAllPages}
                  onMetaRun={handleMobileMeta}
                  onChangesSubmit={handleMobileChanges}
                  onChangesAllPagesRun={handleMobileChangesAllPages}
                />
              }
            />

            <Route path="*" element={<Navigate replace to="/" />} />
          </Routes>
        </section>

        <section className="panel-soft response-collapsed">
          <p>
            {lastResult
              ? `${lastResult.timestamp}: ${formatActionLabel(lastResult.label)}`
              : 'No actions recorded yet. Recent activity will appear here after you run a task.'}
          </p>
          <button className="btn-secondary" onClick={() => setLastResult(null)} type="button">
            Clear activity
          </button>
        </section>
      </main>
    </div>
  )
}

export default App
