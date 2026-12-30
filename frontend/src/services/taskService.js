import axios from 'axios'

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Extract a readable error message from an Axios error object
export function getErrorMessage(error, fallback = 'Something went wrong.') {
  if (error.response?.data?.message) {
    return error.response.data.message
  }
  if (error.code === 'ECONNABORTED') {
    return 'Request timed out. Please check if the backend server is running.'
  }
  if (!error.response) {
    return 'Cannot reach the server. Please make sure the backend API and MongoDB are running.'
  }
  return fallback
}

// GET /api/tasks - Fetch all tasks
export async function getTasks() {
  const response = await api.get('/tasks')
  return response.data
}

// GET /api/tasks/:id - Fetch a single task by ID
export async function getTaskById(id) {
  const response = await api.get(`/tasks/${id}`)
  return response.data
}

// POST /api/tasks - Create a new task
export async function addTask(taskData) {
  const response = await api.post('/tasks', taskData)
  return response.data
}

// PUT /api/tasks/:id - Update an existing task
export async function updateTask(id, taskData) {
  const response = await api.put(`/tasks/${id}`, taskData)
  return response.data
}

// PATCH /api/tasks/:id/toggle - Toggle completion status
export async function toggleTaskComplete(id) {
  const response = await api.patch(`/tasks/${id}/toggle`)
  return response.data
}

// DELETE /api/tasks/:id - Delete a task
export async function deleteTask(id) {
  const response = await api.delete(`/tasks/${id}`)
  return response.data
}
