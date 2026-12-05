import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getErrorMessage } from '../api/axiosClient';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import Icon from '../components/Icon';
import { FullPageLoader, Spinner } from '../components/Loader';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { useAsync } from '../hooks/useAsync';
import { useAuth } from '../hooks/useAuth';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../hooks/useToast';
import { articleService } from '../services/articleService';
import { collectionService } from '../services/collectionService';
import { formatDate } from '../utils/format';
import { permissions } from '../utils/permissions';

export default function CollectionDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const { data: collection, loading, error, setData } = useAsync(() => collectionService.get(id), [id]);
  const [adding, setAdding] = useState(false);
  const [query, setQuery] = useState('');
  const debounced = useDebounce(query, 300);
  const { data: searchResults } = useAsync(
    () => (debounced.trim().length >= 2 ? articleService.list({ q: debounced, size: 8 }) : Promise.resolve(null)),
    [debounced],
  );
  const [busyArticleId, setBusyArticleId] = useState(null);
  const [removing, setRemoving] = useState(null);
  const [deletingCollection, setDeletingCollection] = useState(false);

  if (loading && !collection) return <FullPageLoader label="Loading collection…" />;
  if (error || !collection) {
    return (
      <div className="page">
        <EmptyState
          icon="folder"
          title="Collection not found"
          description={getErrorMessage(error, 'This collection does not exist.')}
          action={
            <Link to="/collections" className="btn btn-primary">
              Back to collections
            </Link>
          }
        />
      </div>
    );
  }

  const canManage = collection.owner.id === user.id || permissions.manageUsers(user.role);

  const addArticle = async (article) => {
    setBusyArticleId(article.id);
    try {
      const updated = await collectionService.addArticle(collection.id, article.id);
      setData(updated);
      toast.success(`Added "${article.title}"`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyArticleId(null);
    }
  };

  const removeArticle = async () => {
    setBusyArticleId(removing.id);
    try {
      const updated = await collectionService.removeArticle(collection.id, removing.id);
      setData(updated);
      toast.success(`Removed "${removing.title}"`);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setBusyArticleId(null);
      setRemoving(null);
    }
  };

  const deleteCollection = async () => {
    try {
      await collectionService.remove(collection.id);
      toast.success('Collection deleted');
      navigate('/collections', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
      setDeletingCollection(false);
    }
  };

  const existingIds = new Set(collection.articles.map((a) => a.id));
  const suggestions = (searchResults?.items || []).filter((a) => !existingIds.has(a.id));

  return (
    <div className="page">
      <div className="breadcrumb">
        <Link to="/collections">Collections</Link>
        <Icon name="chevronRight" size={14} />
        <span className="truncate">{collection.name}</span>
      </div>

      <PageHeader
        eyebrow="Collection"
        title={collection.name}
        subtitle={collection.description || `${collection.article_count} article${collection.article_count === 1 ? '' : 's'} · Owned by ${collection.owner.name}`}
        actions={
          canManage && (
            <div className="flex gap-2">
              <button className="btn btn-primary" onClick={() => setAdding(true)}>
                <Icon name="plus" size={16} /> Add articles
              </button>
              <button className="btn btn-ghost-danger" onClick={() => setDeletingCollection(true)}>
                <Icon name="trash" size={16} /> Delete
              </button>
            </div>
          )
        }
      />

      {collection.articles.length === 0 ? (
        <EmptyState
          icon="file"
          title="No articles in this collection yet"
          description={canManage ? 'Add articles to start building this collection.' : 'Check back later.'}
        />
      ) : (
        <div className="card table-card">
          <div className="table-scroll">
            <table className="table">
              <thead>
                <tr>
                  <th>Article</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Updated</th>
                  {canManage && <th className="text-right">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {collection.articles.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <Link to={`/articles/${a.id}`} className="table-title">
                        {a.title}
                      </Link>
                    </td>
                    <td>{a.category?.name || 'Uncategorized'}</td>
                    <td>
                      <StatusBadge status={a.status} />
                    </td>
                    <td className="nowrap">{formatDate(a.updated_at)}</td>
                    {canManage && (
                      <td className="text-right">
                        <button
                          className="icon-btn icon-btn-sm danger"
                          onClick={() => setRemoving(a)}
                          disabled={busyArticleId === a.id}
                          aria-label={`Remove ${a.title}`}
                        >
                          {busyArticleId === a.id ? <Spinner size={14} /> : <Icon name="x" size={14} />}
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal open={adding} onClose={() => setAdding(false)} title="Add articles" subtitle="Search by title, tag or category." width={560}>
        <div className="toolbar-search" style={{ marginBottom: 12 }}>
          <Icon name="search" size={17} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search articles…" autoFocus />
        </div>
        <div className="stack">
          {debounced.trim().length < 2 && <p className="muted-text">Type at least 2 characters to search.</p>}
          {debounced.trim().length >= 2 && suggestions.length === 0 && <p className="muted-text">No matching articles found.</p>}
          {suggestions.map((a) => (
            <div key={a.id} className="recent-item">
              <span className="recent-icon">
                <Icon name="file" size={16} />
              </span>
              <div className="recent-body">
                <div className="recent-title">{a.title}</div>
                <div className="recent-meta">{a.category?.name || 'Uncategorized'}</div>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => addArticle(a)} disabled={busyArticleId === a.id}>
                {busyArticleId === a.id ? <Spinner size={13} /> : <Icon name="plus" size={13} />} Add
              </button>
            </div>
          ))}
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(removing)}
        title={`Remove "${removing?.title}"?`}
        message="This only removes the article from this collection; the article itself is unaffected."
        confirmLabel="Remove"
        onConfirm={removeArticle}
        onCancel={() => setRemoving(null)}
      />

      <ConfirmDialog
        open={deletingCollection}
        title={`Delete "${collection.name}"?`}
        message="This deletes the collection grouping. Articles inside are unaffected."
        confirmLabel="Delete collection"
        tone="danger"
        onConfirm={deleteCollection}
        onCancel={() => setDeletingCollection(false)}
      />
    </div>
  );
}
