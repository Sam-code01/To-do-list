import TaskItem from './TaskItem'

function TaskList({
  tasks,
  totalCount,
  currentFilter,
  searchQuery,
  isLoading,
  busyTaskId,
  onToggleComplete,
  onStartEdit,
  onDeleteTask,
  onResetFilters,
}) {
  if (isLoading) {
    return (
      <div className="state-box" role="status" aria-live="polite">
        <div className="spinner" aria-hidden="true" />
        <p className="state-title">Loading your tasks...</p>
        <p className="state-subtitle">Connecting to the TaskFlow backend API.</p>
      </div>
    )
  }

  if (totalCount === 0) {
    return (
      <div className="state-box empty-state">
        <div className="empty-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M9 11l3 3L22 4"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <p className="state-title">Your list is clear</p>
        <p className="state-subtitle">
          Add your first task in the box above. Every task saves straight to MongoDB.
        </p>
      </div>
    )
  }

  if (tasks.length === 0) {
    const hasSearch = searchQuery.trim().length > 0
    return (
      <div className="state-box">
        <p className="state-title">No matching tasks</p>
        <p className="state-subtitle">
          {hasSearch
            ? `No ${currentFilter === 'all' ? '' : `${currentFilter} `}tasks match "${searchQuery.trim()}".`
            : currentFilter === 'completed'
              ? 'You have not completed any tasks yet. Check one off to see it here!'
              : 'All caught up — zero pending tasks right now!'}
        </p>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onResetFilters}
        >
          Reset Filters
        </button>
      </div>
    )
  }

  return (
    <div className="task-list" aria-live="polite">
      {tasks.map((task) => (
        <TaskItem
          key={task._id}
          task={task}
          onToggleComplete={onToggleComplete}
          onStartEdit={onStartEdit}
          onDeleteTask={onDeleteTask}
          isBusy={busyTaskId === task._id}
        />
      ))}
    </div>
  )
}

export default TaskList
