import { useState } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useSocket } from './context/SocketContext';
import SystemBanner from './components/SystemBanner';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import TasksPage from './pages/TasksPage';
import ActivityPage from './pages/ActivityPage';
import AnalyticsPage from './pages/AnalyticsPage';
import SettingsPage from './pages/SettingsPage';
import UsersPage from './pages/UsersPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';

// Main app layout with authentication and Admin vs Member route protection
function App() {
  const { user, isAuthLoading } = useAuth();
  const { latestNotification, clearNotification } = useSocket();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  if (isAuthLoading) {
    return (
      <div className="app-shell">
        <SystemBanner />
        <main className="main-content">
          <p className="status-message">Checking session...</p>
        </main>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="app-shell">
        <SystemBanner />
        <Navbar />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </div>
    );
  }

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
          {latestNotification && (
            <div className="live-toast" role="status">
              <span>
                <strong>{latestNotification.actorName}:</strong>{' '}
                {latestNotification.message}
              </span>
              <div className="live-toast-actions">
                <Link to="/activity" onClick={clearNotification}>
                  View
                </Link>
                <button
                  type="button"
                  className="logout-button"
                  onClick={clearNotification}
                >
                  Dismiss
                </button>
              </div>
            </div>
          )}

          <Routes>
            <Route path="/" element={<TasksPage />} />
            <Route path="/activity" element={<ActivityPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route
              path="/users"
              element={
                user.role === 'admin' ? <UsersPage /> : <Navigate to="/" replace />
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
