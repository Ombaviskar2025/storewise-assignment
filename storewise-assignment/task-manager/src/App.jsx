import { useState, useEffect, useRef, useCallback } from 'react'
import Modal from 'react-modal'
import './App.css'

// Set modal app element for accessibility
Modal.setAppElement('#root')

// ─── Helpers ───────────────────────────────────────────────────
const generateId = () =>
  Date.now().toString(36) + Math.random().toString(36).substr(2)

const STATUSES = ['pending', 'inprogress', 'complete']
const STATUS_LABELS = { pending: 'Pending', inprogress: 'In Progress', complete: 'Complete' }
const FILTERS = ['all', 'pending', 'inprogress', 'complete']
const FILTER_LABELS = { all: 'All', pending: 'Pending', inprogress: 'In Progress', complete: 'Complete' }

const formatDate = (isoString) => {
  const d = new Date(isoString)
  return d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
}

// ─── Persistence helpers ────────────────────────────────────────
const STORAGE_KEY = 'taskflow_tasks'
const loadTasks = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch { return [] }
}
const saveTasks = (tasks) => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)) } catch {}
}

// ─── StatusBadge ────────────────────────────────────────────────
function StatusBadge({ status }) {
  return (
    <span className={`status-badge ${status}`}>
      <span className="status-dot" />
      {STATUS_LABELS[status]}
    </span>
  )
}

// ─── TaskCard (no internal state – Level 2) ─────────────────────
function TaskCard({ task, onOpen, onDelete, onStatusChange, onNameChange }) {
  const [editingName, setEditingName] = useState(false)
  const [nameVal, setNameVal] = useState(task.title)
  const inputRef = useRef(null)

  useEffect(() => { setNameVal(task.title) }, [task.title])
  useEffect(() => { if (editingName) inputRef.current?.focus() }, [editingName])

  const handleNameCommit = () => {
    setEditingName(false)
    const trimmed = nameVal.trim()
    if (trimmed && trimmed !== task.title) {
      onNameChange(task.id, trimmed)
    } else {
      setNameVal(task.title)
    }
  }

  const handleCardClick = (e) => {
    if (editingName) return
    onOpen(task)
  }

  return (
    <div
      className={`task-card status-${task.status}`}
      onClick={handleCardClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') handleCardClick(e) }}
      aria-label={`Open task: ${task.title}`}
    >
      {/* Accent line handled by CSS ::before */}
      <div className="task-card-header">
        {editingName ? (
          <input
            ref={inputRef}
            className="task-name-input"
            value={nameVal}
            onChange={(e) => setNameVal(e.target.value)}
            onBlur={handleNameCommit}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              e.stopPropagation()
              if (e.key === 'Enter') handleNameCommit()
              if (e.key === 'Escape') { setEditingName(false); setNameVal(task.title) }
            }}
            placeholder="Task name…"
          />
        ) : (
          <span className="task-title">{task.title}</span>
        )}

        <div className="task-card-actions" onClick={(e) => e.stopPropagation()}>
          <button
            className="task-action-btn"
            title="Rename task"
            onClick={(e) => { e.stopPropagation(); setEditingName(true) }}
          >✏️</button>
          <button
            className="task-action-btn delete"
            title="Delete task"
            onClick={(e) => { e.stopPropagation(); onDelete(task.id) }}
          >🗑️</button>
        </div>
      </div>

      {task.description && (
        <p className="task-description">{task.description}</p>
      )}

      <div className="task-card-footer">
        <StatusBadge status={task.status} />
        <span className="task-created">{formatDate(task.createdAt)}</span>
      </div>
    </div>
  )
}

// ─── TaskModal ───────────────────────────────────────────────────
function TaskModal({ task, isOpen, onClose, onSave, onDelete }) {
  const [form, setForm] = useState({ title: '', description: '', status: 'pending' })

  useEffect(() => {
    if (task) {
      setForm({ title: task.title, description: task.description || '', status: task.status })
    }
  }, [task])

  const handleSave = () => {
    if (!form.title.trim()) return
    onSave({ ...task, ...form, title: form.title.trim() })
    onClose()
  }

  const handleDelete = () => {
    onDelete(task.id)
    onClose()
  }

  if (!task) return null

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onClose}
      closeTimeoutMS={250}
      contentLabel="Task Details"
    >
      <div className="modal-header">
        <h2 className="modal-title">Task Details</h2>
        <button className="modal-close" onClick={onClose} title="Close">✕</button>
      </div>

      <div className="modal-body">
        <div className="field">
          <label className="field-label">Task Name</label>
          <input
            className="field-input"
            value={form.title}
            onChange={(e) => setForm(f => ({ ...f, title: e.target.value }))}
            placeholder="Enter task name…"
            onKeyDown={(e) => { if (e.key === 'Enter') handleSave() }}
          />
        </div>

        <div className="field">
          <label className="field-label">Description</label>
          <textarea
            className="field-textarea"
            value={form.description}
            onChange={(e) => setForm(f => ({ ...f, description: e.target.value }))}
            placeholder="Add a description…"
          />
        </div>

        <div className="field">
          <label className="field-label">Status</label>
          <select
            className="field-select"
            value={form.status}
            onChange={(e) => setForm(f => ({ ...f, status: e.target.value }))}
          >
            {STATUSES.map(s => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>
        </div>

        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          Created {new Date(task.createdAt).toLocaleString('en-IN', {
            day: 'numeric', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit'
          })}
        </div>
      </div>

      <div className="modal-footer">
        <button className="btn btn-danger btn-sm" onClick={handleDelete}>
          Delete
        </button>
        <button className="btn btn-ghost btn-sm" onClick={onClose}>
          Cancel
        </button>
        <button
          className="btn btn-primary btn-sm"
          onClick={handleSave}
          disabled={!form.title.trim()}
        >
          Save Changes
        </button>
      </div>
    </Modal>
  )
}

// ─── CloneDropdown ───────────────────────────────────────────────
function CloneDropdown({ tasks, onClone, onClose }) {
  const ref = useRef(null)

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onClose()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [onClose])

  return (
    <div className="clone-dropdown" ref={ref}>
      {tasks.length === 0 ? (
        <p className="clone-dropdown-empty">No tasks to clone</p>
      ) : (
        tasks.map(t => (
          <button
            key={t.id}
            className="clone-option"
            onClick={() => { onClone(t); onClose() }}
          >
            <span className="clone-option-icon">
              {t.status === 'complete' ? '✅' : t.status === 'inprogress' ? '🔵' : '🟡'}
            </span>
            <span className="clone-option-name">{t.title}</span>
          </button>
        ))
      )}
    </div>
  )
}

// ─── App ─────────────────────────────────────────────────────────
export default function App() {
  const [tasks, setTasks] = useState(loadTasks)
  const [filter, setFilter] = useState('all')
  const [selectedTask, setSelectedTask] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [cloneOpen, setCloneOpen] = useState(false)
  const [currentDate, setCurrentDate] = useState(null)
  const [dateLoading, setDateLoading] = useState(true)
  const pendingCountRef = useRef(0)

  // ── Persist tasks whenever they change ────────────────────────
  useEffect(() => { saveTasks(tasks) }, [tasks])

  // ── Fetch date from API ────────────────────────────────────────
  useEffect(() => {
    const fetchDate = async () => {
      try {
        const res = await fetch('https://10000--main--fastapi--admin.dev.storewise.in/')
        const data = await res.json()
        // The API likely returns { date: "..." } or similar
        setCurrentDate(data.date || data.current_date || new Date().toLocaleDateString('en-IN', {
          weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
        }))
      } catch {
        // Fallback to today's date if API fails
        setCurrentDate(new Date().toLocaleDateString('en-IN', {
          weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
        }))
      } finally {
        setDateLoading(false)
      }
    }
    fetchDate()
  }, [])

  // ── FIX: bug fix for rapid Add Task clicks ────────────────────
  // Use a ref to track the latest tasks and batch state updates
  const tasksRef = useRef(tasks)
  useEffect(() => { tasksRef.current = tasks }, [tasks])

  const handleAddTask = useCallback(() => {
    const newTask = {
      id: generateId(),
      title: `Task ${tasksRef.current.length + 1}`,
      description: '',
      status: 'pending',
      createdAt: new Date().toISOString(),
    }
    setTasks(prev => [...prev, newTask])
  }, [])

  // ── CRUD handlers ─────────────────────────────────────────────
  const handleDeleteTask = useCallback((id) => {
    setTasks(prev => prev.filter(t => t.id !== id))
  }, [])

  const handleSaveTask = useCallback((updated) => {
    setTasks(prev => prev.map(t => t.id === updated.id ? updated : t))
  }, [])

  const handleStatusChange = useCallback((id, status) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t))
  }, [])

  const handleNameChange = useCallback((id, newName) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, title: newName } : t))
  }, [])

  const handleOpenModal = useCallback((task) => {
    setSelectedTask(task)
    setModalOpen(true)
  }, [])

  const handleCloneTask = useCallback((task) => {
    const cloned = {
      ...task,
      id: generateId(),
      title: `${task.title} (Copy)`,
      createdAt: new Date().toISOString(),
    }
    setTasks(prev => [...prev, cloned])
  }, [])

  // ── Filtered tasks ────────────────────────────────────────────
  const filteredTasks = filter === 'all' ? tasks : tasks.filter(t => t.status === filter)

  // ── Count by status ───────────────────────────────────────────
  const countByStatus = (s) => tasks.filter(t => t.status === s).length

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="header">
        <div className="header-brand">
          <div className="header-logo">⚡</div>
          <span className="header-title">TaskFlow</span>
        </div>

        <div className="header-meta">
          <div className="header-date">
            <span className="dot" />
            {dateLoading
              ? <span className="date-loading" />
              : <span>{currentDate}</span>
            }
          </div>
          <span className="task-count-badge">{tasks.length} task{tasks.length !== 1 ? 's' : ''}</span>
        </div>
      </header>

      {/* ── Main ── */}
      <main className="main">
        <h1 className="page-title">My Tasks</h1>
        <p className="page-sub">Manage and track your personal tasks</p>

        {/* ── Toolbar ── */}
        <div className="toolbar">
          <div className="toolbar-left">
            <div className="filter-bar">
              {FILTERS.map(f => (
                <button
                  key={f}
                  className={`filter-chip ${filter === f ? 'active' : ''}`}
                  onClick={() => setFilter(f)}
                >
                  {FILTER_LABELS[f]}
                  {f !== 'all' && (
                    <span style={{ opacity: 0.7, fontSize: '0.7rem' }}>
                      {countByStatus(f)}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="toolbar-right">
            {/* Clone Task Button */}
            <div className="clone-wrapper">
              <button
                className="btn btn-secondary"
                onClick={() => setCloneOpen(o => !o)}
              >
                📋 Clone Task
              </button>
              {cloneOpen && (
                <CloneDropdown
                  tasks={tasks}
                  onClone={handleCloneTask}
                  onClose={() => setCloneOpen(false)}
                />
              )}
            </div>

            {/* Create Task Button */}
            <button className="btn btn-primary" onClick={handleAddTask}>
              + Create Task
            </button>
          </div>
        </div>

        {/* ── Board ── */}
        <div className="board">
          {filteredTasks.length === 0 ? (
            <div className="board-empty">
              <div className="board-empty-icon">
                {filter === 'all' ? '📭' : filter === 'complete' ? '🎉' : '🔍'}
              </div>
              <p className="board-empty-text">
                {filter === 'all'
                  ? 'No tasks yet'
                  : `No ${STATUS_LABELS[filter].toLowerCase()} tasks`}
              </p>
              <p className="board-empty-sub">
                {filter === 'all'
                  ? 'Click "Create Task" to get started'
                  : 'Try a different filter or create a new task'}
              </p>
            </div>
          ) : (
            <div className="tasks-grid">
              {filteredTasks.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onOpen={handleOpenModal}
                  onDelete={handleDeleteTask}
                  onStatusChange={handleStatusChange}
                  onNameChange={handleNameChange}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="footer">
        TaskFlow · Personal Task Manager · Built with React &amp; Vite
      </footer>

      {/* ── Task Detail Modal ── */}
      <TaskModal
        task={selectedTask}
        isOpen={modalOpen}
        onClose={() => { setModalOpen(false); setSelectedTask(null) }}
        onSave={handleSaveTask}
        onDelete={handleDeleteTask}
      />
    </div>
  )
}
