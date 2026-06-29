export interface Role {
  id: string
  name: string
  goals: Goal[]
}

export interface Goal {
  id: string
  roleId: string
  title: string
  status: 'in-progress' | 'done'
}

export interface Task {
  id: string
  title: string
  date: string // YYYY-MM-DD
  startTime: string // HH:mm
  endTime: string // HH:mm
  roleId?: string
  goalId?: string
  type: 'priority' | 'appointment' // 本日要务 | 约会/任务
  order?: number
  done?: boolean
}

export interface AppData {
  weekRoles: { [weekStart: string]: Role[] }
  tasks: Task[]
  currentWeekStart: string
  mission: string[]
}
