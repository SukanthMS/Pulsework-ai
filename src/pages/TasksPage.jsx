import { useEffect, useState } from 'react';
import { z } from 'zod';
import TaskCard from '../components/TaskCard';
import TaskForm from '../components/TaskForm';

// Zod schema describing one task item returned by JSONPlaceholder
const apiTaskSchema = z.object({
  id: z.number(),
  title: z.string(),
  completed: z.boolean(),
});

// Zod schema for the full API response array
const apiTaskListSchema = z.array(apiTaskSchema);

// Tasks page: fetches external tasks safely and lets users create new tasks
function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  // Fetch initial tasks when the page first loads
  useEffect(() => {
    async function fetchTasks() {
      const apiUrl = import.meta.env.VITE_TASKS_API_URL;

      if (!apiUrl) {
        setError('Tasks API URL is missing in your .env file.');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError('');

        const response = await fetch(apiUrl);

        // Stop early if the server returned an error status (e.g., 404 or 500)
        if (!response.ok) {
          throw new Error('Could not load tasks from the API.');
        }

        const rawData = await response.json();

        // Validate the external JSON data with Zod before using it
        const parsed = apiTaskListSchema.safeParse(rawData);
        if (!parsed.success) {
          throw new Error('Received invalid task data from the API.');
        }

        // Map API fields into the format TaskCard expects
        const formattedTasks = parsed.data.map((item) => ({
          id: item.id,
          title: item.title,
          description: item.completed
            ? 'Status: Completed (loaded from API)'
            : 'Status: Pending (loaded from API)',
          priority: item.completed ? 'low' : 'high',
          dueDate: '2026-12-10',
        }));

        setTasks(formattedTasks);
      } catch (err) {
        setError(err.message || 'Something went wrong while fetching tasks.');
      } finally {
        setIsLoading(false);
      }
    }

    fetchTasks();
  }, []);

  // Add a newly created task from TaskForm to the top of the list
  function handleAddTask(newTaskData) {
    const newTask = {
      id: Date.now(),
      ...newTaskData,
    };
    setTasks([newTask, ...tasks]);
  }

  return (
    <div>
      <TaskForm onAddTask={handleAddTask} />

      <section className="task-list-section">
        <h2 className="section-heading">Tasks</h2>

        {isLoading && <p className="status-message">Loading tasks...</p>}

        {error && (
          <p className="error-banner" role="alert">
            {error}
          </p>
        )}

        {!isLoading && !error && tasks.length === 0 && (
          <p className="empty-state">No tasks found.</p>
        )}

        {!isLoading && !error && tasks.length > 0 && (
          <div className="task-grid">
            {tasks.map((task) => (
              <TaskCard key={task.id} task={task} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default TasksPage;
