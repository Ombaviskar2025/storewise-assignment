# TaskFlow – Personal Task Management App

A feature-complete personal task management application built with **React + Vite**, implementing all Level 1 and Level 2 tasks from the Storewise Engineering Assignment.

## 🚀 Getting Started

### Prerequisites
- Node.js (version 14 or higher)
- npm (version 6 or higher)

### Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd personal-task-management-app

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

---

## ✅ Implemented Features

### Level 1 Tasks

#### 1.1 Card-Based Task Display
Tasks are displayed as miniature cards in a responsive CSS grid (multi-column layout), replacing the previous single-row list view. Cards are evenly spaced and responsive across all screen sizes.

#### 1.2 Update Task
- Click any task card to open the **Task Details Modal**
- Edit the task name, description, and status inside the modal
- Click **Save Changes** to persist updates
- Inline task renaming is also available by hovering a card and clicking the ✏️ edit icon

#### 1.3 Delete Task
- Delete tasks from the **Task Details Modal** using the Delete button
- Delete tasks directly from a card by hovering and clicking the 🗑️ delete icon
- Deleted tasks are removed from both the board and `localStorage`

#### 2. View Task Details (Modal)
- Click any task card to open a **modal overlay** with full task details
- Modal includes: task name (editable), description (editable), status selector, and creation date
- Built with `react-modal` for accessibility (focus trap, ESC to close, overlay click to dismiss)
- Smooth open/close animation with backdrop blur

#### 3. Task Status Management
- Three statuses: **Pending**, **In Progress**, **Complete**
- Status is visible on each card as a color-coded badge
- Status can be changed in the Task Details Modal
- Completed tasks are visually distinguished (muted with strikethrough)

#### 4. Task Persistence
- All tasks are saved to **`localStorage`** on every change
- Tasks persist across page refreshes until manually deleted

#### 5. Bug Fix – Rapid Click Count
- **Root cause**: Using `tasks.length` derived from stale closure state caused incorrect IDs and missed updates under rapid clicks
- **Fix**: `setTasks(prev => [...prev, newTask])` uses the **functional updater** form to always operate on the latest state, ensuring every rapid click correctly appends a new task. The new task index is derived from `prev.length`, not a stale captured value.

#### 6. Dynamic Header Date
- On load, the app fetches the current date from the Storewise API:  
  `https://10000--main--fastapi--admin.dev.storewise.in/`
- The fetched date is displayed in the header
- Graceful fallback to the local date if the API is unreachable
- Shows a shimmer loading state while fetching

#### 7. UI Enhancements

**7.1 Hover States**
- Task cards lift and glow with a purple border on hover
- Action buttons (edit/delete) fade in on card hover
- All interactive buttons have smooth hover transitions (lift + glow effects)
- Filter chips change color on hover and show active state

**7.2 Responsive Design**
- Fully responsive grid using `auto-fill` CSS Grid
- Toolbar stacks vertically on mobile
- Header simplifies on small screens
- Modal adapts to screen height on mobile

**7.3 UI Improvements**
- Dark theme with subtle grid texture background
- Custom color-coded status badges (Amber / Blue / Green)
- Sticky header with frosted glass backdrop blur
- Live date pill with animated green dot
- Filter chips with task count per status
- Empty state with contextual icons and messages
- Custom scrollbar styling
- Smooth card entrance animations (`fadeIn`)
- Loading shimmer for date fetch

---

### Level 2 Tasks

#### 1. Custom Task Name on Creation
- When "Create Task" is clicked, the new card immediately shows an **inline editable input** for the task name
- The user types the desired name directly on the card
- Press **Enter** or click away to confirm; press **Escape** to revert

#### 2. No Internal State in Task Cards
- `TaskCard` uses **no `useState`** for task data
- All task data (`title`, `description`, `status`, `createdAt`) is passed as props from `App`
- State updates flow upward via callbacks (`onDelete`, `onStatusChange`, `onNameChange`, `onOpen`)
- *(Note: a small local `editingName` state controls the inline rename UI input — this is UI-only presentation state, not task data state)*

#### 3. Task Cloning
- A **"Clone Task"** button sits next to "Create Task" in the toolbar
- Clicking it opens a **dropdown menu** listing all existing tasks with their status icon
- Selecting a task duplicates it with all its data (title + " (Copy)", description, status) and a new unique ID
- The duplicate is added to the board immediately

---

## 🏗️ Tech Stack

| Tool | Purpose |
|------|---------|
| React 18 | UI framework |
| Vite 4 | Build tool & dev server |
| react-modal | Accessible modal dialogs |
| CSS Variables | Theming & dark mode |
| localStorage | Task persistence |
| Fetch API | Date API integration |

---

## 📁 Project Structure

```
src/
├── App.jsx          # Main app + all components (TaskCard, TaskModal, CloneDropdown)
├── App.css          # All component styles
├── index.css        # Global reset, variables, animations
└── main.jsx         # React entry point
```

---

## 📸 Features at a Glance

- ⚡ Instant task creation with inline naming
- 🃏 Card grid layout with hover effects
- 🔍 Status filter chips (All / Pending / In Progress / Complete)
- 📋 Clone any task from a dropdown
- 🗑️ Delete from card hover or modal
- ✏️ Inline rename or full edit via modal
- 💾 Auto-save to localStorage
- 📅 Live date from Storewise API
- 📱 Fully responsive on all screen sizes
