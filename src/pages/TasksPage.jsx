import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';

// Tasks page: loads tasks, supports uploads, and uses rate-limited AI proxy routes
function TasksPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [summarizingTaskId, setSummarizingTaskId] = useState('');
  const [isSummarizingAll, setIsSummarizingAll] = useState(false);
  const [digest, setDigest] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchTasks() {
      try {
        setIsLoading(true);
        setError('');
        const data = await apiRequest('/tasks');
        setTasks(data);
      } catch (err) {
        setError(err.message || 'Could not load tasks.');
      } finally {
        setIsLoading(false);
      }
    }

    fetchTasks();
  }, []);

  async function handleSummarizeTask(taskId) {
    try {
      setSummarizingTaskId(taskId);
      setError('');
      const data = await apiRequest(`/ai/summarize-task/${taskId}`, {
        method: 'POST',
      });
      setTasks((prev) =>
        prev.map((item) => (item._id === taskId ? data.task : item))
      );
    } catch (err) {
      setError(err.message || 'Could not summarize task.');
    } finally {
      setSummarizingTaskId('');
    }
  }

  async function handleSummarizeAll() {
    try {
      setIsSummarizingAll(true);
      setError('');
      const data = await apiRequest('/ai/summarize-tasks', {
        method: 'POST',
        body: JSON.stringify({}),
      });
      setDigest(data);
    } catch (err) {
      setError(err.message || 'Could not generate workspace summary.');
    } finally {
      setIsSummarizingAll(false);
    }
  }

  async function handleAddTask(formData, autoSummarize = false) {
    let createdTask;
    try {
      setIsSubmitting(true);
      setError('');
      createdTask = await apiRequest('/tasks', {
        method: 'POST',
        body: formData,
      });
      setTasks((prev) => [createdTask, ...prev]);
    } catch (err) {
      setError(err.message || 'Could not create task.');
      return false;
    } finally {
      setIsSubmitting(false);
    }

    if (autoSummarize && createdTask?._id) {
      await handleSummarizeTask(createdTask._id);
    }

    return true;
  }

  async function handleDeleteTask(taskId) {
    try {
      setError('');
      await apiRequest(`/tasks/${taskId}`, { method: 'DELETE' });
      setTasks((prev) => prev.filter((item) => item._id !== taskId));
    } catch (err) {
      setError(err.message || 'Could not delete task.');
    }
  }

  return (
    <div>
      <TaskForm onAddTask={handleAddTask} isSubmitting={isSubmitting} />

      <section className="task-list-section">
        <div className="tasks-section-header">
          <h2 className="section-heading">
            {user?.role === 'admin' ? 'All Workspace Tasks (Admin)' : 'My Tasks'}
          </h2>

          {tasks.length > 0 && (
            <button
              type="button"
              className="ai-button"
              onClick={handleSummarizeAll}
              disabled={isSummarizingAll}
            >
              {isSummarizingAll ? 'Summarizing...' : 'AI Summarize All'}
            </button>
          )}
        </div>

        {isLoading && <p className="status-message">Loading tasks...</p>}

        {error && (
          <p className="error-banner" role="alert">
            {error}
          </p>
        )}

        {digest && (
          <div className="ai-digest-card">
            <div className="tasks-section-header">
              <p className="ai-summary-label">
                AI Workspace Summary ({digest.taskCount}{' '}
                {digest.taskCount === 1 ? 'task' : 'tasks'})
              </p>
              <button
                type="button"
                className="logout-button"
                onClick={() => setDigest(null)}
              >
                Dismiss
              </button>
            </div>
            <p className="ai-digest-text">{digest.summary}</p>
          </div>
        )}

        {!isLoading && !error && tasks.length === 0 && (
          <p className="empty-state">No tasks found.</p>
        )}

        {!isLoading && tasks.length > 0 && (
          <div className="task-grid">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onDelete={handleDeleteTask}
                onSummarize={handleSummarizeTask}
                isSummarizing={summarizingTaskId === task._id}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default TasksPage;
