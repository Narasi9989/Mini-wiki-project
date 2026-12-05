import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { permissions } from '../utils/permissions';
import Avatar from './Avatar';
import Icon from './Icon';
import RoleBadge from './RoleBadge';

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const onClick = (e) => menuRef.current && !menuRef.current.contains(e.target) && setMenuOpen(false);
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const submitSearch = (e) => {
    e.preventDefault();
    const term = query.trim();
    navigate(term ? `/search?keyword=${encodeURIComponent(term)}` : '/search');
    setQuery('');
    inputRef.current?.blur();
  };

  return (
    <header className="topbar">
      <button className="icon-btn menu-btn" onClick={onMenuClick} aria-label="Open navigation">
        <Icon name="menu" />
      </button>

      <form className="topbar-search" onSubmit={submitSearch}>
        <Icon name="search" size={17} />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search the knowledge base…"
          aria-label="Search the knowledge base"
        />
        <kbd>Ctrl K</kbd>
      </form>

      <div className="topbar-actions">
        {permissions.createArticle(user?.role) && (
          <Link to="/articles/new" className="btn btn-primary btn-sm hide-mobile">
            <Icon name="plus" size={16} /> New article
          </Link>
        )}
        <button
          className="icon-btn"
          onClick={toggleTheme}
          aria-label="Toggle theme"
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
        </button>

        <div className="user-menu" ref={menuRef}>
          <button className="user-menu-trigger" onClick={() => setMenuOpen((o) => !o)}>
            <Avatar name={user?.name} size={32} />
            <span className="user-menu-name hide-mobile">{user?.name?.split(' ')[0]}</span>
            <Icon name="chevronDown" size={15} className="hide-mobile" />
          </button>
          {menuOpen && (
            <div className="dropdown">
              <div className="dropdown-header">
                <Avatar name={user?.name} size={40} />
                <div>
                  <div className="dropdown-name">{user?.name}</div>
                  <div className="dropdown-email">{user?.email}</div>
                  <RoleBadge role={user?.role} />
                </div>
              </div>
              <button className="dropdown-item" onClick={toggleTheme}>
                <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={16} />
                {theme === 'dark' ? 'Light mode' : 'Dark mode'}
              </button>
<<<<<<< HEAD
              <Link to="/profile" className="dropdown-item" onClick={() => setMenuOpen(false)}>
                <Icon name="user" size={16} /> My profile
              </Link>
=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
              <button className="dropdown-item danger" onClick={logout}>
                <Icon name="logout" size={16} /> Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
