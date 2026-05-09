const { contextBridge, ipcRenderer } = require('electron')

// API exposed to renderer process
const api = {
  // Settings
  settings: {
    get: (key) => ipcRenderer.invoke('settings:get', key),
    set: (key, value) => ipcRenderer.invoke('settings:set', key, value),
    getAll: () => ipcRenderer.invoke('settings:getAll')
  },
  
  // Templates
  templates: {
    getAll: () => ipcRenderer.invoke('templates:getAll'),
    getById: (id) => ipcRenderer.invoke('templates:getById', id),
    create: (data) => ipcRenderer.invoke('templates:create', data),
    update: (id, data) => ipcRenderer.invoke('templates:update', id, data),
    delete: (id) => ipcRenderer.invoke('templates:delete', id),
    export: (id) => ipcRenderer.invoke('templates:export', id),
    import: () => ipcRenderer.invoke('templates:import')
  },
  
  // Records
  records: {
    create: (data) => ipcRenderer.invoke('records:create', data),
    getById: (id) => ipcRenderer.invoke('records:getById', id),
    getByTemplate: (templateId) => ipcRenderer.invoke('records:getByTemplate', templateId)
  },
  
  // Print
  print: {
    getPrinters: () => ipcRenderer.invoke('print:getPrinters'),
    record: (recordId, printerName, copies) => ipcRenderer.invoke('print:record', recordId, printerName, copies)
  },
  
  // File/Dialog
  dialog: {
    showSave: (options) => ipcRenderer.invoke('dialog:showSave', options),
    showOpen: (options) => ipcRenderer.invoke('dialog:showOpen', options)
  },
  
  file: {
    read: (filePath) => ipcRenderer.invoke('file:read', filePath),
    write: (filePath, data) => ipcRenderer.invoke('file:write', filePath, data),
    readAsBase64: (filePath) => ipcRenderer.invoke('file:readAsBase64', filePath)
  },
  
  // Platform info
  platform: process.platform
}

// Use contextBridge to expose API
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electronAPI', api)
  } catch (error) {
    console.error(error)
  }
} else {
  window.electronAPI = api
}
