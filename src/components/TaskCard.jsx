// Displays a single task item with optional Cloudinary attachment and delete action
function TaskCard({ task, onDelete }) {
  const formattedDate = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString()
    : 'N/A';

  return (
    <article className="task-card">
      <div className="task-card-header">
        <h3 className="task-title">{task.title}</h3>
        <span className={`priority-badge priority-${task.priority}`}>
          {task.priority}
        </span>
      </div>

      <p className="task-description">{task.description}</p>

      {task.attachmentUrl && (
        <a
          href={task.attachmentUrl}
          target="_blank"
          rel="noreferrer"
          className="task-attachment-link"
        >
          <img
            src={task.attachmentUrl}
            alt={`Attachment for ${task.title}`}
            className="task-attachment-image"
          />
        </a>
      )}

      <div className="task-card-footer task-card-footer-row">
        <div>
          <span className="task-due-date">Due: {formattedDate}</span>
          {task.createdBy?.name && (
            <p className="task-creator">By: {task.createdBy.name}</p>
          )}
        </div>

        {onDelete && (
          <button
            type="button"
            className="danger-button"
            onClick={() => onDelete(task._id)}
          >
            Delete
          </button>
        )}
      </div>
    </article>
  );
}

export default TaskCard;
