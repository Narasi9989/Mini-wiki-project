import { Link, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../api/axiosClient';
import Avatar from '../components/Avatar';
import EmptyState from '../components/EmptyState';
import Icon from '../components/Icon';
import { Skeleton } from '../components/Loader';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { useAsync } from '../hooks/useAsync';
import { useAuth } from '../hooks/useAuth';
import { dashboardService } from '../services/dashboardService';
import { timeAgo } from '../utils/format';
import { permissions } from '../utils/permissions';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: stats, loading, error, reload } = useAsync(() => dashboardService.stats(), []);
  const canSeeAll = permissions.seeAllStatuses(user.role);

  if (error) {
    return (
      <div className="page">
        <EmptyState
          icon="alert"
          title="Couldn't load the dashboard"
          description={getErrorMessage(error)}
          action={
            <button className="btn btn-primary" onClick={reload}>
              Try again
            </button>
          }
        />
      </div>
    );
  }

  const total = stats?.total_articles || 0;
  const distribution = stats
    ? [
        { key: 'PUBLISHED', label: 'Published', value: stats.published_articles, tone: 'success' },
        { key: 'DRAFT', label: 'Draft', value: stats.draft_articles, tone: 'warning' },
        { key: 'ARCHIVED', label: 'Archived', value: stats.archived_articles, tone: 'muted' },
      ]
    : [];
  const maxCategory = Math.max(1, ...(stats?.top_categories || []).map((c) => c.article_count));
  const goStatus = canSeeAll ? (status) => navigate(`/articles?status=${status}`) : undefined;

  return (
    <div className="page">
      <div className="dashboard-hero card">
        <div>
          <div className="eyebrow">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</div>
          <h1>
            {greeting()}, {user.name.split(' ')[0]} 👋
          </h1>
          <p>Here&apos;s what&apos;s happening in your knowledge base today.</p>
        </div>
        <div className="hero-actions">
          <Link to="/search" className="btn btn-glass">
            <Icon name="search" size={16} /> Search
          </Link>
          {permissions.createArticle(user.role) && (
            <Link to="/articles/new" className="btn btn-white">
              <Icon name="plus" size={16} /> Write article
            </Link>
          )}
        </div>
      </div>

      <div className="stat-grid">
        <StatCard label="Total Articles" value={stats?.total_articles} icon="book" tone="primary" hint={`${stats?.total_versions ?? 0} revisions tracked`} onClick={() => navigate('/articles')} delay={0} />
        <StatCard label="Categories" value={stats?.total_categories} icon="folder" tone="info" hint={`${stats?.total_tags ?? 0} tags in use`} onClick={() => navigate('/categories')} delay={50} />
        <StatCard label="Published" value={stats?.published_articles} icon="check" tone="success" hint="Live for all readers" onClick={goStatus && (() => goStatus('PUBLISHED'))} delay={100} />
        <StatCard label="Drafts" value={stats?.draft_articles} icon="edit" tone="warning" hint="Work in progress" onClick={goStatus && (() => goStatus('DRAFT'))} delay={150} />
        <StatCard label="Archived" value={stats?.archived_articles} icon="archive" tone="muted" hint="Retired content" onClick={goStatus && (() => goStatus('ARCHIVED'))} delay={200} />
      </div>

      <div className="dashboard-grid">
        <section className="card panel recent-panel">
          <div className="panel-header">
            <div>
              <h3>Recent updates</h3>
              <p>Latest changes across the knowledge base</p>
            </div>
            <Link to="/articles" className="btn btn-ghost btn-sm">
              View all <Icon name="arrowRight" size={14} />
            </Link>
          </div>
          <div className="recent-list">
            {loading && !stats &&
              Array.from({ length: 5 }).map((_, i) => (
                <div className="recent-item" key={i}>
                  <Skeleton width={38} height={38} radius={10} />
                  <div style={{ flex: 1 }}>
                    <Skeleton width="60%" />
                    <Skeleton width="35%" height={11} style={{ marginTop: 8 }} />
                  </div>
                </div>
              ))}
            {stats?.recent_updates.length === 0 && (
              <EmptyState icon="file" title="No articles yet" description="Articles you create will appear here." />
            )}
            {stats?.recent_updates.map((a) => (
              <Link to={`/articles/${a.id}`} className="recent-item" key={a.id}>
                <span className="recent-icon">
                  <Icon name="file" size={18} />
                </span>
                <div className="recent-body">
                  <div className="recent-title">{a.title}</div>
                  <div className="recent-meta">
                    {a.category?.name || 'Uncategorized'} · {a.author.name} · {timeAgo(a.updated_at)}
                  </div>
                </div>
                <StatusBadge status={a.status} />
              </Link>
            ))}
          </div>
        </section>

        <div className="dashboard-side">
          <section className="card panel">
            <div className="panel-header">
              <div>
                <h3>Status overview</h3>
                <p>{total} active articles</p>
              </div>
            </div>
            <div className="distribution-bar">
              {distribution.map((d) =>
                d.value ? (
                  <span
                    key={d.key}
                    className={`dist-seg tone-${d.tone}`}
                    style={{ width: `${(d.value / Math.max(total, 1)) * 100}%` }}
                    title={`${d.label}: ${d.value}`}
                  />
                ) : null,
              )}
            </div>
            <ul className="distribution-legend">
              {distribution.map((d) => (
                <li key={d.key}>
                  <span className={`legend-dot tone-${d.tone}`} />
                  <span>{d.label}</span>
                  <strong>{d.value}</strong>
                  <span className="muted-text">{total ? Math.round((d.value / total) * 100) : 0}%</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="card panel">
            <div className="panel-header">
              <div>
                <h3>Top categories</h3>
                <p>By number of articles</p>
              </div>
            </div>
            <ul className="bar-list">
              {stats?.top_categories.map((c) => (
                <li key={c.id}>
                  <Link to={`/articles?category_id=${c.id}`}>
                    <div className="bar-row">
                      <span>{c.name}</span>
                      <strong>{c.article_count}</strong>
                    </div>
                    <div className="bar-track">
                      <span className="bar-fill" style={{ width: `${(c.article_count / maxCategory) * 100}%` }} />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {stats?.recent_activity?.length > 0 && (
        <section className="card panel">
          <div className="panel-header">
            <div>
              <h3>Activity feed</h3>
              <p>Recent revisions by your team</p>
            </div>
          </div>
          <ol className="timeline">
            {stats.recent_activity.map((item) => (
              <li key={`${item.article_id}-${item.version_no}`}>
                <Avatar name={item.updated_by.name} size={30} />
                <div className="timeline-body">
                  <div>
                    <strong>{item.updated_by.name}</strong> updated{' '}
                    <Link to={`/articles/${item.article_id}`}>{item.article_title}</Link>
                  </div>
                  <div className="timeline-meta">
                    <span className="chip chip-sm">v{item.version_no}</span>
                    {item.change_summary && <span>{item.change_summary}</span>}
                    <span className="muted-text">· {timeAgo(item.updated_at)}</span>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  );
}
