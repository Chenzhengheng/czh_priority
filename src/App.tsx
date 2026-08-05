import React, { useState } from 'react'
import { useStore } from './store/useStore'
import LeftPanel from './components/LeftPanel'
import RightPanel from './components/RightPanel'
import TaskModal from './components/TaskModal'
import { Task } from './types'
import './styles/App.css'

export default function App() {
  const store = useStore()
  const [modalOpen, setModalOpen] = useState(false)
  const [modalDefaults, setModalDefaults] = useState<Partial<Task>>({})
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  const openAddModal = (defaults: Partial<Task>) => {
    setEditingTask(null)
    setModalDefaults(defaults)
    setModalOpen(true)
  }

  const openEditModal = (task: Task) => {
    setEditingTask(task)
    setModalDefaults(task)
    setModalOpen(true)
  }

  const handleSaveTask = (taskData: Omit<Task, 'id'>) => {
    if (editingTask) {
      store.updateTask(editingTask.id, taskData)
    } else {
      store.addTask(taskData)
    }
    setModalOpen(false)
  }

  const handleDeleteTask = () => {
    if (editingTask) {
      store.deleteTask(editingTask.id)
    }
    setModalOpen(false)
  }

  if (!store.loaded) {
    return <div className="loading">加载中...</div>
  }

  return (
    <div className="app-layout">
      {window.electronAPI && (
        <button className="btn-slide-hide" onClick={() => window.electronAPI?.hideWindow()} title="收起">
          ›
        </button>
      )}
      <LeftPanel
        roles={store.getCurrentRoles()}
        mission={store.data.mission || []}
        onAddRole={store.addRole}
        onDeleteRole={store.deleteRole}
        onAddGoal={store.addGoal}
        onDeleteGoal={store.deleteGoal}
        onEditRole={store.editRole}
        onEditGoal={store.editGoal}
        onSetGoalStatus={store.setGoalStatus}
        onSetMission={store.setMission}
      />
      <RightPanel
        tasks={store.data.tasks}
        roles={store.getCurrentRoles()}
        currentWeekStart={store.data.currentWeekStart}
        onWeekChange={store.setCurrentWeek}
        onCellClick={openAddModal}
        onTaskClick={openEditModal}
        onReorderTasks={store.reorderTasks}
        onToggleTaskDone={store.toggleTaskDone}
      />
      {modalOpen && (
        <TaskModal
          defaults={modalDefaults}
          roles={store.getCurrentRoles()}
          isEditing={!!editingTask}
          onSave={handleSaveTask}
          onDelete={handleDeleteTask}
          onClose={() => setModalOpen(false)}
        />
      )}
    </div>
  )
}
