import axios, { AxiosError } from 'axios'
import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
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

const navItems = [
  { to: '/', label: 'Overview' },
  { to: '/auth-service', label: 'Authentication' },
  { to: '/papers', label: 'Papers' },
  { to: '/media', label: 'Media Library' },
  { to: '/mobile-sync', label: 'Mobile Sync' },
]

const routeCards = [
  {
    title: 'Authentication',
    path: '/auth-service',
    text: 'Manage admin sign-in and verify public endpoint health from one focused page.',
  },
  {
    title: 'Paper Registry',
    path: '/papers',
    text: 'Create, update, and retire papers while keeping payload rules aligned to backend contracts.',
  },
  {
    title: 'Media Library',
    path: '/media',
    text: 'Handle thumbnail and image operations with ordering and selective removal controls.',
  },
  {
    title: 'Sync Center',
    path: '/mobile-sync',
    text: 'Run bootstrap, incremental changes, and metadata sync endpoints for offline clients.',
  },
]

const overviewRows = [
  { section: 'Health', endpoint: '/health', method: 'GET' },
  { section: 'Auth', endpoint: '/api/auth/login', method: 'POST' },
  { section: 'Auth', endpoint: '/api/auth/register', method: 'POST' },
  { section: 'Papers', endpoint: '/api/papers', method: 'GET' },
  { section: 'Papers', endpoint: '/api/papers', method: 'POST' },
  { section: 'Papers', endpoint: '/api/papers/:id', method: 'GET' },
  { section: 'Papers', endpoint: '/api/papers/:id', method: 'PUT' },
  { section: 'Papers', endpoint: '/api/papers/:id', method: 'DELETE' },
  { section: 'Media', endpoint: '/api/papers/:id/thumbnail', method: 'POST' },
  { section: 'Media', endpoint: '/api/papers/:id/images', method: 'POST' },
  { section: 'Media', endpoint: '/api/papers/:id/images', method: 'DELETE' },
  { section: 'Media', endpoint: '/api/papers/:id/images/order', method: 'PUT' },
  { section: 'Sync', endpoint: '/api/mobile/papers/bootstrap', method: 'GET' },
  { section: 'Sync', endpoint: '/api/mobile/papers/changes', method: 'GET' },
  { section: 'Sync', endpoint: '/api/mobile/sync/meta', method: 'GET' },
]

const pageDescriptions: Record<string, string> = {
  '/': 'Track health and jump quickly between operational modules.',
  '/auth-service': 'Sign in and validate public service endpoints.',
  '/papers': 'Manage paper lifecycle with clearer create and update forms.',
  '/media': 'Upload, reorder, and remove media attachments with less friction.',
  '/mobile-sync': 'Run bootstrap and incremental mobile sync checks.',
}

function App() {
  const apiBase = normalizeApiBase(rawApiBase)
  const serverBase = apiBase.replace(/\/api$/, '')

  const [token, setToken] = useState<string>(() => localStorage.getItem('arkAdminToken') ?? '')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [registerProbeUser, setRegisterProbeUser] = useState('disabled-check-admin')
  const [registerProbePassword, setRegisterProbePassword] = useState('password123')

  const [paperListQuery, setPaperListQuery] = useState({ page: '1', limit: '10', search: '' })
  const [paperById, setPaperById] = useState('')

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
  const [showInspector, setShowInspector] = useState(false)

  const location = useLocation()
  const isBusy = busyAction !== null
  const currentNav = navItems.find((item) => item.to === location.pathname) ?? navItems[0]
  const pageDescription = pageDescriptions[location.pathname] ?? pageDescriptions['/']

  const dashboardStats = [
    {
      label: 'Active Modules',
      value: String(navItems.length),
      tone: 'neutral',
      note: 'Sections available',
    },
    {
      label: 'Session',
      value: token ? 'Authenticated' : 'Guest',
      tone: token ? 'good' : 'warn',
      note: token ? 'Token in local storage' : 'Login required',
    },
    {
      label: 'Last Action',
      value: busyAction ?? (lastResult?.label ?? 'No calls yet'),
      tone: 'neutral',
      note: 'Most recent endpoint execution',
    },
    {
      label: 'Sync Window',
      value: `${changesLimit || '500'} records`,
      tone: 'neutral',
      note: 'Mobile incremental limit',
    },
  ] as const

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

  const handleRegisterProbe = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()

    await runAction('POST /api/auth/register', async () => {
      const response = await api.post('/auth/register', {
        username: registerProbeUser.trim(),
        password: registerProbePassword,
      })

      saveResult('POST /api/auth/register', true, response.data)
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

  const handleListPapers = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()

    await runAction('GET /api/papers', async () => {
      const response = await api.get('/papers', {
        params: {
          page: Number(paperListQuery.page) || 1,
          limit: Number(paperListQuery.limit) || 10,
          search: paperListQuery.search.trim() || undefined,
        },
      })

      saveResult('GET /api/papers', true, response.data)
    })
  }

  const handleGetPaperById = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()

    await runAction('GET /api/papers/:id', async () => {
      const response = await api.get(`/papers/${paperById.trim()}`)
      const paper = response.data as Paper

      setUpdateForm((prev) => ({
        ...prev,
        id: paper._id,
        title: paper.title,
        authors: paper.authors.join(', '),
        year: String(paper.year),
        university: paper.university,
        keywords: paper.keywords.join(', '),
        abstract: paper.abstract,
        status: paper.status,
        thumbnail_url: paper.thumbnail_url ?? '',
        pdf_link: paper.pdf_link,
        images_json: JSON.stringify(paper.images, null, 2),
      }))

      saveResult('GET /api/papers/:id', true, response.data)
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

  return (
    <div className="dashboard-shell">
      <aside className="dashboard-sidebar">
        <div className="sidebar-brand">
          <div className="brand-mark">A</div>
          <div>
            <p className="brand-title">ARK Console</p>
            <p className="brand-subtitle">Admin Workspace</p>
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
          <p>API {apiBase}</p>
          <p>{token ? 'Session active' : 'Session missing'}</p>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar panel">
          <div>
            <p className="crumb-line">Admin / {currentNav.label}</p>
            <h1 className="page-title">{currentNav.label}</h1>
            <p className="page-subtitle">{pageDescription}</p>
          </div>
          <div className="topbar-tools">
            <div className="topbar-badges">
              <span className={`status-chip ${token ? 'ok' : 'warn'}`}>{token ? 'Authenticated' : 'Not authenticated'}</span>
              <span className="status-chip neutral">{busyAction ?? 'Idle'}</span>
            </div>
            <button className={SECONDARY_BUTTON_CLASS} onClick={() => setShowInspector((prev) => !prev)} type="button">
              {showInspector ? 'Hide responses' : 'Show responses'}
            </button>
            <button className={SECONDARY_BUTTON_CLASS} disabled={isBusy} onClick={handleHealth} type="button">
              {busyAction === 'GET /health' ? 'Checking...' : 'Health'}
            </button>
            <button className={SECONDARY_BUTTON_CLASS} disabled={isBusy} onClick={handleLogout} type="button">
              Logout
            </button>
          </div>
        </header>

        <section className="dashboard-workspace">
          <Routes>
            <Route
              path="/"
              element={
                <div className="route-stack">
                  <section className="stats-grid">
                    {dashboardStats.map((card) => (
                      <article className={`panel-soft stat-card tone-${card.tone}`} key={card.label}>
                        <p className="stat-label">{card.label}</p>
                        <p className="stat-value">{card.value}</p>
                        <p className="stat-note">{card.note}</p>
                      </article>
                    ))}
                  </section>

                  <article className="panel">
                    <h2 className="display-title section-title">Workspace Modules</h2>
                    <p className="section-subtitle">Choose a section to continue operations.</p>
                    <div className="card-grid">
                      {routeCards.map((card) => (
                        <NavLink className="route-card" key={card.path} to={card.path}>
                          <h3>{card.title}</h3>
                          <p>{card.text}</p>
                          <span>Open module</span>
                        </NavLink>
                      ))}
                    </div>
                  </article>

                  <article className="panel">
                    <h2 className="display-title section-title">Endpoint Watchlist</h2>
                    <p className="section-subtitle">Operational checklist modeled after dashboard monitor views.</p>
                    <div className="table-wrap">
                      <table className="ops-table">
                        <thead>
                          <tr>
                            <th>Section</th>
                            <th>Endpoint</th>
                            <th>Method</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {overviewRows.map((row) => {
                            const base = row.endpoint.replace('/:id', '')
                            const active = busyAction ? busyAction.includes(base) : false
                            return (
                              <tr key={`${row.section}-${row.endpoint}`}>
                                <td>{row.section}</td>
                                <td>{row.endpoint}</td>
                                <td>
                                  <span className="pill-method">{row.method}</span>
                                </td>
                                <td>
                                  <span className={`pill-status ${active ? 'running' : 'idle'}`}>{active ? 'Running' : 'Ready'}</span>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  </article>
                </div>
              }
            />

            <Route
              path="/auth-service"
              element={
                <div className="route-grid">
                  <article className="panel">
                    <h2 className="display-title section-title">Authentication</h2>
                    <p className="section-subtitle">POST /api/auth/login</p>
                    <form className="form-grid" onSubmit={handleLogin}>
                      <label className="field-stack">
                        <span>Username</span>
                        <input
                          className={INPUT_CLASS}
                          value={username}
                          onChange={(event) => setUsername(event.target.value)}
                          placeholder="admin"
                          required
                        />
                      </label>
                      <label className="field-stack">
                        <span>Password</span>
                        <input
                          className={INPUT_CLASS}
                          type="password"
                          value={password}
                          onChange={(event) => setPassword(event.target.value)}
                          placeholder="minimum 8 chars"
                          required
                        />
                      </label>
                      <div className="button-row">
                        <button className={BUTTON_CLASS} disabled={isBusy} type="submit">
                          {busyAction === 'POST /api/auth/login' ? 'Logging in...' : 'Run Login'}
                        </button>
                      </div>
                    </form>

                    <form className="form-grid panel-soft" onSubmit={handleRegisterProbe}>
                      <h3>Register endpoint probe (expected 403)</h3>
                      <input
                        className={INPUT_CLASS}
                        value={registerProbeUser}
                        onChange={(event) => setRegisterProbeUser(event.target.value)}
                        placeholder="probe username"
                        required
                      />
                      <input
                        className={INPUT_CLASS}
                        type="password"
                        value={registerProbePassword}
                        onChange={(event) => setRegisterProbePassword(event.target.value)}
                        placeholder="probe password"
                        minLength={8}
                        required
                      />
                      <button className={SECONDARY_BUTTON_CLASS} disabled={isBusy} type="submit">
                        {busyAction === 'POST /api/auth/register' ? 'Probing...' : 'Run POST /api/auth/register'}
                      </button>
                    </form>
                  </article>

                  <article className="panel">
                    <h2 className="display-title section-title">Service & Public Reads</h2>
                    <p className="section-subtitle">GET /health, GET /api/papers, GET /api/papers/:id</p>

                    <form className="form-grid panel-soft" onSubmit={handleListPapers}>
                      <h3>List papers</h3>
                      <div className="split-3">
                        <input
                          className={INPUT_CLASS}
                          value={paperListQuery.page}
                          onChange={(event) => setPaperListQuery((prev) => ({ ...prev, page: event.target.value }))}
                          placeholder="page"
                        />
                        <input
                          className={INPUT_CLASS}
                          value={paperListQuery.limit}
                          onChange={(event) => setPaperListQuery((prev) => ({ ...prev, limit: event.target.value }))}
                          placeholder="limit"
                        />
                        <input
                          className={INPUT_CLASS}
                          value={paperListQuery.search}
                          onChange={(event) => setPaperListQuery((prev) => ({ ...prev, search: event.target.value }))}
                          placeholder="search"
                        />
                      </div>
                      <button className={BUTTON_CLASS} disabled={isBusy} type="submit">
                        {busyAction === 'GET /api/papers' ? 'Loading...' : 'Run GET /api/papers'}
                      </button>
                    </form>

                    <form className="form-grid panel-soft" onSubmit={handleGetPaperById}>
                      <h3>Get paper by ID</h3>
                      <input
                        className={INPUT_CLASS}
                        value={paperById}
                        onChange={(event) => setPaperById(event.target.value)}
                        placeholder="paper id"
                        required
                      />
                      <button className={BUTTON_CLASS} disabled={isBusy} type="submit">
                        {busyAction === 'GET /api/papers/:id' ? 'Loading...' : 'Run GET /api/papers/:id'}
                      </button>
                    </form>
                  </article>
                </div>
              }
            />

            <Route
              path="/papers"
              element={
                <div className="route-grid">
                  <article className="panel">
                    <h2 className="display-title section-title">Create Paper</h2>
                    <p className="section-subtitle">POST /api/papers (admin, multipart)</p>

                    <form className="form-grid" onSubmit={handleCreatePaper}>
                      <input
                        className={INPUT_CLASS}
                        value={createForm.title}
                        onChange={(event) => setCreateForm((prev) => ({ ...prev, title: event.target.value }))}
                        placeholder="Title"
                        required
                      />
                      <input
                        className={INPUT_CLASS}
                        value={createForm.authors}
                        onChange={(event) => setCreateForm((prev) => ({ ...prev, authors: event.target.value }))}
                        placeholder="Authors (comma separated)"
                        required
                      />
                      <div className="split-2">
                        <input
                          className={INPUT_CLASS}
                          value={createForm.year}
                          onChange={(event) => setCreateForm((prev) => ({ ...prev, year: event.target.value }))}
                          placeholder="Year"
                          required
                        />
                        <select
                          className={INPUT_CLASS}
                          value={createForm.status}
                          onChange={(event) => setCreateForm((prev) => ({ ...prev, status: event.target.value as PaperStatus }))}
                        >
                          <option value="draft">draft</option>
                          <option value="published">published</option>
                          <option value="archived">archived</option>
                        </select>
                      </div>
                      <input
                        className={INPUT_CLASS}
                        value={createForm.university}
                        onChange={(event) => setCreateForm((prev) => ({ ...prev, university: event.target.value }))}
                        placeholder="University"
                        required
                      />
                      <input
                        className={INPUT_CLASS}
                        value={createForm.keywords}
                        onChange={(event) => setCreateForm((prev) => ({ ...prev, keywords: event.target.value }))}
                        placeholder="Keywords (comma separated)"
                        required
                      />
                      <textarea
                        className={TEXTAREA_CLASS}
                        value={createForm.abstract}
                        onChange={(event) => setCreateForm((prev) => ({ ...prev, abstract: event.target.value }))}
                        placeholder="Abstract (min 50 characters)"
                        required
                      />
                      <input
                        className={INPUT_CLASS}
                        value={createForm.thumbnail_url}
                        onChange={(event) => setCreateForm((prev) => ({ ...prev, thumbnail_url: event.target.value }))}
                        placeholder="Thumbnail URL (optional)"
                      />
                      <input
                        className={INPUT_CLASS}
                        value={createForm.pdf_link}
                        onChange={(event) => setCreateForm((prev) => ({ ...prev, pdf_link: event.target.value }))}
                        placeholder="Direct PDF URL (optional if file uploaded)"
                      />
                      <label className="field-stack">
                        <span>PDF File Upload (field: pdf_file)</span>
                        <input
                          className={INPUT_CLASS}
                          type="file"
                          accept="application/pdf"
                          onChange={(event) => setCreatePdfFile(event.target.files?.[0] ?? null)}
                        />
                      </label>
                      <textarea
                        className={TEXTAREA_CLASS}
                        value={createForm.images_json}
                        onChange={(event) => setCreateForm((prev) => ({ ...prev, images_json: event.target.value }))}
                        placeholder={'Images JSON (optional), e.g. [{"url":"https://...","caption":"Front","order":0}]'}
                      />
                      <button className={BUTTON_CLASS} disabled={isBusy} type="submit">
                        {busyAction === 'POST /api/papers' ? 'Creating...' : 'Run POST /api/papers'}
                      </button>
                    </form>
                  </article>

                  <article className="panel">
                    <h2 className="display-title section-title">Update & Delete Paper</h2>
                    <p className="section-subtitle">PUT /api/papers/:id and DELETE /api/papers/:id</p>

                    <form className="form-grid panel-soft" onSubmit={handleUpdatePaper}>
                      <h3>Update paper</h3>
                      <input
                        className={INPUT_CLASS}
                        value={updateForm.id}
                        onChange={(event) => setUpdateForm((prev) => ({ ...prev, id: event.target.value }))}
                        placeholder="Paper ID"
                        required
                      />
                      <input
                        className={INPUT_CLASS}
                        value={updateForm.title}
                        onChange={(event) => setUpdateForm((prev) => ({ ...prev, title: event.target.value }))}
                        placeholder="Title (optional)"
                      />
                      <input
                        className={INPUT_CLASS}
                        value={updateForm.authors}
                        onChange={(event) => setUpdateForm((prev) => ({ ...prev, authors: event.target.value }))}
                        placeholder="Authors (comma separated, optional)"
                      />
                      <div className="split-2">
                        <input
                          className={INPUT_CLASS}
                          value={updateForm.year}
                          onChange={(event) => setUpdateForm((prev) => ({ ...prev, year: event.target.value }))}
                          placeholder="Year"
                        />
                        <select
                          className={INPUT_CLASS}
                          value={updateForm.status}
                          onChange={(event) => setUpdateForm((prev) => ({ ...prev, status: event.target.value as '' | PaperStatus }))}
                        >
                          <option value="">Status (no change)</option>
                          <option value="draft">draft</option>
                          <option value="published">published</option>
                          <option value="archived">archived</option>
                        </select>
                      </div>
                      <input
                        className={INPUT_CLASS}
                        value={updateForm.university}
                        onChange={(event) => setUpdateForm((prev) => ({ ...prev, university: event.target.value }))}
                        placeholder="University"
                      />
                      <input
                        className={INPUT_CLASS}
                        value={updateForm.keywords}
                        onChange={(event) => setUpdateForm((prev) => ({ ...prev, keywords: event.target.value }))}
                        placeholder="Keywords (comma separated)"
                      />
                      <textarea
                        className={TEXTAREA_CLASS}
                        value={updateForm.abstract}
                        onChange={(event) => setUpdateForm((prev) => ({ ...prev, abstract: event.target.value }))}
                        placeholder="Abstract"
                      />
                      <input
                        className={INPUT_CLASS}
                        value={updateForm.thumbnail_url}
                        onChange={(event) => setUpdateForm((prev) => ({ ...prev, thumbnail_url: event.target.value }))}
                        placeholder="Thumbnail URL"
                      />
                      <input
                        className={INPUT_CLASS}
                        value={updateForm.pdf_link}
                        onChange={(event) => setUpdateForm((prev) => ({ ...prev, pdf_link: event.target.value }))}
                        placeholder="PDF URL"
                      />
                      <label className="field-stack">
                        <span>PDF File Upload (replace)</span>
                        <input
                          className={INPUT_CLASS}
                          type="file"
                          accept="application/pdf"
                          onChange={(event) => setUpdatePdfFile(event.target.files?.[0] ?? null)}
                        />
                      </label>
                      <textarea
                        className={TEXTAREA_CLASS}
                        value={updateForm.images_json}
                        onChange={(event) => setUpdateForm((prev) => ({ ...prev, images_json: event.target.value }))}
                        placeholder="Images JSON"
                      />
                      <button className={BUTTON_CLASS} disabled={isBusy} type="submit">
                        {busyAction === 'PUT /api/papers/:id' ? 'Updating...' : 'Run PUT /api/papers/:id'}
                      </button>
                    </form>

                    <form className="form-grid panel-soft" onSubmit={handleDeletePaper}>
                      <h3>Delete paper (soft delete)</h3>
                      <input
                        className={INPUT_CLASS}
                        value={deletePaperId}
                        onChange={(event) => setDeletePaperId(event.target.value)}
                        placeholder="Paper ID"
                        required
                      />
                      <button className={SECONDARY_BUTTON_CLASS} disabled={isBusy} type="submit">
                        {busyAction === 'DELETE /api/papers/:id' ? 'Deleting...' : 'Run DELETE /api/papers/:id'}
                      </button>
                    </form>
                  </article>
                </div>
              }
            />

            <Route
              path="/media"
              element={
                <div className="route-stack">
                  <article className="panel">
                    <h2 className="display-title section-title">Media Library</h2>
                    <p className="section-subtitle">
                      POST /api/papers/:id/thumbnail, POST /api/papers/:id/images, DELETE /api/papers/:id/images,
                      PUT /api/papers/:id/images/order
                    </p>

                    <div className="route-grid">
                      <form className="form-grid panel-soft" onSubmit={handleUploadThumbnail}>
                        <h3>Upload thumbnail</h3>
                        <input
                          className={INPUT_CLASS}
                          value={thumbnailPaperId}
                          onChange={(event) => setThumbnailPaperId(event.target.value)}
                          placeholder="Paper ID"
                          required
                        />
                        <input
                          className={INPUT_CLASS}
                          type="file"
                          accept="image/*"
                          onChange={(event) => setThumbnailFile(event.target.files?.[0] ?? null)}
                        />
                        <button className={BUTTON_CLASS} disabled={isBusy} type="submit">
                          {busyAction === 'POST /api/papers/:id/thumbnail' ? 'Uploading...' : 'Run POST /api/papers/:id/thumbnail'}
                        </button>
                      </form>

                      <form className="form-grid panel-soft" onSubmit={handleUploadImages}>
                        <h3>Upload attachment images</h3>
                        <input
                          className={INPUT_CLASS}
                          value={imagesPaperId}
                          onChange={(event) => setImagesPaperId(event.target.value)}
                          placeholder="Paper ID"
                          required
                        />
                        <input
                          className={INPUT_CLASS}
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={(event) => setImageFiles(Array.from(event.target.files ?? []))}
                        />
                        <input
                          className={INPUT_CLASS}
                          value={imageStartOrder}
                          onChange={(event) => setImageStartOrder(event.target.value)}
                          placeholder="Start order (default 0)"
                        />
                        <textarea
                          className={TEXTAREA_CLASS}
                          value={imageCaptions}
                          onChange={(event) => setImageCaptions(event.target.value)}
                          placeholder="Optional captions, one line per file"
                        />
                        <button className={BUTTON_CLASS} disabled={isBusy} type="submit">
                          {busyAction === 'POST /api/papers/:id/images' ? 'Uploading...' : 'Run POST /api/papers/:id/images'}
                        </button>
                      </form>

                      <form className="form-grid panel-soft" onSubmit={handleRemoveImage}>
                        <h3>Remove one image</h3>
                        <input
                          className={INPUT_CLASS}
                          value={removeImagePaperId}
                          onChange={(event) => setRemoveImagePaperId(event.target.value)}
                          placeholder="Paper ID"
                          required
                        />
                        <input
                          className={INPUT_CLASS}
                          value={removeImageUrl}
                          onChange={(event) => setRemoveImageUrl(event.target.value)}
                          placeholder="Exact image URL to remove"
                          required
                        />
                        <button className={SECONDARY_BUTTON_CLASS} disabled={isBusy} type="submit">
                          {busyAction === 'DELETE /api/papers/:id/images' ? 'Removing...' : 'Run DELETE /api/papers/:id/images'}
                        </button>
                      </form>

                      <form className="form-grid panel-soft" onSubmit={handleReorderImages}>
                        <h3>Reorder images</h3>
                        <input
                          className={INPUT_CLASS}
                          value={reorderPaperId}
                          onChange={(event) => setReorderPaperId(event.target.value)}
                          placeholder="Paper ID"
                          required
                        />
                        <textarea
                          className={TEXTAREA_CLASS}
                          value={orderedUrls}
                          onChange={(event) => setOrderedUrls(event.target.value)}
                          placeholder="Image URLs in desired order, one URL per line"
                          required
                        />
                        <button className={BUTTON_CLASS} disabled={isBusy} type="submit">
                          {busyAction === 'PUT /api/papers/:id/images/order' ? 'Reordering...' : 'Run PUT /api/papers/:id/images/order'}
                        </button>
                      </form>
                    </div>
                  </article>
                </div>
              }
            />

            <Route
              path="/mobile-sync"
              element={
                <div className="route-stack">
                  <article className="panel">
                    <h2 className="display-title section-title">Mobile Sync</h2>
                    <p className="section-subtitle">
                      GET /api/mobile/papers/bootstrap, GET /api/mobile/papers/changes, GET /api/mobile/sync/meta
                    </p>

                    <form className="form-grid panel-soft" onSubmit={(event) => event.preventDefault()}>
                      <h3>Bootstrap configuration</h3>
                      <input
                        className={INPUT_CLASS}
                        value={bootstrapCursor}
                        onChange={(event) => setBootstrapCursor(event.target.value)}
                        placeholder="bootstrap cursor (optional)"
                      />
                      <input
                        className={INPUT_CLASS}
                        value={bootstrapLimit}
                        onChange={(event) => setBootstrapLimit(event.target.value)}
                        placeholder="bootstrap limit (1-2000)"
                      />
                      <p className="inline-note">
                        Leave cursor blank for first page, then reuse returned cursor to continue from the next page.
                      </p>
                    </form>

                    <div className="button-row">
                      <button className={BUTTON_CLASS} disabled={isBusy} onClick={handleMobileBootstrap} type="button">
                        {busyAction === 'GET /api/mobile/papers/bootstrap' ? 'Loading...' : 'Run bootstrap'}
                      </button>
                      <button className={SECONDARY_BUTTON_CLASS} disabled={isBusy} onClick={handleMobileBootstrapAllPages} type="button">
                        {busyAction === 'SYNC bootstrap (all pages)' ? 'Running...' : 'Run bootstrap all pages'}
                      </button>
                      <button className={BUTTON_CLASS} disabled={isBusy} onClick={handleMobileMeta} type="button">
                        {busyAction === 'GET /api/mobile/sync/meta' ? 'Loading...' : 'Run sync meta'}
                      </button>
                    </div>

                    <form className="form-grid panel-soft" onSubmit={handleMobileChanges}>
                      <h3>Incremental changes</h3>
                      <input
                        className={INPUT_CLASS}
                        value={changesCursor}
                        onChange={(event) => setChangesCursor(event.target.value)}
                        placeholder="since cursor (required)"
                        required
                      />
                      <input
                        className={INPUT_CLASS}
                        value={changesLimit}
                        onChange={(event) => setChangesLimit(event.target.value)}
                        placeholder="limit (default 500, max 2000)"
                      />
                      <button className={BUTTON_CLASS} disabled={isBusy} type="submit">
                        {busyAction === 'GET /api/mobile/papers/changes' ? 'Loading...' : 'Run GET /api/mobile/papers/changes'}
                      </button>
                      <button className={SECONDARY_BUTTON_CLASS} disabled={isBusy} onClick={handleMobileChangesAllPages} type="button">
                        {busyAction === 'SYNC changes (all pages)' ? 'Running...' : 'Run changes all pages'}
                      </button>
                    </form>
                  </article>

                  <article className="panel">
                    <h2 className="display-title section-title">Sync Health</h2>
                    <p className="section-subtitle">Operational view of cursor movement, throughput, and recent sync runs.</p>

                    <section className="stats-grid sync-stats-grid">
                      <article className="panel-soft stat-card tone-neutral">
                        <p className="stat-label">Total Runs</p>
                        <p className="stat-value">{syncHealth.totalRuns}</p>
                        <p className="stat-note">Bootstrap + changes + meta checks</p>
                      </article>
                      <article className="panel-soft stat-card tone-neutral">
                        <p className="stat-label">Records Upserted</p>
                        <p className="stat-value">{syncHealth.totalUpserts}</p>
                        <p className="stat-note">Across recorded sync actions</p>
                      </article>
                      <article className="panel-soft stat-card tone-neutral">
                        <p className="stat-label">Records Removed</p>
                        <p className="stat-value">{syncHealth.totalRemoved}</p>
                        <p className="stat-note">Based on incremental removals</p>
                      </article>
                      <article className="panel-soft stat-card tone-neutral">
                        <p className="stat-label">Average Runtime</p>
                        <p className="stat-value">{syncHealth.averageRuntimeMs} ms</p>
                        <p className="stat-note">Average over recent 12 runs</p>
                      </article>
                    </section>

                    <div className="table-wrap sync-table-wrap">
                      <table className="ops-table">
                        <thead>
                          <tr>
                            <th>Metric</th>
                            <th>Value</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td>Bootstrap runs</td>
                            <td>{syncHealth.bootstrapRuns}</td>
                          </tr>
                          <tr>
                            <td>Changes runs</td>
                            <td>{syncHealth.changesRuns}</td>
                          </tr>
                          <tr>
                            <td>Total pages traversed</td>
                            <td>{syncHealth.totalPages}</td>
                          </tr>
                          <tr>
                            <td>Meta latest cursor</td>
                            <td>{syncHealth.latestMetaCursor ?? 'n/a'}</td>
                          </tr>
                          <tr>
                            <td>Meta latest published cursor</td>
                            <td>{syncHealth.latestPublishedMetaCursor ?? 'n/a'}</td>
                          </tr>
                          <tr>
                            <td>Suggested sync interval</td>
                            <td>
                              {syncHealth.suggestedIntervalMinutes !== null
                                ? `${syncHealth.suggestedIntervalMinutes} minutes`
                                : 'n/a'}
                            </td>
                          </tr>
                          <tr>
                            <td>Last run</td>
                            <td>
                              {syncHealth.lastRun
                                ? `${syncHealth.lastRun.mode} / ${syncHealth.lastRun.scope} at ${syncHealth.lastRun.timestamp}`
                                : 'No runs yet'}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <div className="table-wrap sync-table-wrap">
                      <table className="ops-table">
                        <thead>
                          <tr>
                            <th>Time</th>
                            <th>Mode</th>
                            <th>Scope</th>
                            <th>Pages</th>
                            <th>Upserts</th>
                            <th>Removed</th>
                            <th>Cursor</th>
                            <th>Runtime</th>
                          </tr>
                        </thead>
                        <tbody>
                          {syncRuns.length === 0 ? (
                            <tr>
                              <td colSpan={8}>No sync runs recorded yet.</td>
                            </tr>
                          ) : (
                            syncRuns.map((run) => (
                              <tr key={run.id}>
                                <td>{run.timestamp}</td>
                                <td>{run.mode}</td>
                                <td>{run.scope}</td>
                                <td>{run.pages}</td>
                                <td>{run.upserts}</td>
                                <td>{run.removed}</td>
                                <td>{run.endCursor ?? run.startCursor ?? 'n/a'}</td>
                                <td>{run.durationMs} ms</td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </article>
                </div>
              }
            />

            <Route path="*" element={<Navigate replace to="/" />} />
          </Routes>
        </section>

        {showInspector ? (
          <section className="panel response-panel">
            <div className="aside-head">
              <h2 className="display-title section-title">Response Inspector</h2>
              <button className="btn-secondary" onClick={() => setLastResult(null)} type="button">
                Clear
              </button>
            </div>

            {!lastResult ? (
              <p className="empty-state">No request executed yet. The most recent response from any page appears here.</p>
            ) : (
              <>
                <p className="stamp">{lastResult.timestamp}</p>
                <p className={`status-line ${lastResult.ok ? 'ok' : 'error'}`}>{lastResult.label}</p>
                <pre className="result-pre">{JSON.stringify(lastResult.payload, null, 2)}</pre>
              </>
            )}
          </section>
        ) : (
          <section className="panel-soft response-collapsed">
            <p>Response inspector is hidden to keep the workspace focused.</p>
            <button className="btn-secondary" onClick={() => setShowInspector(true)} type="button">
              Open response inspector
            </button>
          </section>
        )}
      </main>
    </div>
  )
}

export default App
