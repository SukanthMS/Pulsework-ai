import { useRef, useState } from 'react';
import { z } from 'zod';

const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

// Zod schema defining validation rules for a new task
const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, 'Title must be at least 3 characters.')
    .max(100, 'Title must be 100 characters or fewer.'),
  description: z
    .string()
    .trim()
    .min(5, 'Description must be at least 5 characters.')
    .max(500, 'Description must be 500 characters or fewer.'),
  priority: z.enum(['low', 'medium', 'high'], {
    message: 'Please choose a valid priority.',
  }),
  dueDate: z.string().min(1, 'Due date is required.'),
});

// Form for creating a new task with optional 5 MB image attachment
function TaskForm({ onAddTask, isSubmitting }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [autoSummarize, setAutoSummarize] = useState(false);
  const [errors, setErrors] = useState({});
  const fileInputRef = useRef(null);

  function handleFileChange(event) {
    const file = event.target.files?.[0] || null;
    if (!file) {
      setAttachment(null);
      setErrors((prev) => ({ ...prev, attachment: '' }));
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setAttachment(null);
      event.target.value = '';
      setErrors((prev) => ({
        ...prev,
        attachment: 'Only JPEG, PNG, WEBP, or GIF images are allowed.',
      }));
      return;
    }

    if (file.size > MAX_ATTACHMENT_BYTES) {
      setAttachment(null);
      event.target.value = '';
      setErrors((prev) => ({
        ...prev,
        attachment: 'Image attachment must be 5 MB or smaller.',
      }));
      return;
    }

    setAttachment(file);
    setErrors((prev) => ({ ...prev, attachment: '' }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const result = taskSchema.safeParse({
      title,
      description,
      priority,
      dueDate,
    });

    if (!result.success) {
      const fieldErrors = {};
      for (const issue of result.error.issues) {
        const fieldName = issue.path[0];
        if (!fieldErrors[fieldName]) {
          fieldErrors[fieldName] = issue.message;
        }
      }
      setErrors(fieldErrors);
      return;
    }

    const formData = new FormData();
    formData.append('title', result.data.title);
    formData.append('description', result.data.description);
    formData.append('priority', result.data.priority);
    formData.append('dueDate', result.data.dueDate);
    if (attachment) {
      formData.append('attachment', attachment);
    }

    const created = await onAddTask(formData, autoSummarize);
    if (!created) return;

    setTitle('');
    setDescription('');
    setPriority('medium');
    setDueDate('');
    setAttachment(null);
    setAutoSummarize(false);
    setErrors({});
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }

  return (
    <section className="task-form-card">
      <h2 className="section-heading">Create New Task</h2>

      {/* noValidate disables browser popups so our inline Zod errors show */}
      <form className="task-form" onSubmit={handleSubmit} noValidate>
        <div className="form-group">
          <label htmlFor="task-title">Title</label>
          <input
            id="task-title"
            type="text"
            placeholder="e.g., Update onboarding prompt"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setErrors({ ...errors, title: '' });
            }}
          />
          {errors.title && <p className="error-text">{errors.title}</p>}
        </div>

        <div className="form-group">
          <label htmlFor="task-description">Description</label>
          <textarea
            id="task-description"
            rows="3"
            placeholder="Describe what needs to be done..."
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              setErrors({ ...errors, description: '' });
            }}
          />
          {errors.description && (
            <p className="error-text">{errors.description}</p>
          )}
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="task-priority">Priority</label>
            <select
              id="task-priority"
              value={priority}
              onChange={(e) => {
                setPriority(e.target.value);
                setErrors({ ...errors, priority: '' });
              }}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            {errors.priority && <p className="error-text">{errors.priority}</p>}
          </div>

          <div className="form-group">
            <label htmlFor="task-due-date">Due Date</label>
            <input
              id="task-due-date"
              type="date"
              value={dueDate}
              onChange={(e) => {
                setDueDate(e.target.value);
                setErrors({ ...errors, dueDate: '' });
              }}
            />
            {errors.dueDate && <p className="error-text">{errors.dueDate}</p>}
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="task-attachment">
            Image Attachment (optional, max 5 MB)
          </label>
          <input
            id="task-attachment"
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFileChange}
          />
          {errors.attachment && (
            <p className="error-text">{errors.attachment}</p>
          )}
        </div>

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={autoSummarize}
            onChange={(e) => setAutoSummarize(e.target.checked)}
          />
          <span>Auto-summarize with AI after saving</span>
        </label>

        <button
          type="submit"
          className="submit-button"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Saving...' : 'Add Task'}
        </button>
      </form>
    </section>
  );
}

export default TaskForm;
