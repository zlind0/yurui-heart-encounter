const { app, BrowserWindow, protocol, net, ipcMain } = require('electron')
const path = require('path')
const { pathToFileURL } = require('url')

// Must register custom schemes BEFORE app ready
protocol.registerSchemesAsPrivileged([
  {
    scheme: 'app-icons',
    privileges: { secure: true, standard: true, supportFetchAPI: true, corsEnabled: true },
  },
])

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 1024,
    minHeight: 700,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    backgroundColor: '#1a0533',
    title: '心动邂逅',
    // Use a hidden title bar on macOS so we can render a custom control
    // and remove the native yellow/green buttons.
    titleBarStyle: process.platform === 'darwin' ? 'hidden' : 'default',
    show: false,
  })

  // On macOS hide the native traffic light buttons (we provide custom controls).
  if (process.platform === 'darwin' && typeof win.setWindowButtonVisibility === 'function') {
    try {
      win.setWindowButtonVisibility(false)
    } catch (err) {
      console.error('setWindowButtonVisibility failed:', err)
    }
  }

  win.once('ready-to-show', () => win.show())

  if (!app.isPackaged) {
    win.loadURL('http://localhost:5173')
  } else {
    win.loadFile(path.join(__dirname, '../dist/index.html'))
  }
}

app.whenReady().then(() => {
  // Register app-icons:// protocol to serve character icons
  protocol.handle('app-icons', (request) => {
    const raw = request.url.slice('app-icons://'.length)
    const fileName = decodeURIComponent(raw)
    const iconsDir = path.join(app.getAppPath(), '../assets/icons')
    const filePath = path.join(iconsDir, fileName)
    return net.fetch(pathToFileURL(filePath).toString())
  })

  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// IPC handlers for simple window controls from the renderer
ipcMain.on('app-close', () => {
  const win = BrowserWindow.getFocusedWindow()
  if (win) win.close()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
