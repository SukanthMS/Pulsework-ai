// Displays a single task item with title, description, priority, and due date
function TaskCard({ task }) {
  return (
    <article className="task-card">
      <div className="task-card-header">
        <h3 className="task-title">{task.title}</h3>
        <span className={`priority-badge priority-${task.priority}`}>
          {task.priority}
        </span>
      </div>

      <p className="task-description">{task.description}</p>

      <div className="task-card-footer">
        <span className="task-due-date">Due: {task.dueDate}</span>
      </div>
    </article>
  );
}

export default TaskCard;
