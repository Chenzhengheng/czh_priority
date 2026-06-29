/// <reference types="vite/client" />

interface Window {
  electronAPI?: {
    loadData: () => Promise<any>
    saveData: (data: any) => Promise<boolean>
    toggleWindow: () => Promise<void>
    hideWindow: () => Promise<void>
    onVisibilityChanged: (callback: (visible: boolean) => void) => void
  }
}
