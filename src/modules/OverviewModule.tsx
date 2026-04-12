import { NavLink } from 'react-router-dom'

type DashboardStat = {
  label: string
  value: string
  tone: string
  note: string
}

type RouteCard = {
  title: string
  path: string
  text: string
}

type OverviewModuleProps = {
  dashboardStats: DashboardStat[]
  routeCards: RouteCard[]
}

function OverviewModule({ dashboardStats, routeCards }: OverviewModuleProps) {
  return (
    <div className="route-stack">
      <section className="ops-board">
        {[
          {
            title: 'Content',
            detail: 'Add and update architecture papers with complete details and publishing state.',
            action: 'Review drafts before publishing.',
          },
          {
            title: 'Media',
            detail: 'Keep thumbnails and gallery images clear, ordered, and ready for students.',
            action: 'Refresh key visuals weekly.',
          },
          {
            title: 'Sync',
            detail: 'Keep mobile library current so offline users receive latest material changes.',
            action: 'Run full sync after big updates.',
          },
          {
            title: 'Quality',
            detail: 'Check recent actions and confirm records look correct after each operation.',
            action: 'Use activity panel for quick checks.',
          },
        ].map((card) => (
          <article className="panel-soft ops-card" key={card.title}>
            <p className="stat-label">{card.title}</p>
            <h3>{card.title} Operations</h3>
            <p>{card.detail}</p>
            <span>{card.action}</span>
          </article>
        ))}
      </section>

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
        <h2 className="display-title section-title">Admin Workspace</h2>
        <p className="section-subtitle">Choose a task area and manage architecture program content from one place.</p>
        <div className="card-grid">
          {routeCards.map((card) => (
            <NavLink className="route-card" key={card.path} to={card.path}>
              <h3>{card.title}</h3>
              <p>{card.text}</p>
              <span>Open section</span>
            </NavLink>
          ))}
        </div>
      </article>
    </div>
  )
}

export default OverviewModule
