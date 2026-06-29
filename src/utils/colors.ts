const SOFT_COLORS = [
  '#fef3e2', '#fde8e8', '#e8f5e9', '#fff3e0',
  '#f3e5f5', '#e0f7fa', '#fff8e1', '#ede7f6',
  '#e8eaf6', '#fce4ec', '#e0f2f1', '#f1f8e9'
]

export function getGoalColor(goalId?: string): string {
  if (!goalId) return SOFT_COLORS[0]
  let hash = 0
  for (let i = 0; i < goalId.length; i++) {
    hash = ((hash << 5) - hash) + goalId.charCodeAt(i)
    hash |= 0
  }
  return SOFT_COLORS[Math.abs(hash) % SOFT_COLORS.length]
}
