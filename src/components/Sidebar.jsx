// Sidebar with navigation items; slides open on mobile screens
function Sidebar({ isOpen, onClose }) {
  const navItems = ['Tasks', 'Analytics', 'Settings'];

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
          {navItems.map((label, index) => (
            <button
              key={label}
              type="button"
              className={index === 0 ? 'sidebar-link active' : 'sidebar-link'}
              onClick={onClose}
            >
              {label}
            </button>
          ))}
        </nav>
      </aside>
    </>
  );
}

export default Sidebar;
