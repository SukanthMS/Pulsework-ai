import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';

// Tasks page: loads tasks from backend API based on user role and supports image uploads
function TasksPage() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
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

  async function handleAddTask(formData) {
    try {
      setIsSubmitting(true);
      setError('');
      const createdTask = await apiRequest('/tasks', {
        method: 'POST',
        body: formData,
      });
      setTasks((prev) => [createdTask, ...prev]);
      return true;
    } catch (err) {
      setError(err.message || 'Could not create task.');
      return false;
    } finally {
      setIsSubmitting(false);
    }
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
        <h2 className="section-heading">
          {user?.role === 'admin' ? 'All Workspace Tasks (Admin)' : 'My Tasks'}
        </h2>

        {isLoading && <p className="status-message">Loading tasks...</p>}

        {error && (
          <p className="error-banner" role="alert">
            {error}
          </p>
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
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default TasksPage;
