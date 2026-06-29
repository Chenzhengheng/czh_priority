import React, { useState } from 'react'
import { Role, Goal } from '../types'
import { getGoalColor } from '../utils/colors'
import '../styles/LeftPanel.css'

interface Props {
  roles: Role[]
  mission: string[]
  onAddRole: (name: string) => void
  onDeleteRole: (roleId: string) => void
  onAddGoal: (roleId: string, title: string) => void
  onDeleteGoal: (roleId: string, goalId: string) => void
  onEditRole: (roleId: string, name: string) => void
  onEditGoal: (roleId: string, goalId: string, title: string) => void
  onSetGoalStatus: (roleId: string, goalId: string, status: Goal['status']) => void
  onSetMission: (mission: string[]) => void
}

export default function LeftPanel({ roles, mission, onAddRole, onDeleteRole, onAddGoal, onDeleteGoal, onEditRole, onEditGoal, onSetGoalStatus, onSetMission }: Props) {
  const [newRoleName, setNewRoleName] = useState('')
  const [addingGoalFor, setAddingGoalFor] = useState<string | null>(null)
  const [newGoalTitle, setNewGoalTitle] = useState('')
  const [editingRoleId, setEditingRoleId] = useState<string | null>(null)
  const [editingRoleName, setEditingRoleName] = useState('')
  const [editingGoalKey, setEditingGoalKey] = useState<string | null>(null)
  const [editingGoalTitle, setEditingGoalTitle] = useState('')
  const [statusPopup, setStatusPopup] = useState<{ roleId: string; goalId: string; x: number; y: number } | null>(null)

  const handleAddRole = () => {
    if (newRoleName.trim()) {
      onAddRole(newRoleName.trim())
      setNewRoleName('')
    }
  }

  const handleAddGoal = (roleId: string) => {
    if (newGoalTitle.trim()) {
      onAddGoal(roleId, newGoalTitle.trim())
      setNewGoalTitle('')
      setAddingGoalFor(null)
    }
  }

  const startEditRole = (roleId: string, currentName: string) => {
    setEditingRoleId(roleId)
    setEditingRoleName(currentName)
  }

  const finishEditRole = () => {
    if (editingRoleId && editingRoleName.trim()) {
      onEditRole(editingRoleId, editingRoleName.trim())
    }
    setEditingRoleId(null)
  }

  const startEditGoal = (roleId: string, goalId: string, currentTitle: string) => {
    setEditingGoalKey(`${roleId}:${goalId}`)
    setEditingGoalTitle(currentTitle)
  }

  const finishEditGoal = () => {
    if (editingGoalKey && editingGoalTitle.trim()) {
      const [roleId, goalId] = editingGoalKey.split(':')
      onEditGoal(roleId, goalId, editingGoalTitle.trim())
    }
    setEditingGoalKey(null)
  }

  return (
    <div className="left-panel">
      <div className="left-header">
        <h1>周计划</h1>
        <p className="subtitle">要事第一</p>
      </div>

      <div className="roles-section">
        <div className="section-title">
          <span>角色 & 目标</span>
        </div>

        <div className="roles-list">
          {roles.map(role => (
            <div key={role.id} className="tree-node">
              <div className="tree-role">
                {editingRoleId === role.id ? (
                  <input
                    className="tree-role-input"
                    autoFocus
                    value={editingRoleName}
                    onChange={e => setEditingRoleName(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') finishEditRole()
                      if (e.key === 'Escape') setEditingRoleId(null)
                    }}
                    onBlur={finishEditRole}
                  />
                ) : (
                  <span className="tree-role-name" onDoubleClick={() => startEditRole(role.id, role.name)}>
                    {role.name}
                  </span>
                )}
                <button className="btn-icon btn-delete" onClick={() => onDeleteRole(role.id)} title="删除角色">×</button>
              </div>
              <div className="tree-children">
                {role.goals.map(goal => (
                  <div key={goal.id} className="tree-goal">
                    <div className="tree-branch">
                      <span className="tree-line-v"></span>
                      <span className="tree-line-h"></span>
                    </div>
                    {editingGoalKey === `${role.id}:${goal.id}` ? (
                      <input
                        className="tree-goal-input"
                        autoFocus
                        value={editingGoalTitle}
                        onChange={e => setEditingGoalTitle(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') finishEditGoal()
                          if (e.key === 'Escape') setEditingGoalKey(null)
                        }}
                        onBlur={finishEditGoal}
                      />
                    ) : (
                      <span
                        className="tree-goal-text"
                        style={{ background: getGoalColor(goal.id) }}
                        onDoubleClick={() => startEditGoal(role.id, goal.id, goal.title)}
                      >
                        {goal.title}
                      </span>
                    )}
                    <span
                      className={`goal-status-dot ${goal.status || 'in-progress'}`}
                      onClick={(e) => {
                        const rect = (e.target as HTMLElement).getBoundingClientRect()
                        setStatusPopup({ roleId: role.id, goalId: goal.id, x: rect.right + 8, y: rect.top + rect.height / 2 })
                      }}
                    >
                      {goal.status === 'done' && '✓'}
                    </span>
                    <button className="btn-icon btn-delete-sm" onClick={() => onDeleteGoal(role.id, goal.id)}>×</button>
                  </div>
                ))}
                {addingGoalFor === role.id ? (
                  <div className="tree-goal">
                    <div className="tree-branch">
                      <span className="tree-line-v"></span>
                      <span className="tree-line-h"></span>
                    </div>
                    <input
                      className="tree-goal-input"
                      autoFocus
                      placeholder="输入目标..."
                      value={newGoalTitle}
                      onChange={e => setNewGoalTitle(e.target.value)}
                      onKeyDown={e => {
                        if (e.key === 'Enter') handleAddGoal(role.id)
                        if (e.key === 'Escape') setAddingGoalFor(null)
                      }}
                      onBlur={() => {
                        if (newGoalTitle.trim()) handleAddGoal(role.id)
                        else setAddingGoalFor(null)
                      }}
                    />
                  </div>
                ) : (
                  <button className="btn-add-goal" onClick={() => { setAddingGoalFor(role.id); setNewGoalTitle('') }}>
                    + 添加目标
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="add-role-row">
          <input
            placeholder="新角色名称，回车添加..."
            value={newRoleName}
            onChange={e => setNewRoleName(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') handleAddRole() }}
          />
        </div>
      </div>

      <div className="left-footer">
        <div className="mission-statement" onClick={e => {
          // 点击空白区域（非 li 内容）时添加新信念
          const target = e.target as HTMLElement
          if (target.classList.contains('mission-statement') || target.classList.contains('mission-list')) {
            onSetMission([...mission, ''])
          }
        }}>
          <span className="mission-title">使命宣言</span>
          <ul className="mission-list">
            {mission.map((item, idx) => (
              <li key={idx} contentEditable suppressContentEditableWarning
                onBlur={e => {
                  const newText = ((e.target as HTMLElement).textContent || '').trim()
                  if (newText !== item.trim()) {
                    const updated = [...mission]
                    if (newText) { updated[idx] = newText }
                    else { updated.splice(idx, 1) }
                    onSetMission(updated)
                  }
                }}
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    const el = e.target as HTMLElement
                    const newText = (el.textContent || '').trim()
                    if (!newText) {
                      const updated = [...mission]
                      updated.splice(idx, 1)
                      onSetMission(updated)
                    } else {
                      el.blur()
                    }
                  }
                }}
              >{item}</li>
            ))}
          </ul>
        </div>
      </div>

      {statusPopup && (
        <div className="status-popup-overlay" onClick={() => setStatusPopup(null)}>
          <div
            className="status-popup-fixed"
            style={{ left: statusPopup.x, top: statusPopup.y }}
            onClick={e => e.stopPropagation()}
          >
            <span className="goal-status-option" onClick={() => { onSetGoalStatus(statusPopup.roleId, statusPopup.goalId, 'in-progress'); setStatusPopup(null) }}>
              <span className="status-circle in-progress"></span>
              进行中
            </span>
            <span className="goal-status-option" onClick={() => { onSetGoalStatus(statusPopup.roleId, statusPopup.goalId, 'done'); setStatusPopup(null) }}>
              <span className="status-circle done">✓</span>
              已完成
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
