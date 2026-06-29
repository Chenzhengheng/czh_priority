const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('triggerAPI', {
  show: () => ipcRenderer.invoke('show-window')
})
