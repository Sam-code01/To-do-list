import { useState } from 'react'

function formatRelativeDate(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  const now = new Date()

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const startOfDate = new Date(date.getFullYear(), date.getMonth(), date.getDate())
  const diffDays = Math.round((startOfToday - startOfDate) / (1000 * 60 * 60 * 24))

  const time = date.toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  })

  if (diffDays === 0) return `Today at ${time}`
  if (diffDays === 1) return `Yesterday at ${time}`

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: date.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  })
}

function TaskItem({
  task,
  onToggleComplete,
  onStartEdit,
  onDeleteTask,
  isBusy,
}) {
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  const handleConfirmDelete = async () => {
    await onDeleteTask(task._id)
    setConfirmingDelete(false)
  }

  return (
    <article
      className={`task-item ${task.completed ? 'completed' : ''} ${isBusy ? 'busy' : ''}`}
    >
      <div className="task-main">
        <button
          type="button"
          className={`check-circle ${task.completed ? 'checked' : ''}`}
          onClick={() => onToggleComplete(task._id)}
          disabled={isBusy}
          aria-pressed={task.completed}
          aria-label={`Mark "${task.title}" as ${task.completed ? 'pending' : 'completed'}`}
          title={task.completed ? 'Mark as pending' : 'Mark as completed'}
        >
          {task.completed && (
            <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M3.5 8.5L6.5 11.5L12.5 4.5"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>

        <div className="task-content">
          <div className="task-title-row">
            <h3 className="task-title">{task.title}</h3>
          </div>

          {task.description && (
            <p className="task-description">{task.description}</p>
          )}

          <div className="task-meta-row">
            <span
              className={`status-badge ${task.completed ? 'badge-completed' : 'badge-pending'}`}
            >
              {task.completed ? 'Done' : 'Pending'}
            </span>
            <span className="meta-dot" aria-hidden="true">•</span>
            <span className="task-meta">{formatRelativeDate(task.createdAt)}</span>
          </div>
        </div>
      </div>

      <div className="task-actions">
        {confirmingDelete ? (
          <div className="delete-confirm" role="group" aria-label="Confirm delete">
            <span className="confirm-text">Delete?</span>
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={handleConfirmDelete}
              disabled={isBusy}
            >
              {isBusy ? 'Deleting...' : 'Yes, Delete'}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setConfirmingDelete(false)}
              disabled={isBusy}
            >
              Keep
            </button>
          </div>
        ) : (
          <>
            <button
              type="button"
              className="icon-action-btn"
              onClick={() => onStartEdit(task)}
              disabled={isBusy}
              aria-label={`Edit task "${task.title}"`}
              title="Edit task"
            >
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path
                  d="M13.586 3.586a2 2 0 112.828 2.828l-8.5 8.5L4 16l1.086-3.914 8.5-8.5z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Edit</span>
            </button>
            <button
              type="button"
              className="icon-action-btn danger"
              onClick={() => setConfirmingDelete(true)}
              disabled={isBusy}
              aria-label={`Delete task "${task.title}"`}
              title="Delete task"
            >
              <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path
                  d="M4.5 6h11M8 6V4.5h4V6m-6 0l.75 9.5a1 1 0 001 .9h4.5a1 1 0 001-.9L14 6"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Delete</span>
            </button>
          </>
        )}
      </div>
    </article>
  )
}

export default TaskItem
