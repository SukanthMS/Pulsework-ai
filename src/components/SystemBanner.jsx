import { useState } from 'react';

// Reads the banner text from Vite's environment variable
function SystemBanner() {
  const [isVisible, setIsVisible] = useState(true);
  const message = import.meta.env.VITE_SYSTEM_BANNER;

  // Hide the banner if the env variable is empty or the user dismissed it
  if (!message || !isVisible) {
    return null;
  }

  return (
    <div className="system-banner" role="status">
      <p className="system-banner-text">{message}</p>
      <button
        type="button"
        className="system-banner-close"
        onClick={() => setIsVisible(false)}
        aria-label="Dismiss system banner"
      >
        ×
      </button>
    </div>
  );
}

export default SystemBanner;
