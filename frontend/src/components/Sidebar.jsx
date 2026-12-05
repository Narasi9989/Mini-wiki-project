import { NavLink } from 'react-router-dom';
import logo from '../assets/logo.svg';
import { useAIStatus } from '../hooks/useAIStatus';
import { useAuth } from '../hooks/useAuth';
import { permissions } from '../utils/permissions';
import Avatar from './Avatar';
import Icon from './Icon';
<<<<<<< HEAD
import RoleBadge from './RoleBadge';
=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804

const NAV_SECTIONS = [
  {
    title: 'Workspace',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
      { to: '/articles', label: 'Articles', icon: 'book', end: true },
<<<<<<< HEAD
      { to: '/collections', label: 'Collections', icon: 'layers' },
=======
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
      { to: '/search', label: 'Search', icon: 'search' },
      { to: '/ask', label: 'Ask the Wiki', icon: 'sparkles', requiresAI: true },
      { to: '/categories', label: 'Categories', icon: 'folder' },
    ],
  },
  {
    title: 'Contribute',
    visible: (role) => permissions.createArticle(role),
    items: [{ to: '/articles/new', label: 'New Article', icon: 'plus' }],
  },
  {
    title: 'Administration',
    visible: (role) => permissions.manageUsers(role),
    items: [{ to: '/users', label: 'User Management', icon: 'users' }],
  },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth();
  const aiEnabled = useAIStatus();

  return (
    <>
      <div className={`sidebar-overlay ${open ? 'show' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <img src={logo} alt="" width={34} height={34} />
          <div>
            <div className="brand-name">Mini Wiki</div>
            <div className="brand-sub">Knowledge Portal</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV_SECTIONS.filter((s) => !s.visible || s.visible(user?.role)).map((section) => (
            <div className="nav-section" key={section.title}>
              <div className="nav-section-title">{section.title}</div>
              {section.items.filter((item) => !item.requiresAI || aiEnabled).map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                  onClick={onClose}
                >
                  <Icon name={item.icon} size={18} />
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
<<<<<<< HEAD
            <NavLink to="/profile" className="flex min-w-0 flex-1 items-center gap-[10px] no-underline" onClick={onClose}>
              <Avatar name={user?.name} size={36} />
              <div className="sidebar-user-info">
                <div className="sidebar-user-name">{user?.name}</div>
                <RoleBadge role={user?.role} />
              </div>
            </NavLink>
=======
            <Avatar name={user?.name} size={36} />
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{user?.name}</div>
              <div className="sidebar-user-role">
                <Icon name="shield" size={12} /> {user?.role}
              </div>
            </div>
>>>>>>> 8c6c7213bda90ed4bd1487117cd32f256f69a804
            <button className="icon-btn sidebar-logout" onClick={logout} title="Sign out" aria-label="Sign out">
              <Icon name="logout" size={17} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
