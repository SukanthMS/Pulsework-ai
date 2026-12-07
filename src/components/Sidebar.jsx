import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

// Sidebar with page navigation links; shows Users link for admins only
function Sidebar({ isOpen, onClose }) {
  const { user } = useAuth();
  const socketState = useSocket();
  const unreadCount = socketState?.unreadCount || 0;

  const navItems = [
    { to: '/', label: 'Tasks' },
    { to: '/activity', label: 'Live Feed & Chat', badge: unreadCount },
    { to: '/analytics', label: 'Analytics' },
    { to: '/settings', label: 'Settings' },
    ...(user?.role === 'admin' ? [{ to: '/users', label: 'Manage Users' }] : []),
  ];

  return (
    <>
      {/* Dark overlay shown behind the sidebar on mobile when open */}
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}

      <aside className={`sidebar ${isOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-header">
          <h2 className="sidebar-title">Menu</h2>
          <button
            type="button"
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close sidebar"
          >
            ×
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                isActive ? 'sidebar-link active' : 'sidebar-link'
              }
              onClick={onClose}
            >
              <span>{item.label}</span>
              {item.badge > 0 && (
                <span className="sidebar-badge">{item.badge}</span>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;
