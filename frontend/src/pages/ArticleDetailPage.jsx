import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getErrorMessage } from '../api/axiosClient';
import Avatar from '../components/Avatar';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import Icon from '../components/Icon';
import { FullPageLoader, Spinner } from '../components/Loader';
import MarkdownRenderer from '../components/MarkdownRenderer';
<<<<<<< HEAD
import RoleBadge from '../components/RoleBadge';
=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
import StatusBadge from '../components/StatusBadge';
import { useAsync } from '../hooks/useAsync';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { articleService } from '../services/articleService';
import { formatDateTime, readingTime, timeAgo } from '../utils/format';
import { renderMarkdown } from '../utils/markdown';
import { permissions } from '../utils/permissions';

export default function ArticleDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const { data: article, loading, error, setData } = useAsync(() => articleService.get(id), [id]);
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);

  const headings = useMemo(
    () => (article ? renderMarkdown(article.content).headings.filter((h) => h.level <= 3) : []),
    [article],
  );

  if (loading && !article) return <FullPageLoader label="Loading article…" />;
  if (error || !article) {
    return (
      <div className="page">
        <EmptyState
          icon="file"
          title="Article not found"
          description={getErrorMessage(error, 'This article does not exist or you do not have access to it.')}
          action={
            <Link to="/articles" className="btn btn-primary">
              Back to articles
            </Link>
          }
        />
      </div>
    );
  }

  const role = user.role;
  const canEdit = permissions.editArticle(role, article);

  const changeStatus = async (status, message) => {
    setBusy(true);
    try {
      const updated = await articleService.update(article.id, {
        status,
        change_summary: `Status changed to ${status}`,
      });
      setData(updated);
      toast.success(message);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  const deleteArticle = async () => {
    setBusy(true);
    try {
      await articleService.remove(article.id);
      toast.success('Article deleted');
      navigate('/articles', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
      setBusy(false);
      setConfirm(null);
    }
  };

  const confirmConfig = {
    archive: {
      title: 'Archive this article?',
      message: 'Archived articles are hidden from viewers and can only be edited by administrators.',
      confirmLabel: 'Archive',
      tone: 'warning',
      onConfirm: () => changeStatus('ARCHIVED', 'Article archived'),
    },
    delete: {
      title: 'Delete this article?',
      message: `“${article.title}” will be removed from the knowledge base. This is a soft delete and can be recovered from the database.`,
      confirmLabel: 'Delete article',
      tone: 'danger',
      onConfirm: deleteArticle,
    },
  }[confirm];

  return (
    <div className="page">
      <div className="breadcrumb">
        <Link to="/articles">Articles</Link>
        <Icon name="chevronRight" size={14} />
        {article.category ? (
          <Link to={`/articles?category_id=${article.category.id}`}>{article.category.name}</Link>
        ) : (
          <span>Uncategorized</span>
        )}
        <Icon name="chevronRight" size={14} />
        <span className="truncate">{article.title}</span>
      </div>

      <div className="article-layout">
        <article className="card article-main">
          <header className="article-header">
            <div className="article-header-top">
              <StatusBadge status={article.status} />
              {article.category && (
                <Link to={`/articles?category_id=${article.category.id}`} className="category-pill">
                  <Icon name="folder" size={13} /> {article.category.name}
                </Link>
              )}
              <span className="muted-text">
                <Icon name="clock" size={13} /> {readingTime(article.content)} min read
              </span>
            </div>
            <h1 className="article-title">{article.title}</h1>
            <div className="article-byline">
              <Avatar name={article.author.name} size={36} />
              <div>
<<<<<<< HEAD
                <div className="byline-name">
                  {article.author.name} <RoleBadge role={article.author.role} />
                </div>
=======
                <div className="byline-name">{article.author.name}</div>
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
                <div className="byline-meta">
                  Published {formatDateTime(article.created_at)} · Updated {timeAgo(article.updated_at)}
                </div>
              </div>
            </div>
          </header>

          {article.status === 'ARCHIVED' && (
            <div className="alert alert-muted">
              <Icon name="archive" size={16} /> This article is archived and may contain outdated information.
            </div>
          )}
          {article.status === 'DRAFT' && (
            <div className="alert alert-warning">
              <Icon name="edit" size={16} /> This is a draft. It is not visible to viewers until it is published.
            </div>
          )}

          <MarkdownRenderer content={article.content} className="article-body" />

          {article.tags.length > 0 && (
            <div className="article-tags">
              <Icon name="tag" size={15} />
              {article.tags.map((tag) => (
                <Link key={tag} to={`/search?tag=${encodeURIComponent(tag)}`} className="chip">
                  #{tag}
                </Link>
              ))}
            </div>
          )}
        </article>

        <aside className="article-aside">
          {(canEdit || permissions.viewVersions(role) || permissions.deleteArticle(role)) && (
            <div className="card panel">
              <h4 className="side-title">Actions</h4>
              <div className="action-list">
                {canEdit && (
                  <Link to={`/articles/${article.id}/edit`} className="btn btn-primary btn-block">
                    <Icon name="edit" size={16} /> Edit article
                  </Link>
                )}
                {permissions.publishArticle(role) && article.status === 'DRAFT' && (
                  <button
                    className="btn btn-success btn-block"
                    disabled={busy}
                    onClick={() => changeStatus('PUBLISHED', 'Article published')}
                  >
                    {busy ? <Spinner size={14} /> : <Icon name="send" size={16} />} Publish now
                  </button>
                )}
                {permissions.archiveArticle(role) && article.status === 'ARCHIVED' && (
                  <button
                    className="btn btn-secondary btn-block"
                    disabled={busy}
                    onClick={() => changeStatus('PUBLISHED', 'Article restored and published')}
                  >
                    <Icon name="restore" size={16} /> Unarchive & publish
                  </button>
                )}
                {permissions.viewVersions(role) && (
                  <Link to={`/articles/${article.id}/versions`} className="btn btn-secondary btn-block">
                    <Icon name="history" size={16} /> Version history
                    <span className="count-pill">{article.version_count}</span>
                  </Link>
                )}
                {permissions.archiveArticle(role) && article.status !== 'ARCHIVED' && (
                  <button className="btn btn-ghost btn-block" onClick={() => setConfirm('archive')}>
                    <Icon name="archive" size={16} /> Archive
                  </button>
                )}
                {permissions.deleteArticle(role) && (
                  <button className="btn btn-ghost-danger btn-block" onClick={() => setConfirm('delete')}>
                    <Icon name="trash" size={16} /> Delete
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="card panel">
            <h4 className="side-title">Details</h4>
            <dl className="details-list">
              <div>
                <dt>Author</dt>
<<<<<<< HEAD
                <dd className="author-cell">
                  {article.author.name} <RoleBadge role={article.author.role} />
                </dd>
=======
                <dd>{article.author.name}</dd>
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
              </div>
              <div>
                <dt>Category</dt>
                <dd>{article.category?.name || 'Uncategorized'}</dd>
              </div>
              <div>
                <dt>Created</dt>
                <dd>{formatDateTime(article.created_at)}</dd>
              </div>
              <div>
                <dt>Last updated</dt>
                <dd>{formatDateTime(article.updated_at)}</dd>
              </div>
              <div>
                <dt>Revisions</dt>
                <dd>{article.version_count}</dd>
              </div>
            </dl>
          </div>

          {headings.length > 1 && (
            <div className="card panel toc">
              <h4 className="side-title">On this page</h4>
              <ul>
                {headings.map((h) => (
                  <li key={h.id} className={`toc-level-${h.level}`}>
                    <a
                      href={`#${h.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        document.getElementById(h.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }}
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>

      {confirmConfig && (
        <ConfirmDialog
          open
          title={confirmConfig.title}
          message={confirmConfig.message}
          confirmLabel={confirmConfig.confirmLabel}
          tone={confirmConfig.tone}
          loading={busy}
          onConfirm={confirmConfig.onConfirm}
          onCancel={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
