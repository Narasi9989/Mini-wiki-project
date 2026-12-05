import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getErrorMessage } from '../api/axiosClient';
import EmptyState from '../components/EmptyState';
import Icon from '../components/Icon';
import { FullPageLoader, Spinner } from '../components/Loader';
import MarkdownRenderer from '../components/MarkdownRenderer';
import PageHeader from '../components/PageHeader';
import { useAIStatus } from '../hooks/useAIStatus';
import { aiService } from '../services/aiService';

<<<<<<< HEAD
const EXAMPLES = [
  'How do I request VPN access?',
  'What is the leave policy?',
  'What are Engineering standards?',
  'Show DevOps runbooks',
  'How many HR articles are available?',
];
=======
const EXAMPLES = ['How do I request VPN access?', 'What is the code review process?', 'How do I submit expenses?'];
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804

export default function AskPage() {
  const aiEnabled = useAIStatus();
  const [question, setQuestion] = useState('');
  const [asking, setAsking] = useState(false);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);

  const ask = async (text) => {
    const q = text.trim();
    if (q.length < 3 || asking) return;
    setAsking(true);
    setError(null);
    try {
      const result = await aiService.ask(q);
      setHistory((h) => [{ id: Date.now(), question: q, ...result }, ...h]);
      setQuestion('');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not get an answer. Please try again.'));
    } finally {
      setAsking(false);
    }
  };

  const onSubmit = (e) => {
    e.preventDefault();
    ask(question);
  };

  if (aiEnabled === null) return <FullPageLoader label="Loading…" />;
  if (!aiEnabled) {
    return (
      <div className="page">
        <PageHeader title="Ask the Wiki" />
        <EmptyState
          icon="sparkles"
          title="AI features are turned off"
          description="Ask the Wiki is not available on this server. You can still use search to find articles."
          action={
            <Link to="/search" className="btn btn-primary">
              <Icon name="search" size={16} /> Go to search
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="page ask-page">
      <PageHeader
        title="Ask the Wiki"
        subtitle="Ask a question and get a short answer drawn from the articles you can access, with links to the sources."
      />

      <form className="card ask-form" onSubmit={onSubmit}>
        <div className="ask-input-row">
          <Icon name="sparkles" size={18} className="ask-input-icon" />
          <input
            className="input"
            placeholder="e.g. How do I request VPN access?"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            maxLength={500}
            autoFocus
            aria-label="Your question"
          />
          <button type="submit" className="btn btn-primary" disabled={asking || question.trim().length < 3}>
            {asking ? <Spinner size={15} /> : <Icon name="send" size={15} />} Ask
          </button>
        </div>
        {!history.length && !asking && (
          <div className="ask-examples">
            <span>Try:</span>
            {EXAMPLES.map((example) => (
              <button type="button" key={example} className="chip" onClick={() => ask(example)}>
                {example}
              </button>
            ))}
          </div>
        )}
      </form>

      {error && (
        <div className="alert alert-danger">
          <Icon name="alert" size={16} /> {error}
        </div>
      )}

      {asking && (
        <div className="card ask-answer ai-loading">
          <Spinner size={18} /> Searching the wiki and writing an answer…
        </div>
      )}

      {history.map((item) => (
        <article className="card ask-answer" key={item.id}>
          <div className="ask-question">
            <Icon name="user" size={15} /> {item.question}
          </div>
          {item.answered ? (
            <MarkdownRenderer content={item.answer} />
          ) : (
            <div className="alert alert-muted ask-unanswered">
              <Icon name="info" size={16} /> {item.answer}
            </div>
          )}
          {item.sources.length > 0 && (
            <div className="ask-sources">
<<<<<<< HEAD
              <div className="field-label">Sources used</div>
=======
              <div className="field-label">Sources</div>
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
              {item.sources.map((source) => (
                <Link key={source.id} to={`/articles/${source.id}`} className="ask-source">
                  <Icon name="file" size={15} />
                  <span>
                    <strong>{source.title}</strong>
<<<<<<< HEAD
                    <small>
                      {source.category && `Category: ${source.category.name}`}
                      {source.category && source.author && ' · '}
                      {source.author && `Author: ${source.author.name}`}
                    </small>
=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
                    <small>{source.excerpt}</small>
                  </span>
                </Link>
              ))}
            </div>
          )}
          <p className="field-hint">
<<<<<<< HEAD
            <Icon name="info" size={12} />{' '}
            {item.grounded_by === 'database'
              ? 'Answered directly from the database (exact figures, not AI-generated).'
              : item.grounded_by === 'application'
                ? 'Answered from Mini Wiki application knowledge (roles, versioning, search, etc.).'
                : 'AI-generated from wiki articles. Check the sources for details.'}
=======
            <Icon name="info" size={12} /> AI-generated from wiki articles. Check the sources for details.
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
          </p>
        </article>
      ))}
    </div>
  );
}
