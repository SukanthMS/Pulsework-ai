import { useState } from 'react';
import { useSocket } from '../context/SocketContext';

// Live workspace activity feed and real-time notification chat powered by Socket.io
function ActivityPage() {
  const {
    isConnected,
    onlineUsers,
    activities,
    chatMessages,
    sendChatMessage,
  } = useSocket();

  const [chatInput, setChatInput] = useState('');
  const [error, setError] = useState('');
  const [isSending, setIsSending] = useState(false);

  async function handleSend(event) {
    event.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;

    try {
      setIsSending(true);
      setError('');
      await sendChatMessage(trimmed);
      setChatInput('');
    } catch (err) {
      setError(err.message || 'Failed to send message.');
    } finally {
      setIsSending(false);
    }
  }

  return (
    <section>
      <div className="tasks-section-header">
        <div>
          <h2 className="section-heading">Live Workspace Feed &amp; Chat</h2>
          <p className="page-subtitle">
            Real-time task updates and team notification chat.
          </p>
        </div>

        <span
          className={`task-count-pill ${
            isConnected ? 'status-pill-live' : 'status-pill-offline'
          }`}
        >
          {isConnected ? `Live (${onlineUsers.length} online)` : 'Offline'}
        </span>
      </div>

      {onlineUsers.length > 0 && (
        <div className="online-users-bar">
          <span className="online-label">Online:</span>
          {onlineUsers.map((member) => (
            <span
              key={member._id}
              className={`task-count-pill role-pill-${member.role}`}
            >
              {member.name} ({member.role})
            </span>
          ))}
        </div>
      )}

      <div className="activity-grid">
        <div className="task-form-card activity-panel">
          <h3 className="section-heading">Activity Feed</h3>

          {activities.length === 0 ? (
            <p className="empty-state">No workspace activity yet.</p>
          ) : (
            <div className="feed-list">
              {[...activities].reverse().map((item) => (
                <div key={item._id} className="feed-item">
                  <div className="feed-item-header">
                    <span className="feed-actor">
                      {item.actorName}{' '}
                      <span className="feed-role">({item.actorRole})</span>
                    </span>
                    <span className="feed-time">
                      {new Date(item.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="feed-message">{item.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="task-form-card activity-panel">
          <h3 className="section-heading">Notification Chat</h3>

          {error && (
            <p className="error-banner" role="alert">
              {error}
            </p>
          )}

          <div className="feed-list chat-messages-list">
            {chatMessages.length === 0 ? (
              <p className="empty-state">No messages yet. Say hello!</p>
            ) : (
              chatMessages.map((msg) => (
                <div key={msg._id} className="feed-item">
                  <div className="feed-item-header">
                    <span className="feed-actor">
                      {msg.actorName}{' '}
                      <span className="feed-role">({msg.actorRole})</span>
                    </span>
                    <span className="feed-time">
                      {new Date(msg.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="feed-message">{msg.message}</p>
                </div>
              ))
            )}
          </div>

          <form className="chat-form" onSubmit={handleSend}>
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Send a workspace update..."
              maxLength={500}
              aria-label="Notification chat message"
            />
            <button
              type="submit"
              className="submit-button"
              disabled={isSending || !isConnected || !chatInput.trim()}
            >
              {isSending ? 'Sending...' : 'Send'}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default ActivityPage;
