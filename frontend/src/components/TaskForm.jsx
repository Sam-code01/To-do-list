import { useState } from 'react'

const MAX_TITLE_LENGTH = 120
const MAX_DESCRIPTION_LENGTH = 1000

function TaskForm({
  onAddTask,
  onUpdateTask,
  editingTask,
  onCancelEdit,
  isSubmitting,
}) {
  const isEditing = Boolean(editingTask)
  const [title, setTitle] = useState(editingTask ? editingTask.title : '')
  const [description, setDescription] = useState(
    editingTask ? editingTask.description || '' : ''
  )
  // Auto-open the notes box when editing so the user immediately sees existing text
  const [showDescription, setShowDescription] = useState(
    isEditing || Boolean(editingTask?.description)
  )
  const [validationError, setValidationError] = useState('')

  const handleSubmit = async (event) => {
    event.preventDefault()

    const trimmedTitle = title.trim()
    const trimmedDescription = description.trim()

    if (!trimmedTitle) {
      setValidationError('Please enter a task title before saving.')
      return
    }
    if (trimmedTitle.length > MAX_TITLE_LENGTH) {
      setValidationError(`Title cannot exceed ${MAX_TITLE_LENGTH} characters.`)
      return
    }
    if (trimmedDescription.length > MAX_DESCRIPTION_LENGTH) {
      setValidationError(
        `Description cannot exceed ${MAX_DESCRIPTION_LENGTH} characters.`
      )
      return
    }

    setValidationError('')

    const payload = {
      title: trimmedTitle,
      description: trimmedDescription,
    }

    const success = isEditing
      ? await onUpdateTask(editingTask._id, payload)
      : await onAddTask(payload)

    if (success && !isEditing) {
      setTitle('')
      setDescription('')
      setShowDescription(false)
    }
  }

  return (
    <section
      className={`card task-form-card ${isEditing ? 'editing-mode' : ''}`}
      aria-labelledby="task-form-heading"
    >
      <div className="form-header">
        <div className="form-heading-group">
          <span className="step-badge" aria-hidden="true">
            {isEditing ? '✎' : '+'}
          </span>
          <div>
            <h2 id="task-form-heading">
              {isEditing ? 'Edit Task' : 'Quick Add Task'}
            </h2>
            <p className="form-subtitle">
              {isEditing
                ? 'Update the title or notes below, then save your changes.'
                : 'Write what you need to do — press Enter to save instantly.'}
            </p>
          </div>
        </div>

        {isEditing && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onCancelEdit}
            disabled={isSubmitting}
          >
            Cancel
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="quick-input-row">
          <div className="input-with-meta">
            <label htmlFor="task-title" className="sr-only">
              Task Title (required)
            </label>
            <input
              id="task-title"
              name="title"
              type="text"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value)
                if (validationError) setValidationError('')
              }}
              placeholder="What would you like to get done?"
              maxLength={MAX_TITLE_LENGTH}
              disabled={isSubmitting}
              autoFocus={isEditing}
              aria-invalid={Boolean(validationError)}
              aria-describedby={validationError ? 'task-title-error' : undefined}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting
              ? isEditing
                ? 'Saving...'
                : 'Adding...'
              : isEditing
                ? 'Save Changes'
                : 'Add Task'}
          </button>
        </div>

        {validationError && (
          <p id="task-title-error" className="validation-error" role="alert">
            {validationError}
          </p>
        )}

        <div className="form-secondary-row">
          <button
            type="button"
            className="link-toggle"
            onClick={() => setShowDescription((prev) => !prev)}
            aria-expanded={showDescription}
            aria-controls="task-description-panel"
            disabled={isSubmitting}
          >
            {showDescription ? '− Hide description' : '+ Add description (optional)'}
          </button>

          <span className="char-count">
            {title.length}/{MAX_TITLE_LENGTH} title
          </span>
        </div>

        {showDescription && (
          <div id="task-description-panel" className="form-group description-panel">
            <div className="label-row">
              <label htmlFor="task-description">Description / Notes</label>
              <span className="char-count">
                {description.length}/{MAX_DESCRIPTION_LENGTH}
              </span>
            </div>
            <textarea
              id="task-description"
              name="description"
              rows={3}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Add helpful context, steps, or reminders..."
              maxLength={MAX_DESCRIPTION_LENGTH}
              disabled={isSubmitting}
            />
          </div>
        )}
      </form>
    </section>
  )
}

export default TaskForm
