import { useState } from 'react';

// Settings page with basic useState form controls
function SettingsPage() {
  const [workspaceName, setWorkspaceName] = useState('PulseWorks AI');
  const [defaultPriority, setDefaultPriority] = useState('medium');
  const [savedMessage, setSavedMessage] = useState('');

  function handleSave(event) {
    event.preventDefault();
    setSavedMessage(`Settings saved for "${workspaceName}".`);
  }

  return (
    <section className="task-form-card">
      <h2 className="section-heading">Settings</h2>

      <form className="task-form" onSubmit={handleSave}>
        <div className="form-group">
          <label htmlFor="workspace-name">Workspace Name</label>
          <input
            id="workspace-name"
            type="text"
            value={workspaceName}
            onChange={(e) => {
              setWorkspaceName(e.target.value);
              setSavedMessage('');
            }}
          />
        </div>

        <div className="form-group">
          <label htmlFor="default-priority">Default Task Priority</label>
          <select
            id="default-priority"
            value={defaultPriority}
            onChange={(e) => {
              setDefaultPriority(e.target.value);
              setSavedMessage('');
            }}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>

        <button type="submit" className="submit-button">
          Save Settings
        </button>

        {savedMessage && <p className="success-text">{savedMessage}</p>}
      </form>
    </section>
  );
}

export default SettingsPage;
