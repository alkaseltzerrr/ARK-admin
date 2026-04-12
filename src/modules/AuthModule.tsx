import type { FormEvent } from 'react'

type PaperListQuery = {
  page: string
  limit: string
  search: string
}

type AuthModuleProps = {
  inputClass: string
  buttonClass: string
  secondaryButtonClass: string
  isBusy: boolean
  busyAction: string | null
  username: string
  password: string
  registerProbeUser: string
  registerProbePassword: string
  paperListQuery: PaperListQuery
  paperById: string
  onUsernameChange: (value: string) => void
  onPasswordChange: (value: string) => void
  onRegisterProbeUserChange: (value: string) => void
  onRegisterProbePasswordChange: (value: string) => void
  onPaperListQueryChange: (next: PaperListQuery) => void
  onPaperByIdChange: (value: string) => void
  onLoginSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>
  onRegisterProbeSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>
  onListPapersSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>
  onGetPaperByIdSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>
}

function AuthModule({
  inputClass,
  buttonClass,
  secondaryButtonClass,
  isBusy,
  busyAction,
  username,
  password,
  registerProbeUser,
  registerProbePassword,
  paperListQuery,
  paperById,
  onUsernameChange,
  onPasswordChange,
  onRegisterProbeUserChange,
  onRegisterProbePasswordChange,
  onPaperListQueryChange,
  onPaperByIdChange,
  onLoginSubmit,
  onRegisterProbeSubmit,
  onListPapersSubmit,
  onGetPaperByIdSubmit,
}: AuthModuleProps) {
  const authBusy = busyAction === 'POST /api/auth/login'
  const probeBusy = busyAction === 'POST /api/auth/register'
  const readsBusy = busyAction === 'GET /api/papers' || busyAction === 'GET /api/papers/:id'

  return (
    <div className="route-grid">
      <article className="panel">
        <h2 className="display-title section-title">Admin Sign In</h2>
        <p className="section-subtitle">Primary path for authenticated admin operations and token issuance.</p>

        <div className="status-inline">
          <span className={`pill-status ${authBusy ? 'running' : 'idle'}`}>{authBusy ? 'Signing in' : 'Ready'}</span>
          <span>POST /api/auth/login</span>
        </div>

        <form className="form-grid" onSubmit={onLoginSubmit}>
          <label className="field-stack">
            <span>Username</span>
            <input className={inputClass} value={username} onChange={(event) => onUsernameChange(event.target.value)} placeholder="admin" required />
          </label>
          <label className="field-stack">
            <span>Password</span>
            <input
              className={inputClass}
              type="password"
              value={password}
              onChange={(event) => onPasswordChange(event.target.value)}
              placeholder="minimum 8 chars"
              required
            />
          </label>
          <div className="button-row">
            <button className={buttonClass} disabled={isBusy} type="submit">
              {authBusy ? 'Signing in...' : 'Run login'}
            </button>
          </div>
        </form>

        <form className="form-grid panel-soft" onSubmit={onRegisterProbeSubmit}>
          <h3>Diagnostic probe: register endpoint</h3>
          <p className="inline-note">Expected outcome: 403. Use probe to validate guard rails and alerting path.</p>
          <input
            className={inputClass}
            value={registerProbeUser}
            onChange={(event) => onRegisterProbeUserChange(event.target.value)}
            placeholder="probe username"
            required
          />
          <input
            className={inputClass}
            type="password"
            value={registerProbePassword}
            onChange={(event) => onRegisterProbePasswordChange(event.target.value)}
            placeholder="probe password"
            minLength={8}
            required
          />
          <button className={secondaryButtonClass} disabled={isBusy} type="submit">
            {probeBusy ? 'Probing...' : 'Run register probe'}
          </button>
        </form>
      </article>

      <article className="panel">
        <h2 className="display-title section-title">Public Service Reads</h2>
        <p className="section-subtitle">Quick read surface for paper list, search, and direct ID retrieval.</p>

        <div className="status-inline">
          <span className={`pill-status ${readsBusy ? 'running' : 'idle'}`}>{readsBusy ? 'Running query' : 'Ready'}</span>
          <span>GET /api/papers + GET /api/papers/:id</span>
        </div>

        <form className="form-grid panel-soft" onSubmit={onListPapersSubmit}>
          <h3>List papers</h3>
          <div className="split-3">
            <input
              className={inputClass}
              value={paperListQuery.page}
              onChange={(event) => onPaperListQueryChange({ ...paperListQuery, page: event.target.value })}
              placeholder="page"
            />
            <input
              className={inputClass}
              value={paperListQuery.limit}
              onChange={(event) => onPaperListQueryChange({ ...paperListQuery, limit: event.target.value })}
              placeholder="limit"
            />
            <input
              className={inputClass}
              value={paperListQuery.search}
              onChange={(event) => onPaperListQueryChange({ ...paperListQuery, search: event.target.value })}
              placeholder="search"
            />
          </div>
          <button className={buttonClass} disabled={isBusy} type="submit">
            {busyAction === 'GET /api/papers' ? 'Loading...' : 'Run list query'}
          </button>
        </form>

        <form className="form-grid panel-soft" onSubmit={onGetPaperByIdSubmit}>
          <h3>Fetch paper by ID</h3>
          <input className={inputClass} value={paperById} onChange={(event) => onPaperByIdChange(event.target.value)} placeholder="paper id" required />
          <button className={buttonClass} disabled={isBusy} type="submit">
            {busyAction === 'GET /api/papers/:id' ? 'Loading...' : 'Run ID lookup'}
          </button>
        </form>
      </article>
    </div>
  )
}

export default AuthModule
