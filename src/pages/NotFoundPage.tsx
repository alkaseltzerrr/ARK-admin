import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <section className="page-stack">
      <article className="panel-card">
        <p className="eyebrow">404</p>
        <h2>Page not found</h2>
        <p>The requested admin view does not exist in this workspace.</p>
        <Link className="button primary" to="/dashboard">
          Return to dashboard
        </Link>
      </article>
    </section>
  )
}
