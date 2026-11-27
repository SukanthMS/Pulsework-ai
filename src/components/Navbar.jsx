// Top navigation bar with brand title and mobile sidebar toggle button
function Navbar({ onToggleSidebar }) {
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
        <span className="task-count-pill">Workspace</span>
      </div>
    </header>
  );
}

export default Navbar;
