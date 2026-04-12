import type { FormEvent } from 'react'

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
}

type SyncHealth = {
  totalRuns: number
  bootstrapRuns: number
  changesRuns: number
  totalPages: number
  totalUpserts: number
  totalRemoved: number
  averageRuntimeMs: number
  lastRun: SyncRun | null
  suggestedIntervalMinutes: number | null
  latestMetaCursor: string | null
  latestPublishedMetaCursor: string | null
}

type SyncModuleProps = {
  inputClass: string
  buttonClass: string
  secondaryButtonClass: string
  isBusy: boolean
  busyAction: string | null
  bootstrapCursor: string
  bootstrapLimit: string
  changesCursor: string
  changesLimit: string
  syncHealth: SyncHealth
  syncRuns: SyncRun[]
  onBootstrapCursorChange: (value: string) => void
  onBootstrapLimitChange: (value: string) => void
  onChangesCursorChange: (value: string) => void
  onChangesLimitChange: (value: string) => void
  onBootstrapRun: () => Promise<void>
  onBootstrapAllPagesRun: () => Promise<void>
  onMetaRun: () => Promise<void>
  onChangesSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>
  onChangesAllPagesRun: () => Promise<void>
}

function SyncModule({
  inputClass,
  buttonClass,
  secondaryButtonClass,
  isBusy,
  busyAction,
  bootstrapCursor,
  bootstrapLimit,
  changesCursor,
  changesLimit,
  syncHealth,
  syncRuns,
  onBootstrapCursorChange,
  onBootstrapLimitChange,
  onChangesCursorChange,
  onChangesLimitChange,
  onBootstrapRun,
  onBootstrapAllPagesRun,
  onMetaRun,
  onChangesSubmit,
  onChangesAllPagesRun,
}: SyncModuleProps) {
  return (
    <div className="route-stack">
      <article className="panel">
        <h2 className="display-title section-title">Catalog Sync Center</h2>
        <p className="section-subtitle">Refresh the mobile catalog after updates to keep offline users in sync.</p>

        <div className="route-grid sync-job-grid">
          <form className="form-grid panel-soft" onSubmit={(event) => event.preventDefault()}>
            <h3>Initial catalog load</h3>
            <p className="inline-note">Use a blank cursor for first run, then continue from returned cursor.</p>
            <input
              className={inputClass}
              value={bootstrapCursor}
              onChange={(event) => onBootstrapCursorChange(event.target.value)}
              placeholder="bootstrap cursor (optional)"
            />
            <input
              className={inputClass}
              value={bootstrapLimit}
              onChange={(event) => onBootstrapLimitChange(event.target.value)}
              placeholder="bootstrap limit (1-2000)"
            />
            <div className="button-row">
              <button className={buttonClass} disabled={isBusy} onClick={onBootstrapRun} type="button">
                {busyAction === 'GET /api/mobile/papers/bootstrap' ? 'Loading...' : 'Run first page'}
              </button>
              <button className={secondaryButtonClass} disabled={isBusy} onClick={onBootstrapAllPagesRun} type="button">
                {busyAction === 'SYNC bootstrap (all pages)' ? 'Running...' : 'Run full load'}
              </button>
            </div>
          </form>

          <form className="form-grid panel-soft" onSubmit={onChangesSubmit}>
            <h3>Incremental refresh</h3>
            <p className="inline-note">Load only new or changed records since last saved cursor.</p>
            <input
              className={inputClass}
              value={changesCursor}
              onChange={(event) => onChangesCursorChange(event.target.value)}
              placeholder="since cursor (required)"
              required
            />
            <input
              className={inputClass}
              value={changesLimit}
              onChange={(event) => onChangesLimitChange(event.target.value)}
              placeholder="limit (default 500, max 2000)"
            />
            <div className="button-row">
              <button className={buttonClass} disabled={isBusy} type="submit">
                {busyAction === 'GET /api/mobile/papers/changes' ? 'Loading...' : 'Run next page'}
              </button>
              <button className={secondaryButtonClass} disabled={isBusy} onClick={onChangesAllPagesRun} type="button">
                {busyAction === 'SYNC changes (all pages)' ? 'Running...' : 'Run full refresh'}
              </button>
            </div>
          </form>

          <article className="form-grid panel-soft">
            <h3>Sync status check</h3>
            <p className="inline-note">Check latest cursor details and recommended sync interval.</p>
            <button className={buttonClass} disabled={isBusy} onClick={onMetaRun} type="button">
              {busyAction === 'GET /api/mobile/sync/meta' ? 'Loading...' : 'Check sync status'}
            </button>
          </article>
        </div>
      </article>

      <article className="panel">
        <h2 className="display-title section-title">Sync Summary</h2>
        <p className="section-subtitle">Track recent sync activity, total updates, and current sync position.</p>

        <section className="stats-grid sync-stats-grid">
          <article className="panel-soft stat-card tone-neutral">
            <p className="stat-label">Total Runs</p>
            <p className="stat-value">{syncHealth.totalRuns}</p>
            <p className="stat-note">Initial + incremental + status checks</p>
          </article>
          <article className="panel-soft stat-card tone-neutral">
            <p className="stat-label">Records Upserted</p>
            <p className="stat-value">{syncHealth.totalUpserts}</p>
            <p className="stat-note">Added or updated records</p>
          </article>
          <article className="panel-soft stat-card tone-neutral">
            <p className="stat-label">Records Removed</p>
            <p className="stat-value">{syncHealth.totalRemoved}</p>
            <p className="stat-note">Removed from catalog</p>
          </article>
          <article className="panel-soft stat-card tone-neutral">
            <p className="stat-label">Average Runtime</p>
            <p className="stat-value">{syncHealth.averageRuntimeMs} ms</p>
            <p className="stat-note">Average of recent runs</p>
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
                <td>{syncHealth.suggestedIntervalMinutes !== null ? `${syncHealth.suggestedIntervalMinutes} minutes` : 'n/a'}</td>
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
  )
}

export default SyncModule
