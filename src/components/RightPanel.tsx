import React, { useState, useRef } from 'react'
import { format, addDays, addWeeks, subWeeks, parseISO, startOfWeek, isSameDay, differenceInWeeks } from 'date-fns'
import { Task, Role } from '../types'
import { getGoalColor } from '../utils/colors'
import '../styles/RightPanel.css'

interface Props {
  tasks: Task[]
  roles: Role[]
  currentWeekStart: string
  onWeekChange: (weekStart: string) => void
  onCellClick: (defaults: Partial<Task>) => void
  onTaskClick: (task: Task) => void
  onReorderTasks: (dateStr: string, orderedIds: string[]) => void
  onToggleTaskDone: (taskId: string) => void
}

const DAY_LABELS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

export default function RightPanel({ tasks, roles, currentWeekStart, onWeekChange, onCellClick, onTaskClick, onReorderTasks, onToggleTaskDone }: Props) {
  const weekStart = parseISO(currentWeekStart)
  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const [dragInfo, setDragInfo] = useState<{ taskId: string; fromDate: string } | null>(null)
  const [dragOverIdx, setDragOverIdx] = useState<{ date: string; idx: number } | null>(null)

  const goToPrevWeek = () => {
    onWeekChange(format(subWeeks(weekStart, 1), 'yyyy-MM-dd'))
  }

  const goToNextWeek = () => {
    onWeekChange(format(addWeeks(weekStart, 1), 'yyyy-MM-dd'))
  }

  const goToThisWeek = () => {
    onWeekChange(format(startOfWeek(new Date(), { weekStartsOn: 0 }), 'yyyy-MM-dd'))
  }

  const getTasksForDay = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd')
    return tasks.filter(t => t.date === dateStr).sort((a, b) => {
      // 按 order 字段排序，没有则按创建顺序
      const orderA = (a as any).order ?? 999
      const orderB = (b as any).order ?? 999
      return orderA - orderB
    })
  }

  const getRoleName = (roleId?: string) => {
    if (!roleId) return null
    const role = roles.find(r => r.id === roleId)
    return role?.name || null
  }

  const getGoalTitle = (roleId?: string, goalId?: string) => {
    if (!roleId || !goalId) return null
    const role = roles.find(r => r.id === roleId)
    const goal = role?.goals.find(g => g.id === goalId)
    return goal?.title || null
  }

  const isToday = (date: Date) => isSameDay(date, new Date())

  const thisWeekStart = startOfWeek(new Date(), { weekStartsOn: 0 })
  const weekDiff = differenceInWeeks(weekStart, thisWeekStart)
  const isCurrentWeek = weekDiff === 0

  const getWeekTag = () => {
    if (weekDiff === 0) return '本周'
    if (weekDiff === 1) return '下周'
    if (weekDiff === -1) return '上周'
    if (weekDiff > 1) return `下${weekDiff}周`
    return `上${Math.abs(weekDiff)}周`
  }

  const weekLabel = `${format(weekStart, 'M.d')} - ${format(addDays(weekStart, 6), 'M.d')}`

  const handleDragStart = (e: React.DragEvent, taskId: string, dateStr: string) => {
    setDragInfo({ taskId, fromDate: dateStr })
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragOver = (e: React.DragEvent, dateStr: string, idx: number) => {
    e.preventDefault()
    setDragOverIdx({ date: dateStr, idx })
  }

  const handleDrop = (e: React.DragEvent, dateStr: string, idx: number) => {
    e.preventDefault()
    if (!dragInfo) return

    const dayTasks = tasks.filter(t => t.date === dateStr).sort((a, b) => {
      const orderA = (a as any).order ?? 999
      const orderB = (b as any).order ?? 999
      return orderA - orderB
    })

    // 如果是从其他天拖过来的，或同一天内重排
    const filteredIds = dayTasks.map(t => t.id).filter(id => id !== dragInfo.taskId)
    filteredIds.splice(idx, 0, dragInfo.taskId)

    onReorderTasks(dateStr, filteredIds)
    setDragInfo(null)
    setDragOverIdx(null)
  }

  const handleDragEnd = () => {
    setDragInfo(null)
    setDragOverIdx(null)
  }

  return (
    <div className="right-panel">
      <div className="week-navigator">
        <button className="btn-nav" onClick={goToPrevWeek}>‹</button>
        <div className="week-label-group">
          <span className="week-tag">{getWeekTag()}</span>
          <span className="week-label">{weekLabel}</span>
        </div>
        <button className="btn-nav" onClick={goToNextWeek}>›</button>
        {!isCurrentWeek && (
          <button className="btn-today" onClick={goToThisWeek}>回到本周</button>
        )}
      </div>

      <div className="calendar-container">
        <div className="days-grid">
          {days.map((day, i) => {
            const dateStr = format(day, 'yyyy-MM-dd')
            const dayTasks = getTasksForDay(day)
            return (
              <div key={i} className={`day-column ${isToday(day) ? 'today' : ''}`}>
                <div className="day-column-header">
                  <span className="day-name">{DAY_LABELS[i]}</span>
                  <span className="day-date-row">
                    <span className="day-date">{format(day, 'd')}</span>
                    {isToday(day) && <span className="today-badge">今</span>}
                  </span>
                  <button
                    className="btn-add-task"
                    onClick={() => onCellClick({ date: dateStr, type: 'appointment', startTime: '09:00', endTime: '10:00' })}
                  >
                    +
                  </button>
                </div>
                <div
                  className="day-tasks"
                  onDragOver={e => handleDragOver(e, dateStr, dayTasks.length)}
                  onDrop={e => handleDrop(e, dateStr, dayTasks.length)}
                >
                  {dayTasks.map((task, taskIdx) => (
                    <div
                      key={task.id}
                      className={`task-card ${dragInfo?.taskId === task.id ? 'dragging' : ''}`}
                      draggable
                      onDragStart={e => handleDragStart(e, task.id, dateStr)}
                      onDragEnd={handleDragEnd}
                      onDragOver={e => { e.preventDefault(); e.stopPropagation(); setDragOverIdx({ date: dateStr, idx: taskIdx }) }}
                      onDrop={e => { e.stopPropagation(); handleDrop(e, dateStr, taskIdx) }}
                      onClick={() => onTaskClick(task)}
                    >
                      {dragOverIdx?.date === dateStr && dragOverIdx.idx === taskIdx && dragInfo?.taskId !== task.id && (
                        <div className="drop-indicator" />
                      )}
                      <div className="task-card-header">
                        <span
                          className={`task-check ${task.done ? 'done' : ''}`}
                          onClick={e => { e.stopPropagation(); onToggleTaskDone(task.id) }}
                        >{task.done ? '✓' : ''}</span>
                        <span className={`task-card-title ${task.done ? 'done' : ''}`}>{task.title}</span>
                      </div>
                      <div className="task-card-meta">
                        {task.startTime && task.endTime && (
                          <span className="task-card-time">{task.startTime}-{task.endTime}</span>
                        )}
                        {getRoleName(task.roleId) && (
                          <span className="task-tag-combined">
                            <span className="task-tag-role">{getRoleName(task.roleId)}</span>
                            {getGoalTitle(task.roleId, task.goalId) && (
                              <span className="task-tag-goal" style={{ background: getGoalColor(task.goalId) }}>
                                {getGoalTitle(task.roleId, task.goalId)}
                              </span>
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                  {dragOverIdx?.date === dateStr && dragOverIdx.idx === dayTasks.length && (
                    <div className="drop-indicator" />
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
