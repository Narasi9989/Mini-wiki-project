import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getErrorMessage, getFieldErrors } from '../api/axiosClient';
import ArticleForm from '../components/ArticleForm';
import EmptyState from '../components/EmptyState';
import Icon from '../components/Icon';
import { FullPageLoader } from '../components/Loader';
import PageHeader from '../components/PageHeader';
import StatusBadge from '../components/StatusBadge';
import { useAsync } from '../hooks/useAsync';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { articleService } from '../services/articleService';
import { permissions } from '../utils/permissions';

export default function ArticleEditPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const { data: article, loading, error } = useAsync(() => articleService.get(id), [id]);

  if (loading && !article) return <FullPageLoader label="Loading article…" />;
  if (error || !article) {
    return (
      <div className="page">
        <EmptyState
          icon="alert"
          title="Article unavailable"
          description={getErrorMessage(error, 'Article not found')}
          action={
            <Link to="/articles" className="btn btn-primary">
              Back to articles
            </Link>
          }
        />
      </div>
    );
  }

  if (!permissions.editArticle(user.role, article)) {
    return (
      <div className="page">
        <EmptyState
          icon="lock"
          title="Editing not allowed"
          description="Archived articles can only be edited by administrators."
          action={
            <Link to={`/articles/${id}`} className="btn btn-primary">
              View article
            </Link>
          }
        />
      </div>
    );
  }

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await articleService.update(id, payload);
      toast.success('Changes saved — previous version stored in history');
      navigate(`/articles/${id}`);
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <div className="breadcrumb">
        <Link to="/articles">Articles</Link>
        <Icon name="chevronRight" size={14} />
        <Link to={`/articles/${id}`}>{article.title}</Link>
        <Icon name="chevronRight" size={14} />
        <span>Edit</span>
      </div>
      <PageHeader
        title="Edit article"
        subtitle={`Currently at revision ${article.version_count + 1}`}
        actions={
          <>
            <StatusBadge status={article.status} />
            <Link to={`/articles/${id}/versions`} className="btn btn-secondary btn-sm">
              <Icon name="history" size={15} /> History
            </Link>
          </>
        }
      />
      <ArticleForm
        mode="edit"
        initial={{
          title: article.title,
          content: article.content,
          category_id: article.category?.id ? String(article.category.id) : '',
          tags: article.tags,
          status: article.status,
          change_summary: '',
        }}
        submitting={submitting}
        fieldErrors={fieldErrors}
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/articles/${id}`)}
      />
    </div>
  );
}
