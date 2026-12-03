import { useAuth } from '../context/AuthContext';

// Top navigation bar with brand title, user role badge, and logout action
function Navbar({ onToggleSidebar }) {
  const { user, logout } = useAuth();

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
