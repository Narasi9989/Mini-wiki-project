<<<<<<< HEAD
import { useState } from 'react';
=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
import { Link, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../api/axiosClient';
import Avatar from '../components/Avatar';
import EmptyState from '../components/EmptyState';
import Icon from '../components/Icon';
<<<<<<< HEAD
import { Skeleton, Spinner } from '../components/Loader';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { useAIStatus } from '../hooks/useAIStatus';
import { useAsync } from '../hooks/useAsync';
import { useAuth } from '../hooks/useAuth';
import { aiService } from '../services/aiService';
import { collectionService } from '../services/collectionService';
=======
import { Skeleton } from '../components/Loader';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { useAsync } from '../hooks/useAsync';
import { useAuth } from '../hooks/useAuth';
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
import { dashboardService } from '../services/dashboardService';
import { timeAgo } from '../utils/format';
import { permissions } from '../utils/permissions';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

<<<<<<< HEAD
function healthTone(score) {
  if (score >= 80) return 'success';
  if (score >= 50) return 'warning';
  return 'danger';
}

function AskWikiWidget() {
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const ask = async (e) => {
    e.preventDefault();
    const q = question.trim();
    if (q.length < 3 || asking) return;
    setAsking(true);
    setError(null);
    try {
      const data = await aiService.ask(q);
      setResult({ question: q, ...data });
      setQuestion('');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not get an answer.'));
    } finally {
      setAsking(false);
    }
  };

  return (
    <section className="card panel">
      <div className="panel-header">
        <div>
          <h3>
            <Icon name="sparkles" size={16} /> Ask the Wiki
          </h3>
          <p>Answers grounded in your team&apos;s articles</p>
        </div>
      </div>

      {result && (
        <div className="mb-3 space-y-2 rounded-lg bg-[var(--surface-2,var(--surface))] p-3 text-sm">
          <div className="flex items-start gap-2">
            <Avatar name="You" size={24} />
            <span className="font-medium">{result.question}</span>
          </div>
          <div className="flex items-start gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
              <Icon name="sparkles" size={13} />
            </span>
            <span>{result.answer}</span>
          </div>
          {result.sources?.length > 0 && (
            <div className="flex flex-wrap gap-2 pl-8">
              {result.sources.map((s) => (
                <Link key={s.id} to={`/articles/${s.id}`} className="chip chip-sm">
                  <Icon name="file" size={11} /> {s.title}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
      {error && (
        <div className="alert alert-danger">
          <Icon name="alert" size={16} /> {error}
        </div>
      )}

      <form onSubmit={ask} className="flex items-center gap-2">
        <input
          className="input"
          placeholder="Ask a follow-up question…"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={500}
        />
        <button type="submit" className="btn btn-primary" disabled={asking || question.trim().length < 3}>
          {asking ? <Spinner size={14} /> : <Icon name="send" size={14} />}
        </button>
      </form>
      <p className="field-hint" style={{ marginTop: 8 }}>
        <Icon name="info" size={12} /> AI answers include article references. <Link to="/ask">Open full Ask the Wiki</Link>
      </p>
    </section>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const aiEnabled = useAIStatus();
  const { data: stats, loading, error, reload } = useAsync(() => dashboardService.stats(), []);
  const { data: collections } = useAsync(() => collectionService.list(), []);
  const canSeeAll = permissions.seeAllStatuses(user.role);
  const canCreate = permissions.createArticle(user.role);
=======
export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: stats, loading, error, reload } = useAsync(() => dashboardService.stats(), []);
  const canSeeAll = permissions.seeAllStatuses(user.role);
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804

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
<<<<<<< HEAD
        { key: 'IN_REVIEW', label: 'In Review', value: stats.in_review_articles, tone: 'info' },
        { key: 'DRAFT', label: 'Draft', value: stats.draft_articles, tone: 'warning' },
        { key: 'NEEDS_UPDATE', label: 'Needs Update', value: stats.needs_update_articles, tone: 'danger' },
        { key: 'ARCHIVED', label: 'Archived', value: stats.archived_articles, tone: 'muted' },
      ]
    : [];
  const goStatus = canSeeAll ? (status) => navigate(`/articles?status=${status}`) : undefined;
  const needsAttention = (stats?.in_review_articles || 0) + (stats?.needs_update_articles || 0);

  const importDocument = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      navigate('/articles/new', { state: { importedTitle: file.name.replace(/\.[^.]+$/, ''), importedContent: String(reader.result) } });
    };
    reader.readAsText(file);
  };
=======
        { key: 'DRAFT', label: 'Draft', value: stats.draft_articles, tone: 'warning' },
        { key: 'ARCHIVED', label: 'Archived', value: stats.archived_articles, tone: 'muted' },
      ]
    : [];
  const maxCategory = Math.max(1, ...(stats?.top_categories || []).map((c) => c.article_count));
  const goStatus = canSeeAll ? (status) => navigate(`/articles?status=${status}`) : undefined;
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804

  return (
    <div className="page">
      <div className="dashboard-hero card">
        <div>
          <div className="eyebrow">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</div>
<<<<<<< HEAD
          <h1>Your team&apos;s knowledge, connected.</h1>
          <p>Create, discover, and keep knowledge up to date.</p>
        </div>
        <div className="hero-actions">
          {canCreate && (
            <label className="btn btn-glass" style={{ cursor: 'pointer' }}>
              <Icon name="arrowRight" size={16} style={{ transform: 'rotate(-90deg)' }} /> Import
              <input type="file" accept=".md,.txt,.markdown" hidden onChange={importDocument} />
            </label>
          )}
          {canCreate && (
            <Link to="/articles/new" className="btn btn-white">
              <Icon name="plus" size={16} /> Create Article
=======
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
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
            </Link>
          )}
        </div>
      </div>

<<<<<<< HEAD
      {canSeeAll && needsAttention > 0 && (
        <div className="card alert-banner flex items-center justify-between gap-4 rounded-xl border border-brand-200 bg-brand-50 p-4 dark:border-brand-800 dark:bg-brand-900/30">
          <div>
            👋 {greeting()}, {user.name.split(' ')[0]}.{' '}
            {stats.in_review_articles > 0 && <>{stats.in_review_articles} article{stats.in_review_articles === 1 ? '' : 's'} need review. </>}
            {stats.needs_update_articles > 0 && <>{stats.needs_update_articles} guide{stats.needs_update_articles === 1 ? '' : 's'} need an update.</>}
          </div>
          <button className="btn btn-primary btn-sm shrink-0" onClick={() => navigate('/articles?status=IN_REVIEW')}>
            Review now <Icon name="arrowRight" size={14} />
          </button>
        </div>
      )}

      <div className="stat-grid">
        <StatCard label="Total Articles" value={stats?.total_articles} icon="book" tone="primary" hint={`+${stats?.total_versions ?? 0} revisions tracked`} onClick={() => navigate('/articles')} delay={0} />
        <StatCard label="Published" value={stats?.published_articles} icon="check" tone="success" hint={total ? `${Math.round((stats.published_articles / total) * 100)}% of total` : ''} onClick={goStatus && (() => goStatus('PUBLISHED'))} delay={50} />
        <StatCard label="In Review" value={stats?.in_review_articles} icon="clock" tone="info" hint="Requires attention" onClick={goStatus && (() => goStatus('IN_REVIEW'))} delay={100} />
        <StatCard label="Needs Update" value={stats?.needs_update_articles} icon="alert" tone="danger" hint={`${stats?.stale_articles ?? 0} older than 90 days`} onClick={goStatus && (() => goStatus('NEEDS_UPDATE'))} delay={150} />
        <StatCard label="Contributors" value={stats?.contributors} icon="users" tone="muted" hint="Active this period" onClick={() => navigate('/articles')} delay={200} />
=======
      <div className="stat-grid">
        <StatCard label="Total Articles" value={stats?.total_articles} icon="book" tone="primary" hint={`${stats?.total_versions ?? 0} revisions tracked`} onClick={() => navigate('/articles')} delay={0} />
        <StatCard label="Categories" value={stats?.total_categories} icon="folder" tone="info" hint={`${stats?.total_tags ?? 0} tags in use`} onClick={() => navigate('/categories')} delay={50} />
        <StatCard label="Published" value={stats?.published_articles} icon="check" tone="success" hint="Live for all readers" onClick={goStatus && (() => goStatus('PUBLISHED'))} delay={100} />
        <StatCard label="Drafts" value={stats?.draft_articles} icon="edit" tone="warning" hint="Work in progress" onClick={goStatus && (() => goStatus('DRAFT'))} delay={150} />
        <StatCard label="Archived" value={stats?.archived_articles} icon="archive" tone="muted" hint="Retired content" onClick={goStatus && (() => goStatus('ARCHIVED'))} delay={200} />
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
      </div>

      <div className="dashboard-grid">
        <section className="card panel recent-panel">
          <div className="panel-header">
            <div>
<<<<<<< HEAD
              <h3>Knowledge Library</h3>
=======
              <h3>Recent updates</h3>
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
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
<<<<<<< HEAD
          {aiEnabled && <AskWikiWidget />}

          <section className="card panel">
            <div className="panel-header">
              <div>
                <h3>
                  <Icon name="activity" size={16} /> Knowledge Health
                </h3>
              </div>
              <span className={`badge badge-${healthTone(stats?.knowledge_health_score ?? 100)}`}>
                {stats?.knowledge_health_score ?? '—'} / 100
              </span>
            </div>
            <div className="distribution-bar" style={{ marginBottom: 12 }}>
              <span
                className={`dist-seg tone-${healthTone(stats?.knowledge_health_score ?? 100)}`}
                style={{ width: `${stats?.knowledge_health_score ?? 0}%` }}
              />
            </div>
            <ul className="bar-list">
              <li>
                <Link to="/articles?status=NEEDS_UPDATE">
                  <div className="bar-row">
                    <span>
                      <Icon name="alert" size={13} /> Articles need updating
                    </span>
                    <strong>{stats?.needs_update_articles ?? 0}</strong>
                  </div>
                </Link>
              </li>
              <li>
                <Link to="/articles">
                  <div className="bar-row">
                    <span>
                      <Icon name="clock" size={13} /> Stale (90+ days untouched)
                    </span>
                    <strong>{stats?.stale_articles ?? 0}</strong>
                  </div>
                </Link>
              </li>
              <li>
                <Link to="/articles?status=IN_REVIEW">
                  <div className="bar-row">
                    <span>
                      <Icon name="file" size={13} /> Awaiting review
                    </span>
                    <strong>{stats?.in_review_articles ?? 0}</strong>
                  </div>
                </Link>
              </li>
            </ul>
          </section>
        </div>
      </div>

      <div className="dashboard-grid">
        <section className="card panel">
          <div className="panel-header">
            <div>
              <h3>Collections</h3>
              <p>Curated groupings of articles</p>
            </div>
            <Link to="/collections" className="btn btn-ghost btn-sm">
              View all <Icon name="arrowRight" size={14} />
            </Link>
          </div>
          <ul className="bar-list">
            {!collections?.length && <EmptyState icon="folder" title="No collections yet" description="Group related articles together." />}
            {collections?.slice(0, 5).map((c) => (
              <li key={c.id}>
                <Link to={`/collections/${c.id}`}>
                  <div className="bar-row">
                    <span>
                      <Icon name="folder" size={13} /> {c.name}
                    </span>
                    <strong>{c.article_count} article{c.article_count === 1 ? '' : 's'}</strong>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <div className="dashboard-side">
=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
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
<<<<<<< HEAD
              {stats?.top_categories.map((c) => {
                const maxCategory = Math.max(1, ...(stats?.top_categories || []).map((cc) => cc.article_count));
                return (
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
                );
              })}
=======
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
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
            </ul>
          </section>
        </div>
      </div>

      {stats?.recent_activity?.length > 0 && (
        <section className="card panel">
          <div className="panel-header">
            <div>
<<<<<<< HEAD
              <h3>Recent Team Activity</h3>
=======
              <h3>Activity feed</h3>
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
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
<<<<<<< HEAD

=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
