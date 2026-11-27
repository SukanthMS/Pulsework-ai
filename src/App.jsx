import { useState } from 'react';
import SystemBanner from './components/SystemBanner';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

// Main app layout shared across all pages
function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <SystemBanner />
      <Navbar onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />

      <div className="dashboard-layout">
        <Sidebar
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        <main className="main-content">
          <section>
            <h2 className="section-heading">PulseWorks AI Workspace</h2>
            <p className="page-subtitle">Basic dashboard layout ready.</p>
          </section>
        </main>
      </div>
    </div>
  );
}

export default App;
