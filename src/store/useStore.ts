import { useState, useEffect, useCallback } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { startOfWeek, format } from 'date-fns'
import { AppData, Role, Goal, Task } from '../types'

const DEFAULT_MISSION = [
  '坚韧、永不放弃',
  '先思考、后行动。想清楚了后一定要行动',
  '对身边的人多一些宽容',
  '对我的未知充满敬畏、好奇',
  '保持复盘',
  '成就一番事业',
  '想到下一步'
]

const defaultData: AppData = {
  weekRoles: {},
  tasks: [],
  currentWeekStart: format(startOfWeek(new Date(), { weekStartsOn: 0 }), 'yyyy-MM-dd'),
  mission: DEFAULT_MISSION
}

export function useStore() {
  const [data, setData] = useState<AppData>(defaultData)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const correctWeekStart = format(startOfWeek(new Date(), { weekStartsOn: 0 }), 'yyyy-MM-dd')
    if (window.electronAPI) {
      window.electronAPI.loadData().then((saved) => {
        if (saved) {
          // 兼容旧数据：如果有 roles 但没有 weekRoles，迁移一下
          if (saved.roles && !saved.weekRoles) {
            saved.weekRoles = { [correctWeekStart]: saved.roles }
            delete saved.roles
          }
          saved.currentWeekStart = correctWeekStart
          setData(saved)
        } else {
          setData({ ...defaultData, currentWeekStart: correctWeekStart })
        }
        setLoaded(true)
      })
    } else {
      const saved = localStorage.getItem('planner-data')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed.roles && !parsed.weekRoles) {
          parsed.weekRoles = { [correctWeekStart]: parsed.roles }
          delete parsed.roles
        }
        parsed.currentWeekStart = correctWeekStart
        setData(parsed)
      } else {
        setData({ ...defaultData, currentWeekStart: correctWeekStart })
      }
      setLoaded(true)
    }
  }, [])

  const save = useCallback((newData: AppData) => {
    setData(newData)
    if (window.electronAPI) {
      void window.electronAPI.saveData(newData).then((saved) => {
        if (!saved) {
          window.alert('计划保存失败。请检查数据目录权限，并保留当前窗口后重试。')
        }
      }).catch(() => {
        window.alert('计划保存失败。请检查数据目录权限，并保留当前窗口后重试。')
      })
    } else {
      localStorage.setItem('planner-data', JSON.stringify(newData))
    }
  }, [])

  // 获取当前周的角色列表
  const getCurrentRoles = (): Role[] => {
    return data.weekRoles[data.currentWeekStart] || []
  }

  const addRole = useCallback((name: string) => {
    const newRole: Role = { id: uuidv4(), name, goals: [] }
    const weekKey = data.currentWeekStart
    const currentRoles = data.weekRoles[weekKey] || []
    const newData = { ...data, weekRoles: { ...data.weekRoles, [weekKey]: [...currentRoles, newRole] } }
    save(newData)
  }, [data, save])

  const deleteRole = useCallback((roleId: string) => {
    const weekKey = data.currentWeekStart
    const currentRoles = data.weekRoles[weekKey] || []
    const newData = {
      ...data,
      weekRoles: { ...data.weekRoles, [weekKey]: currentRoles.filter(r => r.id !== roleId) },
      tasks: data.tasks.filter(t => t.roleId !== roleId)
    }
    save(newData)
  }, [data, save])

  const editRole = useCallback((roleId: string, name: string) => {
    const weekKey = data.currentWeekStart
    const currentRoles = data.weekRoles[weekKey] || []
    const newData = {
      ...data,
      weekRoles: { ...data.weekRoles, [weekKey]: currentRoles.map(r => r.id === roleId ? { ...r, name } : r) }
    }
    save(newData)
  }, [data, save])

  const addGoal = useCallback((roleId: string, title: string) => {
    const newGoal: Goal = { id: uuidv4(), roleId, title, status: 'in-progress' }
    const weekKey = data.currentWeekStart
    const currentRoles = data.weekRoles[weekKey] || []
    const newData = {
      ...data,
      weekRoles: {
        ...data.weekRoles,
        [weekKey]: currentRoles.map(r =>
          r.id === roleId ? { ...r, goals: [...r.goals, newGoal] } : r
        )
      }
    }
    save(newData)
  }, [data, save])

  const editGoal = useCallback((roleId: string, goalId: string, title: string) => {
    const weekKey = data.currentWeekStart
    const currentRoles = data.weekRoles[weekKey] || []
    const newData = {
      ...data,
      weekRoles: {
        ...data.weekRoles,
        [weekKey]: currentRoles.map(r =>
          r.id === roleId ? { ...r, goals: r.goals.map(g => g.id === goalId ? { ...g, title } : g) } : r
        )
      }
    }
    save(newData)
  }, [data, save])

  const setGoalStatus = useCallback((roleId: string, goalId: string, status: Goal['status']) => {
    const weekKey = data.currentWeekStart
    const currentRoles = data.weekRoles[weekKey] || []
    const newData = {
      ...data,
      weekRoles: {
        ...data.weekRoles,
        [weekKey]: currentRoles.map(r =>
          r.id === roleId ? { ...r, goals: r.goals.map(g => g.id === goalId ? { ...g, status } : g) } : r
        )
      }
    }
    save(newData)
  }, [data, save])

  const deleteGoal = useCallback((roleId: string, goalId: string) => {
    const weekKey = data.currentWeekStart
    const currentRoles = data.weekRoles[weekKey] || []
    const newData = {
      ...data,
      weekRoles: {
        ...data.weekRoles,
        [weekKey]: currentRoles.map(r =>
          r.id === roleId ? { ...r, goals: r.goals.filter(g => g.id !== goalId) } : r
        )
      },
      tasks: data.tasks.filter(t => t.goalId !== goalId)
    }
    save(newData)
  }, [data, save])

  const addTask = useCallback((task: Omit<Task, 'id'>) => {
    const newTask: Task = { ...task, id: uuidv4() }
    const newData = { ...data, tasks: [...data.tasks, newTask] }
    save(newData)
  }, [data, save])

  const updateTask = useCallback((taskId: string, updates: Partial<Task>) => {
    const newData = {
      ...data,
      tasks: data.tasks.map(t => t.id === taskId ? { ...t, ...updates } : t)
    }
    save(newData)
  }, [data, save])

  const deleteTask = useCallback((taskId: string) => {
    const newData = { ...data, tasks: data.tasks.filter(t => t.id !== taskId) }
    save(newData)
  }, [data, save])

  const reorderTasks = useCallback((dateStr: string, orderedIds: string[]) => {
    const newData = {
      ...data,
      tasks: data.tasks.map(t => {
        if (t.date === dateStr || orderedIds.includes(t.id)) {
          const idx = orderedIds.indexOf(t.id)
          if (idx >= 0) {
            return { ...t, date: dateStr, order: idx }
          }
        }
        return t
      })
    }
    save(newData)
  }, [data, save])

  const setCurrentWeek = useCallback((weekStart: string) => {
    const newData = { ...data, currentWeekStart: weekStart }
    save(newData)
  }, [data, save])

  const toggleTaskDone = useCallback((taskId: string) => {
    const newData = {
      ...data,
      tasks: data.tasks.map(t => t.id === taskId ? { ...t, done: !t.done } : t)
    }
    save(newData)
  }, [data, save])

  const setMission = useCallback((mission: string[]) => {
    const newData = { ...data, mission }
    save(newData)
  }, [data, save])

  return {
    data,
    loaded,
    getCurrentRoles,
    addRole,
    deleteRole,
    editRole,
    editGoal,
    addGoal,
    deleteGoal,
    setGoalStatus,
    addTask,
    updateTask,
    deleteTask,
    reorderTasks,
    setCurrentWeek,
    toggleTaskDone,
    setMission
  }
}
