import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';

// Top navigation bar with live notification badge, user role badge, and logout
function Navbar({ onToggleSidebar }) {
  const { user, logout } = useAuth();
  const socketState = useSocket();
  const unreadCount = socketState?.unreadCount || 0;

  return (
    <header className="navbar">
      <div className="navbar-left">
        {/* Menu button only visible on smaller screens */}
        <button
          type="button"
          className="menu-button"
          onClick={onToggleSidebar}
          aria-label="Toggle sidebar"
        >
          ☰
        </button>
        <span className="brand-title">PulseWorks AI</span>
      </div>

      <div className="navbar-right">
        {user && (
          <>
            {unreadCount > 0 && (
              <Link to="/activity" className="notification-badge-link">
                {unreadCount} new
              </Link>
            )}
            <span className="navbar-user-name">{user.name}</span>
            <span className={`task-count-pill role-pill-${user.role}`}>
              {user.role}
            </span>
            <button
              type="button"
              className="logout-button"
              onClick={logout}
            >
              Logout
            </button>
          </>
        )}
      </div>
    </header>
  );
}

export default Navbar;
