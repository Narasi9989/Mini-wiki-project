import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getErrorMessage } from '../api/axiosClient';
import Avatar from '../components/Avatar';
import EmptyState from '../components/EmptyState';
import Icon from '../components/Icon';
import { Skeleton, Spinner } from '../components/Loader';
import Pagination from '../components/Pagination';
import StatusBadge from '../components/StatusBadge';
import { useAsync } from '../hooks/useAsync';
import { useAuth } from '../hooks/useAuth';
import { articleService } from '../services/articleService';
import { categoryService } from '../services/categoryService';
import { tagService } from '../services/tagService';
import { STATUS_META, timeAgo } from '../utils/format';
import { highlight } from '../utils/markdown';
import { ARTICLE_STATUSES, permissions } from '../utils/permissions';

const FIELDS = ['keyword', 'title', 'category', 'tag', 'status'];

export default function SearchPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const criteria = Object.fromEntries(FIELDS.map((f) => [f, params.get(f) || '']));
  const page = Number(params.get('page')) || 1;
  const size = Number(params.get('size')) || 10;
  const [form, setForm] = useState(criteria);
  const [showAdvanced, setShowAdvanced] = useState(Boolean(criteria.title || criteria.category || criteria.status));
  const canFilterStatus = permissions.seeAllStatuses(user.role);
  const hasCriteria = FIELDS.some((f) => criteria[f]);

  const { data: categories } = useAsync(() => categoryService.list(), []);
  const { data: tags } = useAsync(() => tagService.list(undefined, 24), []);
  const { data, loading, error } = useAsync(
    () => (hasCriteria ? articleService.search({ ...criteria, page, size }) : Promise.resolve(null)),
    [params.toString()],
  );

  useEffect(() => {
    setForm(Object.fromEntries(FIELDS.map((f) => [f, params.get(f) || ''])));
  }, [params]);

  const runSearch = (next) => {
    const sp = new URLSearchParams();
    FIELDS.forEach((f) => next[f]?.trim() && sp.set(f, next[f].trim()));
    if (size !== 10) sp.set('size', String(size));
    setParams(sp);
  };

  const onSubmit = (e) => {
    e.preventDefault();
    runSearch(form);
  };

  const setPage = (p) => {
    const sp = new URLSearchParams(params);
    sp.set('page', String(p));
    setParams(sp);
  };

  const setSize = (s) => {
    const sp = new URLSearchParams(params);
    sp.set('size', String(s));
    sp.delete('page');
    setParams(sp);
  };

  const term = criteria.keyword || criteria.title;

  return (
    <div className="page">
      <section className="search-hero card">
        <div className="eyebrow">Global search</div>
        <h1>What are you looking for?</h1>
        <p>Search across titles, content, categories and tags.</p>
        <form onSubmit={onSubmit} className="search-form">
          <div className="search-main">
            <Icon name="search" size={20} />
            <input
              value={form.keyword}
              onChange={(e) => setForm({ ...form, keyword: e.target.value })}
              placeholder="e.g. deployment, vpn, onboarding…"
              aria-label="Keyword"
              autoFocus
            />
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowAdvanced((s) => !s)}>
              <Icon name="filter" size={15} /> {showAdvanced ? 'Hide filters' : 'Filters'}
            </button>
            <button type="submit" className="btn btn-primary">
              Search
            </button>
          </div>
          {showAdvanced && (
            <div className="search-advanced">
              <label>
                <span className="field-label">Title contains</span>
                <input
                  className="input"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Title text"
                />
              </label>
              <label>
                <span className="field-label">Category</span>
                <select className="select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  <option value="">Any category</option>
                  {categories?.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span className="field-label">Tag</span>
                <input
                  className="input"
                  value={form.tag}
                  onChange={(e) => setForm({ ...form, tag: e.target.value })}
                  placeholder="Tag name"
                  list="tag-options"
                />
                <datalist id="tag-options">
                  {tags?.map((t) => (
                    <option key={t.id} value={t.name} />
                  ))}
                </datalist>
              </label>
              {canFilterStatus && (
                <label>
                  <span className="field-label">Status</span>
                  <select className="select" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option value="">Any status</option>
                    {ARTICLE_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {STATUS_META[s].label}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>
          )}
        </form>
        {tags?.length > 0 && (
          <div className="popular-tags">
            <span>Popular tags:</span>
            {tags.slice(0, 12).map((t) => (
              <button key={t.id} className={`chip ${criteria.tag === t.name ? 'chip-active' : ''}`} onClick={() => runSearch({ ...form, tag: t.name })}>
                #{t.name}
              </button>
            ))}
          </div>
        )}
      </section>

      {!hasCriteria && (
        <div className="search-categories">
          <h3>Browse by category</h3>
          <div className="category-chips">
            {categories?.map((c) => (
              <button key={c.id} className="card category-chip hoverable" onClick={() => runSearch({ ...form, category: c.name })}>
                <span className="category-chip-icon">
                  <Icon name="folder" size={18} />
                </span>
                <span>
                  <strong>{c.name}</strong>
                  <small>{c.article_count} articles</small>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {hasCriteria && (
        <div className="search-results">
          <div className="results-header">
            <div>
              {data ? (
                <>
                  <strong>{data.total}</strong> result{data.total === 1 ? '' : 's'}
                </>
              ) : (
                'Searching…'
              )}
              {loading && data && <Spinner size={14} />}
            </div>
            <button className="link-btn" onClick={() => setParams(new URLSearchParams())}>
              Clear search
            </button>
          </div>

          {error && <EmptyState icon="alert" title="Search failed" description={getErrorMessage(error)} />}

          {loading && !data &&
            Array.from({ length: 4 }).map((_, i) => (
              <div className="card result-item" key={i}>
                <Skeleton width="50%" height={18} />
                <Skeleton height={12} style={{ marginTop: 12 }} />
                <Skeleton width="30%" height={12} style={{ marginTop: 12 }} />
              </div>
            ))}

          {data?.items.length === 0 && (
            <EmptyState icon="search" title="No results" description="Try different keywords or remove some filters." />
          )}

          {data?.items.map((a, i) => (
            <Link to={`/articles/${a.id}`} className="card result-item hoverable" key={a.id} style={{ animationDelay: `${i * 35}ms` }}>
              <div className="result-top">
                <span className="result-path">
                  <Icon name="folder" size={13} /> {a.category?.name || 'Uncategorized'}
                </span>
                <StatusBadge status={a.status} />
              </div>
              <h3 dangerouslySetInnerHTML={{ __html: highlight(a.title, term) }} />
              <p dangerouslySetInnerHTML={{ __html: highlight(a.excerpt, criteria.keyword) }} />
              <div className="result-meta">
                <span className="table-author">
                  <Avatar name={a.author.name} size={20} /> {a.author.name}
                </span>
                <span className="muted-text">Updated {timeAgo(a.updated_at)}</span>
                <span className="result-tags">
                  {a.tags.slice(0, 5).map((t) => (
                    <span key={t} className={`chip chip-sm ${criteria.tag && t.includes(criteria.tag.toLowerCase()) ? 'chip-active' : ''}`}>
                      #{t}
                    </span>
                  ))}
                </span>
              </div>
            </Link>
          ))}

          {data && (
            <Pagination
              page={data.page}
              pages={data.pages}
              total={data.total}
              size={data.size}
              sizes={[10, 20, 50]}
              onPageChange={setPage}
              onSizeChange={setSize}
            />
          )}
        </div>
      )}
    </div>
  );
}
