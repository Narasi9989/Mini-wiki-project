import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import { useAuth } from '../hooks/useAuth';
import { permissions } from '../utils/permissions';

const CONTENT_TYPES = [
  'Runbooks and standard operating procedures',
  'Onboarding guides for new team members',
  'Architecture decisions and technical documentation',
  'Troubleshooting guides',
  'Company policies',
  'Meeting notes and decision records',
  'Product plans and release notes',
];

const SECTIONS = [
  { id: 'what',     label: 'What is KnowNest' },
  { id: 'organize', label: 'Collections' },
  { id: 'search',   label: 'Search' },
  { id: 'roles',    label: 'Roles' },
  { id: 'reviews',  label: 'Review workflow' },
  { id: 'history',  label: 'Version history' },
  { id: 'ai',       label: 'AI assistant' },
  { id: 'start',    label: 'Getting started' },
];

const DEFAULT_COLLECTIONS = [
  { name: 'Engineering Playbooks', desc: 'Deployment guides, runbooks, on-call procedures.' },
  { name: 'Onboarding Hub',        desc: 'Everything a new team member needs on day one.' },
  { name: 'Policies',              desc: 'Company-wide rules, processes, and decisions.' },
  { name: 'Runbooks',              desc: 'Step-by-step responses to common incidents.' },
];

const ROLES = [
  {
    name: 'Admin',
    color: 'admin',
    icon: 'shield',
    can: [
      'Manage users and assign roles',
      'Publish articles without a review',
      'Configure workspace settings',
      'Delete articles and restore from trash',
    ],
  },
  {
    name: 'Editor',
    color: 'editor',
    icon: 'edit',
    can: [
      'Create, edit, and archive articles',
      'Request a named reviewer',
      'Approve or request changes on others' + "'" + ' drafts',
      'Create and manage collections',
    ],
  },
  {
    name: 'Viewer',
    color: 'viewer',
    icon: 'eye',
    can: [
      'Read all published articles',
      'Search and browse collections',
      'Comment and @mention colleagues',
      'Bookmark articles and collections',
    ],
  },
];

const STEPS = [
  { num: '01', label: 'Draft',      desc: 'An editor writes the article. It is visible only to contributors.' },
  { num: '02', label: 'In Review',  desc: 'The editor requests a named reviewer. The reviewer gets a notification.' },
  { num: '03', label: 'Published',  desc: 'Once approved, the article is live and searchable by the whole team.' },
];

function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
    if (!els.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length) setActive(visible[0].target.id);
      },
      { rootMargin: '0px 0px -60% 0px', threshold: 0 },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [ids.join(',')]);
  return active;
}

export default function AboutPage() {
  const { user } = useAuth();
  const role = user?.role;
  const canWrite = permissions.createArticle(role);
  const isAdmin = permissions.manageUsers(role);
  const active = useActiveSection(SECTIONS.map((s) => s.id));

  return (
    <div className="about-page">
      <div className="about-layout">

        {/* ── Main content ── */}
        <article className="about-main" aria-label="What is KnowNest">

          {/* Page header */}
          <header className="about-header">
            <div className="about-header-pill">
              <Icon name="book" size={13} />
              <span>Documentation</span>
            </div>
            <h1 className="about-title">What is KnowNest?</h1>
            <p className="about-subtitle">
              A quick guide to what KnowNest does, how it's structured, and how your team uses it.
            </p>
          </header>

          {/* What is it */}
          <section id="what" className="about-section">
            <p>
              KnowNest is your team's internal knowledge base — a shared library where important
              documentation lives and can be found by anyone who needs it. Instead of searching chat
              history or old email threads, your team writes things down once, keeps them up to date,
              and finds them in seconds.
            </p>
            <p>
              Articles go through a review step before they are published, so the information the team
              reads has been checked. Every save is stored as a version, so nothing is ever permanently
              lost. Access is controlled by roles, so the right people can write, review, or read.
            </p>

            <div className="about-content-types">
              <div className="about-content-types-label">What your team can keep here</div>
              <ul className="about-checklist">
                {CONTENT_TYPES.map((item) => (
                  <li key={item}>
                    <span className="about-check"><Icon name="check" size={13} /></span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Collections */}
          <section id="organize" className="about-section">
            <h2>Collections</h2>
            <p>
              Articles are grouped into <strong>collections</strong>. A collection is like a folder
              for a topic or team. KnowNest starts with four default collections and you can create
              your own. Star the ones you use most to pin them in the sidebar.
            </p>
            <div className="about-collections-grid">
              {DEFAULT_COLLECTIONS.map((c) => (
                <div key={c.name} className="about-collection-card">
                  <span className="about-collection-icon">
                    <Icon name="layers" size={16} />
                  </span>
                  <div>
                    <div className="about-collection-name">{c.name}</div>
                    <div className="about-collection-desc">{c.desc}</div>
                  </div>
                </div>
              ))}
            </div>
            <p className="about-hint">
              <Link to="/collections">Browse all collections →</Link>
            </p>
          </section>

          {/* Search */}
          <section id="search" className="about-section">
            <h2>Search</h2>
            <p>
              Press <kbd>Ctrl K</kbd> (or <kbd>⌘ K</kbd> on Mac) from anywhere to open search.
              KnowNest searches titles, body text, and tags at the same time, and highlights the
              matching words in the results.
            </p>
            <p>
              You can narrow results by <strong>category</strong>, <strong>tag</strong>,{' '}
              <strong>status</strong>, or <strong>author</strong>. When semantic search is enabled
              (requires Ollama), the search also understands meaning, not just exact words.
            </p>
            <p className="about-hint">
              <Link to="/search">Open search →</Link>
            </p>
          </section>

          {/* Roles */}
          <section id="roles" className="about-section">
            <h2>Roles</h2>
            <p>
              Every person on the team has one of three roles. Roles are enforced in the backend —
              hiding a button is not enough. Admins assign roles; creating an account gives you
              Viewer access by default.
            </p>
            <div className="about-roles">
              {ROLES.map((r) => (
                <div key={r.name} className={`about-role-card about-role-${r.name.toLowerCase()}`}>
                  <div className="about-role-header">
                    <span className="about-role-icon">
                      <Icon name={r.icon} size={15} />
                    </span>
                    <span className="about-role-name">{r.name}</span>
                  </div>
                  <ul className="about-role-list">
                    {r.can.map((line) => (
                      <li key={line}>
                        <span className="about-check about-check-sm"><Icon name="check" size={11} /></span>
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            {isAdmin && (
              <p className="about-hint">
                <Link to="/users">Manage users and roles →</Link>
              </p>
            )}
          </section>

          {/* Reviews */}
          <section id="reviews" className="about-section">
            <h2>Review workflow</h2>
            <p>
              Articles do not have to go live the moment they are written. An editor writes a draft,
              requests a named reviewer, and the reviewer approves or asks for changes. The workspace
              can require an approved review before anything is published.
            </p>
            <div className="about-steps">
              {STEPS.map((s, i) => (
                <div key={s.num} className="about-step">
                  <div className="about-step-num">{s.num}</div>
                  <div className="about-step-body">
                    <div className="about-step-label">{s.label}</div>
                    <div className="about-step-desc">{s.desc}</div>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className="about-step-arrow" aria-hidden="true">
                      <Icon name="arrowRight" size={14} />
                    </div>
                  )}
                </div>
              ))}
            </div>
            {canWrite && (
              <p className="about-hint">
                <Link to="/reviews">Open the review queue →</Link>
              </p>
            )}
          </section>

          {/* History */}
          <section id="history" className="about-section">
            <h2>Version history</h2>
            <p>
              Every time someone saves an article, KnowNest creates a version. You can open the
              history from any article, pick any two versions, and see a colour diff — added lines
              in green, removed lines in red. Restoring an older version takes one click.
            </p>
            <p>
              Optimistic locking means two people editing at the same time will never silently
              overwrite each other: the second save returns a conflict notice instead.
            </p>
          </section>

          {/* AI */}
          <section id="ai" className="about-section">
            <h2>AI assistant</h2>
            <p>
              When AI is enabled, the assistant reads your own articles to answer questions and
              cites the source for every claim. This is retrieval-augmented generation (RAG): the
              answer comes from your team's documentation, not from the open internet.
            </p>
            <p>
              KnowNest supports three AI providers: <strong>Ollama</strong> (free, runs on your
              machine — no data leaves your network), <strong>Google Gemini</strong>, and{' '}
              <strong>Anthropic Claude</strong>. The AI features are off by default and require
              configuration in <code>backend/.env</code>.
            </p>
            <p className="about-hint">
              <Link to="/ask">Open the AI assistant →</Link>
            </p>
          </section>

          {/* Getting started */}
          <section id="start" className="about-section">
            <h2>Getting started</h2>
            <p>Here are the most useful places to begin:</p>
            <div className="about-start-links">
              <Link to="/" className="about-start-card">
                <span className="about-start-icon"><Icon name="dashboard" size={18} /></span>
                <div>
                  <div className="about-start-title">Dashboard</div>
                  <div className="about-start-desc">Pending reviews, activity, and article counts at a glance</div>
                </div>
              </Link>
              <Link to="/collections" className="about-start-card">
                <span className="about-start-icon"><Icon name="layers" size={18} /></span>
                <div>
                  <div className="about-start-title">Collections</div>
                  <div className="about-start-desc">Browse and explore organised content by topic</div>
                </div>
              </Link>
              {canWrite && (
                <Link to="/articles/new" className="about-start-card">
                  <span className="about-start-icon"><Icon name="edit" size={18} /></span>
                  <div>
                    <div className="about-start-title">New article</div>
                    <div className="about-start-desc">Start writing from a template or a blank page</div>
                  </div>
                </Link>
              )}
              <Link to="/search" className="about-start-card">
                <span className="about-start-icon"><Icon name="search" size={18} /></span>
                <div>
                  <div className="about-start-title">Search</div>
                  <div className="about-start-desc">Find anything by title, text, tag, or author</div>
                </div>
              </Link>
            </div>
          </section>
        </article>

        {/* ── Table of contents ── */}
        <aside className="about-toc-panel" aria-label="On this page">
          <div className="about-toc-heading">On this page</div>
          <nav className="toc">
            <ul>
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    className={active === s.id ? 'toc-active' : ''}
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
      </div>
    </div>
  );
}
