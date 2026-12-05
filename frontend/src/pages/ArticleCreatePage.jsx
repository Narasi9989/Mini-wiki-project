import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getErrorMessage, getFieldErrors } from '../api/axiosClient';
import ArticleForm from '../components/ArticleForm';
import Icon from '../components/Icon';
import PageHeader from '../components/PageHeader';
import { useToast } from '../hooks/useToast';
import { articleService } from '../services/articleService';

export default function ArticleCreatePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const imported = location.state?.importedContent
    ? { title: location.state.importedTitle || '', content: location.state.importedContent }
    : undefined;

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      const article = await articleService.create(payload);
      toast.success(`“${article.title}” created`);
      navigate(`/articles/${article.id}`);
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
        <Link to="/articles">
          <Icon name="arrowLeft" size={14} /> Articles
        </Link>
      </div>
      <PageHeader title="Create article" subtitle="Share knowledge with your organisation." />
      {imported && (
        <div className="alert alert-muted">
          <Icon name="info" size={16} /> Imported from <strong>{location.state.importedTitle}</strong>. Review the
          content below before saving.
        </div>
      )}
      <ArticleForm
        mode="create"
        initial={imported}
        submitting={submitting}
        fieldErrors={fieldErrors}
        onSubmit={handleSubmit}
        onCancel={() => navigate('/articles')}
      />
    </div>
  );
}
