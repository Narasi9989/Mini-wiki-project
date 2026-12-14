import { Link } from 'react-router-dom';
import logo from '../assets/logo.svg';
import Icon from '../components/Icon';
import { useAuth } from '../hooks/useAuth';

const FEATURES = [
  {
    icon: 'layers',
    title: 'Collections',
    text: 'Group articles by team or topic — Engineering Playbooks, Onboarding Hub, Policies, Runbooks — so people always know where to look.',
    link: '/collections',
  },
  {
    icon: 'search',
    title: 'Search that understands you',
    text: 'Full-text search with highlighted snippets. Press Ctrl K from anywhere. Filter by category, tag, status, or author.',
    link: '/search',
  },
  {
    icon: 'inbox',
    title: 'Review before publishing',
    text: 'Editors write drafts and request a named reviewer. Admins can require approval before anything goes live.',
    link: '/reviews',
  },
  {
    icon: 'history',
    title: 'Full version history',
    text: 'Every save is stored. Compare any two versions side by side with a colour diff, and restore the previous one in one click.',
    link: null,
  },
  {
    icon: 'bell',
    title: 'Real-time notifications',
    text: 'Get notified when someone reviews your article, mentions you in a comment, or updates a page you have bookmarked.',
    link: '/notifications',
  },
  {
    icon: 'sparkles',
    title: 'Ask the wiki',
    text: 'An optional AI assistant reads your own articles to answer questions and cites its sources. Runs locally with Ollama — no data leaves your machine.',
    link: '/ask',
  },
  {
    icon: 'bookmark',
    title: 'Bookmarks',
    text: 'Save articles and collections you care about. You are notified whenever a bookmarked article changes.',
    link: '/bookmarks',
  },
  {
    icon: 'dashboard',
    title: 'Team dashboard',
    text: 'See pending reviews, article counts by status, weekly activity, and top contributors at a glance.',
    link: '/dashboard',
  },
];

const STEPS = [
  {
    num: '01',
    icon: 'edit',
    title: 'Write',
    text: 'Pick a template — Runbook, SOP, Onboarding Guide, Architecture Document — fill it in, add tags, and save as a draft.',
  },
  {
    num: '02',
    icon: 'inbox',
    title: 'Review',
    text: 'Request a named colleague to review it. They approve the article or ask for changes. The full approval history is saved.',
  },
  {
    num: '03',
    icon: 'check',
    title: 'Publish',
    text: 'Once approved, the article is live and searchable by the whole team. Editors can update it; a new version is saved each time.',
  },
];

const ROLES = [
  {
    name: 'Admin',
    color: 'admin',
    icon: 'shield',
    headline: 'Full control',
    abilities: [
      'Manage users and assign roles',
      'Configure workspace settings',
      'Publish without a review',
      'Delete articles and restore from trash',
      'View system status and permission matrix',
    ],
  },
  {
    name: 'Editor',
    color: 'editor',
    icon: 'edit',
    headline: 'Create & review',
    abilities: [
      'Create, edit, and archive articles',
      'Request reviews from named colleagues',
      "Approve or request changes on others' drafts",
      'Create and manage collections',
      'Restore older article versions',
    ],
  },
  {
    name: 'Viewer',
    color: 'viewer',
    icon: 'eye',
    headline: 'Read & discover',
    abilities: [
      'Read all published articles',
      'Search and browse collections',
      'Comment and @mention colleagues (if enabled)',
      'Bookmark articles and collections',
      'Get notified on saved articles',
    ],
  },
];

export default function LandingPage() {
  const { user } = useAuth();
  const appLink = user ? '/' : '/login';
  const year = new Date().getFullYear();

  const ctas = (
    <div className="landing-ctas">
      <div className="landing-cta">
        <Link to={user ? '/' : '/login?mode=register'} className="landing-btn landing-btn-primary">
          {user ? 'Go to your workspace' : 'Get started'} <span aria-hidden="true">→</span>
        </Link>
        <span className="landing-cta-note">
          {user ? `Signed in as ${user.name}` : 'Create your account in a minute'}
        </span>
      </div>
      {!user && (
        <div className="landing-cta">
          <Link to="/login" className="landing-btn landing-btn-secondary">
            Sign in
          </Link>
          <span className="landing-cta-note">Already on the team</span>
        </div>
      )}
    </div>
  );

  return (
    <div className="landing">
      {/* ── Header ── */}
      <header className="landing-header">
        <Link to="/welcome" className="landing-logo" aria-label="KnowNest home">
          <img src={logo} alt="" width={30} height={30} />
          <span>KnowNest</span>
        </Link>
        <nav className="landing-nav" aria-label="Site">
          <a href="#how">How it works</a>
          <a href="#features">Features</a>
          <a href="#roles">Roles</a>
          {!user && <Link to="/login">Sign in</Link>}
          <Link to={appLink} className="landing-open">
            Open app
          </Link>
        </nav>
      </header>

      <main>
        {/* ── Hero ── */}
        <section className="landing-hero">
          <div className="landing-hero-eyebrow">Internal Knowledge Base</div>
          <h1>Your team's knowledge,<br />always up to date</h1>
          <p>
            Stop losing time digging through chat history or outdated files. KnowNest gives your team
            one place to write, review, and find the how-tos, runbooks, and policies that keep work moving.
          </p>
          {ctas}
        </section>

        {/* ── Stats strip ── */}
        <div className="landing-stats" aria-label="At a glance">
          <div className="landing-stat">
            <span className="landing-stat-num">3</span>
            <span className="landing-stat-label">Access roles</span>
          </div>
          <div className="landing-stat-divider" aria-hidden="true" />
          <div className="landing-stat">
            <span className="landing-stat-num">5</span>
            <span className="landing-stat-label">Article states</span>
          </div>
          <div className="landing-stat-divider" aria-hidden="true" />
          <div className="landing-stat">
            <span className="landing-stat-num">3</span>
            <span className="landing-stat-label">Search modes</span>
          </div>
          <div className="landing-stat-divider" aria-hidden="true" />
          <div className="landing-stat">
            <span className="landing-stat-num">∞</span>
            <span className="landing-stat-label">Version history</span>
          </div>
        </div>

        {/* ── How it works ── */}
        <section id="how" className="landing-how" aria-labelledby="how-title">
          <div className="landing-section-label">How it works</div>
          <h2 id="how-title">Write once. Find it forever.</h2>
          <p className="landing-section-sub">
            KnowNest keeps your content moving from idea to published article without losing anything along the way.
          </p>
          <div className="landing-steps">
            {STEPS.map((s, i) => (
              <div key={s.num} className="landing-step">
                <div className="landing-step-icon">
                  <Icon name={s.icon} size={22} />
                </div>
                {i < STEPS.length - 1 && <div className="landing-step-arrow" aria-hidden="true">→</div>}
                <div className="landing-step-num">{s.num}</div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Features ── */}
        <section id="features" className="landing-features" aria-labelledby="features-title">
          <div className="landing-section-label">Features</div>
          <h2 id="features-title">Everything a team wiki needs</h2>
          <p className="landing-section-sub">
            All features below are built and working in the application.
          </p>
          <ul>
            {FEATURES.map((f) => (
              <li key={f.title} className="landing-feature">
                <span className="landing-feature-icon">
                  <Icon name={f.icon} size={20} />
                </span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
                {f.link && user && (
                  <Link to={f.link} className="landing-feature-link">
                    Open <span aria-hidden="true">→</span>
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </section>

        {/* ── Roles ── */}
        <section id="roles" className="landing-roles-section" aria-labelledby="roles-title">
          <div className="landing-section-label">Access control</div>
          <h2 id="roles-title">The right access for every person</h2>
          <p className="landing-section-sub">
            Roles are enforced in the backend — not just hidden buttons. Admins assign roles; sign-up creates a Viewer by default.
          </p>
          <div className="landing-roles">
            {ROLES.map((r) => (
              <div key={r.name} className={`landing-role-card landing-role-${r.color}`}>
                <div className="landing-role-header">
                  <span className="landing-role-icon">
                    <Icon name={r.icon} size={18} />
                  </span>
                  <span className="landing-role-name">{r.name}</span>
                </div>
                <div className="landing-role-headline">{r.headline}</div>
                <ul className="landing-role-abilities">
                  {r.abilities.map((a) => (
                    <li key={a}>
                      <span className="landing-role-check" aria-hidden="true"><Icon name="check" size={13} /></span>
                      {a}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* ── Final CTA ── */}
        <section className="landing-final" aria-labelledby="final-title">
          <h2 id="final-title">Ready to get everyone on the same page?</h2>
          <p className="landing-final-sub">
            KnowNest runs on your machine — no cloud account, no external service, no data leaving your team.
          </p>
          {ctas}
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <div className="landing-footer-brand">
            <Link to="/welcome" className="landing-logo" aria-label="KnowNest home">
              <img src={logo} alt="" width={28} height={28} />
              <span>KnowNest</span>
            </Link>
            <p className="landing-footer-tagline">
              Internal knowledge base for teams that want their docs to stay useful.
            </p>
          </div>
          <div className="landing-footer-col">
            <h3>Product</h3>
            <a href="#how">How it works</a>
            <a href="#features">Features</a>
            <a href="#roles">Roles</a>
            <Link to={appLink}>Open app</Link>
          </div>
          <div className="landing-footer-col">
            <h3>Account</h3>
            {user ? (
              <>
                <Link to="/">Dashboard</Link>
                <Link to="/profile">Your profile</Link>
              </>
            ) : (
              <>
                <Link to="/login">Sign in</Link>
                <Link to="/login?mode=register">Create account</Link>
                <Link to="/forgot-password">Forgot password</Link>
              </>
            )}
          </div>
        </div>
        <div className="landing-copy">© {year} KnowNest</div>
      </footer>
    </div>
  );
}
