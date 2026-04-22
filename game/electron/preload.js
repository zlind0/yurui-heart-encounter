const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  // Close the current window (main process handles the action)
  closeWindow: () => ipcRenderer.send('app-close'),
})
