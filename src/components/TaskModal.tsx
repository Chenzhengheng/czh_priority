import React, { useState } from 'react'
import { Task, Role } from '../types'
import '../styles/TaskModal.css'

interface Props {
  defaults: Partial<Task>
  roles: Role[]
  isEditing: boolean
  onSave: (task: Omit<Task, 'id'>) => void
  onDelete: () => void
  onClose: () => void
}

export default function TaskModal({ defaults, roles, isEditing, onSave, onDelete, onClose }: Props) {
  const [title, setTitle] = useState(defaults.title || '')
  const [date, setDate] = useState(defaults.date || '')
  const [startTime, setStartTime] = useState(defaults.startTime || '08:00')
  const [endTime, setEndTime] = useState(defaults.endTime || '08:30')
  const [type, setType] = useState<Task['type']>(defaults.type || 'appointment')
  const [roleId, setRoleId] = useState(defaults.roleId || '')
  const [goalId, setGoalId] = useState(defaults.goalId || '')

  const selectedRole = roles.find(r => r.id === roleId)

  const handleSave = () => {
    if (!title.trim() || !date) return
    onSave({
      title: title.trim(),
      date,
      startTime,
      endTime,
      type,
      roleId: roleId || undefined,
      goalId: goalId || undefined
    })
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3>{isEditing ? '编辑任务' : '添加任务'}</h3>
          <button className="btn-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <div className="form-group">
            <label>事项名称</label>
            <input
              autoFocus
              placeholder="输入事项..."
              value={title}
              onChange={e => setTitle(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') handleSave() }}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>日期</label>
              <input type="date" value={date} onChange={e => setDate(e.target.value)} />
            </div>
            <div className="form-group">
              <label>类型</label>
              <select value={type} onChange={e => setType(e.target.value as Task['type'])}>
                <option value="appointment">约会/任务</option>
                <option value="priority">本日要务</option>
              </select>
            </div>
          </div>

          {type === 'appointment' && (
            <div className="form-row">
              <div className="form-group">
                <label>开始时间</label>
                <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} step="1800" />
              </div>
              <div className="form-group">
                <label>结束时间</label>
                <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} step="1800" />
              </div>
            </div>
          )}

          <div className="form-row">
            <div className="form-group">
              <label>关联角色</label>
              <select value={roleId} onChange={e => { setRoleId(e.target.value); setGoalId('') }}>
                <option value="">无</option>
                {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>关联目标</label>
              <select value={goalId} onChange={e => setGoalId(e.target.value)} disabled={!roleId}>
                <option value="">无</option>
                {selectedRole?.goals.map(g => <option key={g.id} value={g.id}>{g.title}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          {isEditing && (
            <button className="btn-danger" onClick={onDelete}>删除</button>
          )}
          <div className="footer-right">
            <button className="btn-cancel" onClick={onClose}>取消</button>
            <button className="btn-save" onClick={handleSave} disabled={!title.trim()}>
              {isEditing ? '保存' : '添加'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
