import { useEffect, useState } from 'react'
import FilterTabs from './components/FilterTabs'
import TaskForm from './components/TaskForm'
import TaskList from './components/TaskList'
import {
  addTask,
  deleteTask,
  getErrorMessage,
  getTasks,
  toggleTaskComplete,
  updateTask,
} from './services/taskService'
import './App.css'

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function getTodayLabel() {
  return new Date().toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })
}

function App() {
  const [tasks, setTasks] = useState([])
  const [currentFilter, setCurrentFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [editingTask, setEditingTask] = useState(null)

  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [busyTaskId, setBusyTaskId] = useState(null)
  const [isConnected, setIsConnected] = useState(null)

  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState('')

  const showFeedback = (message) => {
    setError('')
    setFeedback(message)
  }

  // Auto-hide success toast after 3.5 seconds
  useEffect(() => {
    if (!feedback) return undefined
    const timer = setTimeout(() => setFeedback(''), 3500)
    return () => clearTimeout(timer)
  }, [feedback])

  const loadTasks = async () => {
    setIsLoading(true)
    setError('')
    try {
      const data = await getTasks()
      setTasks(Array.isArray(data) ? data : [])
      setIsConnected(true)
    } catch (err) {
      setIsConnected(false)
      setError(getErrorMessage(err, 'Failed to load tasks.'))
    } finally {
      setIsLoading(false)
    }
  }

  // Fetch saved tasks from MongoDB when the app first loads
  useEffect(() => {
    let ignore = false

    const fetchInitialTasks = async () => {
      try {
        const data = await getTasks()
        if (!ignore) {
          setTasks(Array.isArray(data) ? data : [])
          setIsConnected(true)
          setError('')
        }
      } catch (err) {
        if (!ignore) {
          setIsConnected(false)
          setError(getErrorMessage(err, 'Failed to load tasks.'))
        }
      } finally {
        if (!ignore) {
          setIsLoading(false)
        }
      }
    }

    fetchInitialTasks()

    return () => {
      ignore = true
    }
  }, [])

  const handleAddTask = async (taskData) => {
    setIsSubmitting(true)
    setError('')
    try {
      const created = await addTask(taskData)
      setTasks((prev) => [created, ...prev])
      setIsConnected(true)
      showFeedback('Task added and saved to MongoDB.')
      return true
    } catch (err) {
      if (!err.response) setIsConnected(false)
      setError(getErrorMessage(err, 'Failed to add task.'))
      return false
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleUpdateTask = async (id, taskData) => {
    setIsSubmitting(true)
    setError('')
    try {
      const updated = await updateTask(id, taskData)
      setTasks((prev) => prev.map((task) => (task._id === id ? updated : task)))
      setEditingTask(null)
      setIsConnected(true)
      showFeedback('Changes saved.')
      return true
    } catch (err) {
      if (!err.response) setIsConnected(false)
      setError(getErrorMessage(err, 'Failed to update task.'))
      return false
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleToggleComplete = async (id) => {
    setBusyTaskId(id)
    setError('')
    try {
      const updated = await toggleTaskComplete(id)
      setTasks((prev) => prev.map((task) => (task._id === id ? updated : task)))
      setIsConnected(true)
      showFeedback(
        updated.completed ? 'Nice work — task completed!' : 'Task moved back to Pending.'
      )
    } catch (err) {
      if (!err.response) setIsConnected(false)
      setError(getErrorMessage(err, 'Failed to update task status.'))
    } finally {
      setBusyTaskId(null)
    }
  }

  const handleDeleteTask = async (id) => {
    setBusyTaskId(id)
    setError('')
    try {
      await deleteTask(id)
      setTasks((prev) => prev.filter((task) => task._id !== id))
      if (editingTask && editingTask._id === id) {
        setEditingTask(null)
      }
      setIsConnected(true)
      showFeedback('Task deleted.')
    } catch (err) {
      if (!err.response) setIsConnected(false)
      setError(getErrorMessage(err, 'Failed to delete task.'))
    } finally {
      setBusyTaskId(null)
    }
  }

  const handleStartEdit = (task) => {
    setEditingTask(task)
    setError('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const counts = {
    all: tasks.length,
    pending: tasks.filter((task) => !task.completed).length,
    completed: tasks.filter((task) => task.completed).length,
  }

  const progressPercent =
    counts.all === 0 ? 0 : Math.round((counts.completed / counts.all) * 100)

  const visibleTasks = tasks
    .filter((task) => {
      const matchesStatus =
        currentFilter === 'all' ||
        (currentFilter === 'pending' && !task.completed) ||
        (currentFilter === 'completed' && task.completed)

      const matchesSearch = task.title
        .toLowerCase()
        .includes(searchQuery.trim().toLowerCase())

      return matchesStatus && matchesSearch
    })
    .sort((a, b) => {
      if (sortBy === 'oldest') {
        return new Date(a.createdAt) - new Date(b.createdAt)
      }
      if (sortBy === 'title') {
        return a.title.localeCompare(b.title)
      }
      return new Date(b.createdAt) - new Date(a.createdAt)
    })

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand-row">
          <div className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M5 12.5L9.5 17L19 7"
                stroke="currentColor"
                strokeWidth="2.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div>
            <h1>TaskFlow</h1>
            <p className="brand-date">
              {getGreeting()} • {getTodayLabel()}
            </p>
          </div>
        </div>

        <div
          className={`connection-pill ${
            isConnected === true
              ? 'online'
              : isConnected === false
                ? 'offline'
                : 'checking'
          }`}
          role="status"
          aria-live="polite"
        >
          <span className="status-dot" aria-hidden="true" />
          <span>
            {isConnected === true
              ? 'API Connected'
              : isConnected === false
                ? 'API Offline'
                : 'Connecting...'}
          </span>
        </div>
      </header>

      <section className="card overview-card" aria-label="Task progress summary">
        <div className="overview-top">
          <div>
            <p className="overview-title">Your Progress</p>
            <p className="overview-subtitle">
              {counts.all === 0
                ? 'Ready when you are — add your first task below.'
                : `${counts.completed} of ${counts.all} task${counts.all === 1 ? '' : 's'} completed`}
            </p>
          </div>
          <span className="progress-percent">{progressPercent}%</span>
        </div>

        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={progressPercent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Overall task completion progress"
        >
          <div
            className="progress-fill"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="stats-strip">
          <div className="stat-pill">
            <span className="stat-num">{counts.all}</span>
            <span className="stat-label">Total</span>
          </div>
          <div className="stat-pill pending">
            <span className="stat-num">{counts.pending}</span>
            <span className="stat-label">Pending</span>
          </div>
          <div className="stat-pill done">
            <span className="stat-num">{counts.completed}</span>
            <span className="stat-label">Completed</span>
          </div>
        </div>
      </section>

      <main className="app-main">
        {error && (
          <div className="banner banner-error" role="alert">
            <div className="banner-body">
              <strong>Connection or request issue:</strong>
              <span>{error}</span>
            </div>
            <div className="banner-actions">
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={loadTasks}
                disabled={isLoading}
              >
                Retry
              </button>
              <button
                type="button"
                className="banner-close"
                onClick={() => setError('')}
                aria-label="Dismiss error message"
              >
                ×
              </button>
            </div>
          </div>
        )}

        <TaskForm
          key={editingTask ? editingTask._id : 'new-task'}
          onAddTask={handleAddTask}
          onUpdateTask={handleUpdateTask}
          editingTask={editingTask}
          onCancelEdit={() => setEditingTask(null)}
          isSubmitting={isSubmitting}
        />

        <section className="card tasks-section" aria-label="Your tasks">
          <div className="section-heading-row">
            <h2>Your Tasks</h2>
            <span className="visible-count">
              Showing {visibleTasks.length} of {counts.all}
            </span>
          </div>

          <div className="toolbar">
            <FilterTabs
              currentFilter={currentFilter}
              onFilterChange={setCurrentFilter}
              counts={counts}
            />

            <div className="toolbar-right">
              <div className="search-box">
                <svg
                  className="search-icon"
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    cx="9"
                    cy="9"
                    r="5.5"
                    stroke="currentColor"
                    strokeWidth="1.7"
                  />
                  <path
                    d="M13.5 13.5L17 17"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                  />
                </svg>
                <label htmlFor="search-tasks" className="sr-only">
                  Search tasks by title
                </label>
                <input
                  id="search-tasks"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search tasks..."
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="search-clear"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                  >
                    ×
                  </button>
                )}
              </div>

              <label htmlFor="sort-tasks" className="sr-only">
                Sort tasks
              </label>
              <select
                id="sort-tasks"
                className="sort-select"
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value)}
              >
                <option value="newest">Newest first</option>
                <option value="oldest">Oldest first</option>
                <option value="title">Title A–Z</option>
              </select>
            </div>
          </div>

          <TaskList
            tasks={visibleTasks}
            totalCount={tasks.length}
            currentFilter={currentFilter}
            searchQuery={searchQuery}
            isLoading={isLoading}
            busyTaskId={busyTaskId}
            onToggleComplete={handleToggleComplete}
            onStartEdit={handleStartEdit}
            onDeleteTask={handleDeleteTask}
            onResetFilters={() => {
              setCurrentFilter('all')
              setSearchQuery('')
            }}
          />
        </section>
      </main>

      <footer className="app-footer">
        <p>Tasks are saved automatically to MongoDB via the Express REST API.</p>
      </footer>

      {feedback && (
        <div className="toast toast-success" role="status" aria-live="polite">
          <span className="toast-dot" aria-hidden="true" />
          <span>{feedback}</span>
          <button
            type="button"
            className="toast-close"
            onClick={() => setFeedback('')}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}
    </div>
  )
}

export default App
