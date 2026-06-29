const { app, BrowserWindow, ipcMain, screen, Tray, Menu } = require('electron')
const path = require('path')
const fs = require('fs')

// 单实例锁
const gotLock = app.requestSingleInstanceLock()
if (!gotLock) {
  app.quit()
} else {
  app.on('second-instance', () => {
    if (mainWindow) showWindow()
  })
}

app.setName('weekly-planner')

const DATA_PATH = path.join(app.getPath('userData'), 'planner-data.json')

let mainWindow = null
let triggerWindow = null
let tray = null
let isVisible = false

function createWindow() {
  const { width: screenWidth, height: screenHeight } = screen.getPrimaryDisplay().workAreaSize
  const winWidth = Math.min(1200, Math.round(screenWidth * 0.85))

  mainWindow = new BrowserWindow({
    width: winWidth,
    height: screenHeight,
    x: screenWidth - winWidth,
    y: 0,
    frame: true,
    resizable: true,
    show: false,
    title: '周计划 - 要事第一',
    icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.setMenu(null)

  if (!app.isPackaged) {
    mainWindow.loadURL('http://localhost:5174').catch(() => {
      mainWindow.loadURL('http://localhost:5173')
    })
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  // × 按钮 = 真正退出
  mainWindow.on('close', () => {
    app.isQuitting = true
    if (triggerWindow) triggerWindow.destroy()
  })
}

function createTrigger() {
  const { width: screenWidth, height: screenHeight } = screen.getPrimaryDisplay().workAreaSize

  triggerWindow = new BrowserWindow({
    width: 20,
    height: 70,
    x: screenWidth - 20,
    y: Math.round(screenHeight / 2) - 35,
    frame: false,
    transparent: true,
    resizable: false,
    skipTaskbar: true,
    alwaysOnTop: true,
    focusable: true,
    webPreferences: {
      preload: path.join(__dirname, 'trigger-preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  triggerWindow.setMenu(null)
  triggerWindow.setAlwaysOnTop(true, 'floating')

  triggerWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(`<!DOCTYPE html>
<html><body style="margin:0;background:transparent;display:flex;align-items:center;justify-content:center;height:100vh;overflow:hidden;">
<div id="btn" style="width:16px;height:56px;background:rgba(255,140,107,0.9);border-radius:10px 0 0 10px;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:all 0.15s;box-shadow:-2px 0 6px rgba(0,0,0,0.1);">
<span style="color:white;font-size:14px;font-weight:bold;">&#x2039;</span>
</div>
<script>
const btn = document.getElementById('btn');
btn.onclick = () => { window.triggerAPI.show() };
btn.onmouseenter = () => { btn.style.width = '20px'; btn.style.background = 'rgba(255,140,107,1)' };
btn.onmouseleave = () => { btn.style.width = '16px'; btn.style.background = 'rgba(255,140,107,0.9)' };
</script></body></html>`)}`)

  triggerWindow.hide()
}

function showWindow() {
  if (!mainWindow) return
  mainWindow.show()
  mainWindow.focus()
  isVisible = true
  if (triggerWindow) triggerWindow.hide()
}

function hideWindow() {
  if (!mainWindow) return
  mainWindow.hide()
  isVisible = false
  if (triggerWindow) triggerWindow.show()
}

function createTray() {
  tray = new Tray(path.join(__dirname, 'icon.png'))
  tray.setToolTip('周计划 - 要事第一')
  tray.on('click', () => {
    if (isVisible) hideWindow()
    else showWindow()
  })
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: '显示', click: showWindow },
    { type: 'separator' },
    { label: '退出', click: () => { app.isQuitting = true; app.quit() } }
  ]))
}

// IPC
ipcMain.handle('load-data', () => readData())
ipcMain.handle('save-data', (_, data) => writeData(data))
ipcMain.handle('hide-window', () => hideWindow())
ipcMain.handle('show-window', () => showWindow())

function readData() {
  try {
    if (fs.existsSync(DATA_PATH)) {
      return JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'))
    }
  } catch (e) { console.error(e) }
  return null
}

function writeData(data) {
  try {
    const dir = path.dirname(DATA_PATH)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2), 'utf-8')
    return true
  } catch (e) { console.error(e); return false }
}

app.whenReady().then(() => {
  createWindow()
  createTrigger()
  setTimeout(showWindow, 300)
})

app.on('window-all-closed', () => {
  app.quit()
})
