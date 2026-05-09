const { app, shell, BrowserWindow, ipcMain, dialog } = require('electron')
const { join } = require('path')
const { electronApp, optimizer, is } = require('@electron-toolkit/utils')
const Database = require('better-sqlite3')
const fs = require('fs')
const path = require('path')

// Database setup
let db = null

function getDatabasePath() {
  const userDataPath = app.getPath('userData')
  return path.join(userDataPath, 'idcraft.db')
}

function initDatabase() {
  try {
    const dbPath = getDatabasePath()
    db = new Database(dbPath)
    
    // Enable WAL mode for better performance
    db.pragma('journal_mode = WAL')
    
    // Create tables
    db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE TABLE IF NOT EXISTS templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      category TEXT DEFAULT 'custom',
      tags TEXT,
      width_mm REAL DEFAULT 86.0,
      height_mm REAL DEFAULT 54.0,
      orientation TEXT DEFAULT 'portrait',
      bleed_mm REAL DEFAULT 3.0,
      dpi INTEGER DEFAULT 300,
      design_data TEXT NOT NULL,
      placeholders TEXT,
      thumbnail BLOB,
      is_builtin INTEGER DEFAULT 0,
      is_locked INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE TABLE IF NOT EXISTS records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      template_id INTEGER REFERENCES templates(id),
      data TEXT NOT NULL,
      printed_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    
    CREATE TABLE IF NOT EXISTS print_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      record_id INTEGER REFERENCES records(id),
      printed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      printer_name TEXT,
      copies INTEGER DEFAULT 1
    );
  `)
  
  console.log('Database initialized at:', dbPath)
  
    // Seed built-in templates
    try {
      seedBuiltinTemplates(db)
    } catch (err) {
      console.error('Failed to seed built-in templates:', err)
    }
    
    return db
  } catch (err) {
    console.error('Database initialization failed:', err)
    throw err
  }
}

// Built-in templates
const seedBuiltinTemplates = (db) => {
  const templates = [
    {
      name: 'Corporate Employee',
      description: 'Standard corporate employee ID card',
      category: 'employee',
      tags: JSON.stringify(['corporate', 'employee']),
      width_mm: 86,
      height_mm: 54,
      orientation: 'portrait',
      bleed_mm: 3,
      dpi: 300,
      is_builtin: 1,
      is_locked: 1,
      design_data: JSON.stringify({
        version: '1.0',
        front: {
          background: { type: 'color', value: '#FFFFFF' },
          elements: [
            { id: 'logo', type: 'text', name: 'Company', content: 'COMPANY', x: 5, y: 5, width: 30, height: 6, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 'bold', color: '#1e3a8a', textAlign: 'left' }},
            { id: 'photo', type: 'image', name: 'Photo', placeholder: '{photo}', x: 58, y: 8, width: 22, height: 28, rotation: 0, layer: 'content', style: { borderWidth: 1, borderColor: '#cccccc', borderRadius: 2, objectFit: 'cover' }},
            { id: 'name', type: 'text', name: 'Full Name', placeholder: '{name}', exampleValue: 'John Doe', x: 5, y: 20, width: 50, height: 8, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 16, fontWeight: 'bold', color: '#000000', textAlign: 'left' }},
            { id: 'role', type: 'text', name: 'Role', placeholder: '{role}', exampleValue: 'Software Engineer', x: 5, y: 29, width: 50, height: 6, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 11, fontWeight: 'normal', color: '#4b5563', textAlign: 'left' }},
            { id: 'id', type: 'text', name: 'Employee ID', placeholder: '{id}', exampleValue: 'EMP-001234', x: 5, y: 36, width: 50, height: 5, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 10, fontWeight: 'normal', color: '#6b7280', textAlign: 'left' }},
            { id: 'barcode', type: 'barcode', name: 'ID Barcode', placeholder: '{id}', exampleValue: 'EMP-001234', x: 5, y: 43, width: 35, height: 8, rotation: 0, layer: 'content', barcodeType: 'code128', barcodeOptions: { displayValue: false }}
          ]
        },
        back: {
          background: { type: 'color', value: '#FFFFFF' },
          elements: [
            { id: 'company_info', type: 'text', name: 'Company Info', content: 'If found, please return to:\nCompany Name\n123 Business St\nCity, State 12345', x: 5, y: 15, width: 76, height: 25, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 9, fontWeight: 'normal', color: '#4b5563', textAlign: 'center' }}
          ],
          visualFeatures: { magstripe: { enabled: true, position: 'top', height: 10 }}
        },
        frontFeatures: { chip: { enabled: false }}
      }),
      placeholders: JSON.stringify({
        name: { type: 'text', label: 'Full Name', example: 'John Doe', required: true },
        role: { type: 'text', label: 'Role/Title', example: 'Software Engineer', required: false },
        id: { type: 'text', label: 'Employee ID', example: 'EMP-001234', required: true },
        photo: { type: 'image', label: 'Photo', example: '', required: true, validation: { maxSize: '2MB', formats: ['jpg', 'png'] }}
      })
    },
    {
      name: 'Student ID',
      description: 'Student identification card',
      category: 'student',
      tags: JSON.stringify(['student', 'school']),
      width_mm: 86,
      height_mm: 54,
      orientation: 'portrait',
      bleed_mm: 3,
      dpi: 300,
      is_builtin: 1,
      is_locked: 1,
      design_data: JSON.stringify({
        version: '1.0',
        front: {
          background: { type: 'color', value: '#FFFFFF' },
          elements: [
            { id: 'school_name', type: 'text', name: 'School', content: 'UNIVERSITY', x: 5, y: 5, width: 50, height: 6, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 12, fontWeight: 'bold', color: '#1e40af', textAlign: 'left' }},
            { id: 'photo', type: 'image', name: 'Photo', placeholder: '{photo}', x: 5, y: 13, width: 20, height: 26, rotation: 0, layer: 'content', style: { borderWidth: 1, borderColor: '#cccccc', borderRadius: 2, objectFit: 'cover' }},
            { id: 'name', type: 'text', name: 'Student Name', placeholder: '{name}', exampleValue: 'Jane Smith', x: 28, y: 15, width: 53, height: 7, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 'bold', color: '#000000', textAlign: 'left' }},
            { id: 'student_id', type: 'text', name: 'Student ID', placeholder: '{id}', exampleValue: 'STU-2024-001', x: 28, y: 23, width: 53, height: 6, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 11, fontWeight: 'normal', color: '#4b5563', textAlign: 'left' }},
            { id: 'program', type: 'text', name: 'Program', placeholder: '{department}', exampleValue: 'Computer Science', x: 28, y: 30, width: 53, height: 5, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 10, fontWeight: 'normal', color: '#6b7280', textAlign: 'left' }},
            { id: 'qrcode', type: 'qrcode', name: 'Student QR', placeholder: '{id}', exampleValue: 'STU-2024-001', x: 65, y: 38, width: 16, height: 13, rotation: 0, layer: 'content' }
          ]
        },
        back: {
          background: { type: 'color', value: '#f3f4f6' },
          elements: [
            { id: 'emergency', type: 'text', name: 'Emergency Contact', content: 'Emergency: (555) 123-4567', x: 5, y: 15, width: 76, height: 5, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 10, fontWeight: 'bold', color: '#dc2626', textAlign: 'center' }}
          ],
          visualFeatures: { magstripe: { enabled: false }}
        },
        frontFeatures: { chip: { enabled: false }}
      }),
      placeholders: JSON.stringify({
        name: { type: 'text', label: 'Student Name', example: 'Jane Smith', required: true },
        id: { type: 'text', label: 'Student ID', example: 'STU-2024-001', required: true },
        department: { type: 'text', label: 'Program/Major', example: 'Computer Science', required: false },
        photo: { type: 'image', label: 'Photo', example: '', required: true, validation: { maxSize: '2MB', formats: ['jpg', 'png'] }}
      })
    },
    {
      name: 'Visitor Badge',
      description: 'Temporary visitor badge with photo',
      category: 'visitor',
      tags: JSON.stringify(['visitor', 'temporary']),
      width_mm: 86,
      height_mm: 54,
      orientation: 'portrait',
      bleed_mm: 3,
      dpi: 300,
      is_builtin: 1,
      is_locked: 1,
      design_data: JSON.stringify({
        version: '1.0',
        front: {
          background: { type: 'color', value: '#fef3c7' },
          elements: [
            { id: 'visitor_label', type: 'text', name: 'Visitor Label', content: 'VISITOR', x: 5, y: 5, width: 76, height: 12, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 24, fontWeight: 'bold', color: '#b45309', textAlign: 'center' }},
            { id: 'photo', type: 'image', name: 'Photo', placeholder: '{photo}', x: 5, y: 14, width: 20, height: 26, rotation: 0, layer: 'content', style: { borderWidth: 1, borderColor: '#d4d4d4', borderRadius: 2, objectFit: 'cover' }},
            { id: 'name', type: 'text', name: 'Visitor Name', placeholder: '{name}', exampleValue: 'Robert Johnson', x: 28, y: 16, width: 53, height: 8, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 16, fontWeight: 'bold', color: '#000000', textAlign: 'left' }},
            { id: 'host', type: 'text', name: 'Host', placeholder: '{department}', exampleValue: 'Visiting: Sarah Williams', x: 28, y: 25, width: 53, height: 6, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 10, fontWeight: 'normal', color: '#4b5563', textAlign: 'left' }},
            { id: 'date', type: 'text', name: 'Date', placeholder: '{validFrom}', exampleValue: '01/15/2024', x: 28, y: 32, width: 53, height: 5, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 9, fontWeight: 'normal', color: '#6b7280', textAlign: 'left' }},
            { id: 'qrcode', type: 'qrcode', name: 'Check-in QR', placeholder: '{id}', exampleValue: 'VIS-2024-001', x: 65, y: 38, width: 16, height: 14, rotation: 0, layer: 'content' }
          ]
        },
        back: {
          background: { type: 'color', value: '#fef3c7' },
          elements: [
            { id: 'guidelines', type: 'text', name: 'Guidelines', content: 'Visitor Guidelines:\n• Wear badge at all times\n• Escort required\n• Return badge on exit', x: 5, y: 20, width: 76, height: 25, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 9, fontWeight: 'normal', color: '#4b5563', textAlign: 'center' }}
          ],
          visualFeatures: { magstripe: { enabled: false }}
        },
        frontFeatures: { chip: { enabled: false }}
      }),
      placeholders: JSON.stringify({
        name: { type: 'text', label: 'Visitor Name', example: 'Robert Johnson', required: true },
        department: { type: 'text', label: 'Visiting/Host', example: 'Sarah Williams', required: false },
        validFrom: { type: 'text', label: 'Date', example: '01/15/2024', required: false },
        id: { type: 'text', label: 'Visitor ID', example: 'VIS-2024-001', required: false },
        photo: { type: 'image', label: 'Photo', example: '', required: false, validation: { maxSize: '2MB', formats: ['jpg', 'png'] }}
      })
    },
    {
      name: 'Event Badge',
      description: 'Conference or event attendee badge',
      category: 'event',
      tags: JSON.stringify(['event', 'conference']),
      width_mm: 86,
      height_mm: 54,
      orientation: 'portrait',
      bleed_mm: 3,
      dpi: 300,
      is_builtin: 1,
      is_locked: 1,
      design_data: JSON.stringify({
        version: '1.0',
        front: {
          background: { type: 'color', value: '#f0fdf4' },
          elements: [
            { id: 'event_name', type: 'text', name: 'Event', content: 'TECH CONF 2024', x: 5, y: 5, width: 76, height: 7, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 16, fontWeight: 'bold', color: '#15803d', textAlign: 'center' }},
            { id: 'photo', type: 'image', name: 'Photo', placeholder: '{photo}', x: 5, y: 14, width: 18, height: 24, rotation: 0, layer: 'content', style: { borderWidth: 1, borderColor: '#cccccc', borderRadius: 2, objectFit: 'cover' }},
            { id: 'name', type: 'text', name: 'Attendee Name', placeholder: '{name}', exampleValue: 'Michael Chen', x: 26, y: 16, width: 55, height: 7, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 14, fontWeight: 'bold', color: '#000000', textAlign: 'left' }},
            { id: 'company', type: 'text', name: 'Company', placeholder: '{company}', exampleValue: 'Tech Corp', x: 26, y: 24, width: 55, height: 6, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 11, fontWeight: 'normal', color: '#4b5563', textAlign: 'left' }},
            { id: 'role', type: 'text', name: 'Role', placeholder: '{role}', exampleValue: 'Speaker', x: 26, y: 31, width: 55, height: 5, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 10, fontWeight: 'normal', color: '#6b7280', textAlign: 'left' }},
            { id: 'qrcode', type: 'qrcode', name: 'Check-in QR', placeholder: '{id}', exampleValue: 'TICKET-001', x: 65, y: 38, width: 16, height: 13, rotation: 0, layer: 'content' }
          ]
        },
        back: {
          background: { type: 'color', value: '#f0fdf4' },
          elements: [
            { id: 'schedule', type: 'text', name: 'Schedule', content: 'Conference Schedule:\nDay 1: Registration & Keynote\nDay 2: Workshops\nDay 3: Networking', x: 5, y: 15, width: 76, height: 30, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 8, fontWeight: 'normal', color: '#4b5563', textAlign: 'center' }}
          ],
          visualFeatures: { magstripe: { enabled: false }}
        },
        frontFeatures: { chip: { enabled: false }}
      }),
      placeholders: JSON.stringify({
        name: { type: 'text', label: 'Attendee Name', example: 'Michael Chen', required: true },
        company: { type: 'text', label: 'Company', example: 'Tech Corp', required: false },
        role: { type: 'text', label: 'Role', example: 'Speaker', required: false },
        id: { type: 'text', label: 'Ticket ID', example: 'TICKET-001', required: false },
        photo: { type: 'image', label: 'Photo', example: '', required: false, validation: { maxSize: '2MB', formats: ['jpg', 'png'] }}
      })
    },
    {
      name: 'Access Control',
      description: 'Security-focused access control badge',
      category: 'access',
      tags: JSON.stringify(['access', 'security']),
      width_mm: 86,
      height_mm: 54,
      orientation: 'landscape',
      bleed_mm: 3,
      dpi: 300,
      is_builtin: 1,
      is_locked: 1,
      design_data: JSON.stringify({
        version: '1.0',
        front: {
          background: { type: 'color', value: '#fef2f2' },
          elements: [
            { id: 'photo', type: 'image', name: 'Photo', placeholder: '{photo}', x: 5, y: 5, width: 22, height: 28, rotation: 0, layer: 'content', style: { borderWidth: 2, borderColor: '#dc2626', borderRadius: 2, objectFit: 'cover' }},
            { id: 'staff_badge', type: 'text', name: 'Staff Badge', content: 'STAFF', x: 30, y: 5, width: 19, height: 6, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 12, fontWeight: 'bold', color: '#dc2626', textAlign: 'left' }},
            { id: 'name', type: 'text', name: 'Name', placeholder: '{name}', exampleValue: 'David Wilson', x: 30, y: 12, width: 19, height: 6, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 11, fontWeight: 'bold', color: '#000000', textAlign: 'left' }},
            { id: 'clearance', type: 'text', name: 'Clearance', placeholder: '{department}', exampleValue: 'LEVEL 3', x: 30, y: 19, width: 19, height: 5, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 9, fontWeight: 'bold', color: '#dc2626', textAlign: 'left' }},
            { id: 'id', type: 'text', name: 'Access ID', placeholder: '{id}', exampleValue: 'ACS-8842', x: 30, y: 25, width: 19, height: 4, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 8, fontWeight: 'normal', color: '#4b5563', textAlign: 'left' }},
            { id: 'barcode', type: 'barcode', name: 'Access Barcode', placeholder: '{id}', exampleValue: 'ACS-8842', x: 5, y: 36, width: 44, height: 10, rotation: 0, layer: 'content', barcodeType: 'code128', barcodeOptions: { displayValue: true }}
          ]
        },
        back: {
          background: { type: 'color', value: '#fef2f2' },
          elements: [
            { id: 'warning', type: 'text', name: 'Warning', content: 'AUTHORIZED PERSONNEL ONLY', x: 5, y: 15, width: 44, height: 6, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 10, fontWeight: 'bold', color: '#dc2626', textAlign: 'center' }},
            { id: 'emergency', type: 'text', name: 'Emergency', content: 'Emergency: (555) SECURITY', x: 5, y: 28, width: 44, height: 4, rotation: 0, layer: 'content', style: { fontFamily: 'Inter, sans-serif', fontSize: 8, fontWeight: 'bold', color: '#000000', textAlign: 'center' }}
          ],
          visualFeatures: { magstripe: { enabled: true, position: 'top', height: 8 }}
        },
        frontFeatures: { chip: { enabled: false }}
      }),
      placeholders: JSON.stringify({
        name: { type: 'text', label: 'Full Name', example: 'David Wilson', required: true },
        department: { type: 'text', label: 'Clearance Level', example: 'LEVEL 3', required: false },
        id: { type: 'text', label: 'Access ID', example: 'ACS-8842', required: true },
        photo: { type: 'image', label: 'Photo', example: '', required: true, validation: { maxSize: '2MB', formats: ['jpg', 'png'] }}
      })
    }
  ]
  
  templates.forEach((template) => {
    const existing = db.prepare('SELECT id FROM templates WHERE name = ? AND is_builtin = 1').get(template.name)
    if (!existing) {
      db.prepare(`
        INSERT INTO templates (name, description, category, tags, width_mm, height_mm, 
          orientation, bleed_mm, dpi, design_data, placeholders, is_builtin, is_locked)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        template.name,
        template.description,
        template.category,
        template.tags,
        template.width_mm,
        template.height_mm,
        template.orientation,
        template.bleed_mm,
        template.dpi,
        template.design_data,
        template.placeholders,
        template.is_builtin,
        template.is_locked
      )
      console.log(`Created built-in template: ${template.name}`)
    }
  })
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    show: false,
    autoHideMenuBar: true,
    titleBarStyle: process.platform === 'darwin' ? 'default' : 'hiddenInset',
    trafficLightPosition: { x: 10, y: 10 },
    webPreferences: {
      preload: join(__dirname, '../preload/preload.js'),
      sandbox: false,
      contextIsolation: true
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.electron')
  
  try {
    initDatabase()
  } catch (err) {
    console.error('Failed to initialize database:', err)
    dialog.showErrorBox('Database Error', 'Failed to initialize database. Please restart the application.')
  }

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // IPC handlers
  setupIpcHandlers()

  createWindow()

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (db) {
    db.close()
  }
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

function setupIpcHandlers() {
  // Settings
  ipcMain.handle('settings:get', (_, key) => {
    const row = db.prepare('SELECT value FROM settings WHERE key = ?').get(key)
    return row ? JSON.parse(row.value) : null
  })
  
  ipcMain.handle('settings:set', (_, key, value) => {
    db.prepare(`
      INSERT INTO settings (key, value, updated_at) 
      VALUES (?, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(key) DO UPDATE SET 
        value = excluded.value,
        updated_at = CURRENT_TIMESTAMP
    `).run(key, JSON.stringify(value))
    return true
  })
  
  ipcMain.handle('settings:getAll', () => {
    const rows = db.prepare('SELECT key, value FROM settings').all()
    const result = {}
    rows.forEach(row => {
      result[row.key] = JSON.parse(row.value)
    })
    return result
  })

  // Templates
  ipcMain.handle('templates:getAll', () => {
    const templates = db.prepare('SELECT * FROM templates ORDER BY updated_at DESC').all()
    // Parse JSON fields for each template
    return templates.map(template => ({
      ...template,
      design_data: JSON.parse(template.design_data || '{}'),
      placeholders: JSON.parse(template.placeholders || '{}'),
      tags: JSON.parse(template.tags || '[]')
    }))
  })
  
  ipcMain.handle('templates:getById', (_, id) => {
    const template = db.prepare('SELECT * FROM templates WHERE id = ?').get(id)
    if (template) {
      template.design_data = JSON.parse(template.design_data || '{}')
      template.placeholders = JSON.parse(template.placeholders || '{}')
      template.tags = JSON.parse(template.tags || '[]')
    }
    return template
  })
  
  ipcMain.handle('templates:create', (_, data) => {
    const result = db.prepare(`
      INSERT INTO templates (name, description, category, tags, width_mm, height_mm, 
        orientation, bleed_mm, dpi, design_data, placeholders, thumbnail, is_builtin, is_locked)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      data.name,
      data.description,
      data.category,
      JSON.stringify(data.tags || []),
      data.width_mm || 86.0,
      data.height_mm || 54.0,
      data.orientation || 'portrait',
      data.bleed_mm || 3.0,
      data.dpi || 300,
      JSON.stringify(data.design_data),
      JSON.stringify(data.placeholders || {}),
      data.thumbnail || null,
      data.is_builtin || 0,
      data.is_locked || 0
    )
    return result.lastInsertRowid
  })
  
  ipcMain.handle('templates:update', (_, id, data) => {
    db.prepare(`
      UPDATE templates SET
        name = COALESCE(?, name),
        description = COALESCE(?, description),
        category = COALESCE(?, category),
        tags = COALESCE(?, tags),
        width_mm = COALESCE(?, width_mm),
        height_mm = COALESCE(?, height_mm),
        orientation = COALESCE(?, orientation),
        bleed_mm = COALESCE(?, bleed_mm),
        dpi = COALESCE(?, dpi),
        design_data = COALESCE(?, design_data),
        placeholders = COALESCE(?, placeholders),
        thumbnail = COALESCE(?, thumbnail),
        updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `).run(
      data.name,
      data.description,
      data.category,
      data.tags ? JSON.stringify(data.tags) : null,
      data.width_mm,
      data.height_mm,
      data.orientation,
      data.bleed_mm,
      data.dpi,
      data.design_data ? JSON.stringify(data.design_data) : null,
      data.placeholders ? JSON.stringify(data.placeholders) : null,
      data.thumbnail,
      id
    )
    return true
  })
  
  ipcMain.handle('templates:delete', (_, id) => {
    const template = db.prepare('SELECT is_locked FROM templates WHERE id = ?').get(id)
    if (template && template.is_locked) {
      throw new Error('Cannot delete locked template')
    }
    db.prepare('DELETE FROM templates WHERE id = ?').run(id)
    return true
  })
  
  ipcMain.handle('templates:export', async (_, id) => {
    const template = db.prepare('SELECT * FROM templates WHERE id = ?').get(id)
    if (!template) throw new Error('Template not found')
    
    const { filePath } = await dialog.showSaveDialog({
      defaultPath: `${template.name}.idcraft.json`,
      filters: [{ name: 'IDCraft Templates', extensions: ['idcraft.json'] }]
    })
    
    if (filePath) {
      const exportData = {
        version: '1.0',
        exportedAt: new Date().toISOString(),
        template: {
          name: template.name,
          description: template.description,
          category: template.category,
          tags: JSON.parse(template.tags || '[]'),
          width_mm: template.width_mm,
          height_mm: template.height_mm,
          orientation: template.orientation,
          bleed_mm: template.bleed_mm,
          dpi: template.dpi,
          design_data: JSON.parse(template.design_data),
          placeholders: JSON.parse(template.placeholders || '{}')
        }
      }
      fs.writeFileSync(filePath, JSON.stringify(exportData, null, 2))
      return true
    }
    return false
  })
  
  ipcMain.handle('templates:import', async () => {
    const { filePaths } = await dialog.showOpenDialog({
      filters: [{ name: 'IDCraft Templates', extensions: ['idcraft.json', 'json'] }],
      properties: ['openFile']
    })
    
    if (filePaths && filePaths[0]) {
      const content = fs.readFileSync(filePaths[0], 'utf-8')
      const importData = JSON.parse(content)
      
      const result = db.prepare(`
        INSERT INTO templates (name, description, category, tags, width_mm, height_mm,
          orientation, bleed_mm, dpi, design_data, placeholders, is_builtin, is_locked)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, 0)
      `).run(
        importData.template.name + ' (Imported)',
        importData.template.description,
        importData.template.category,
        JSON.stringify(importData.template.tags || []),
        importData.template.width_mm,
        importData.template.height_mm,
        importData.template.orientation,
        importData.template.bleed_mm,
        importData.template.dpi,
        JSON.stringify(importData.template.design_data),
        JSON.stringify(importData.template.placeholders || {})
      )
      return result.lastInsertRowid
    }
    return null
  })

  // Records
  ipcMain.handle('records:create', (_, data) => {
    const result = db.prepare(`
      INSERT INTO records (template_id, data, created_at)
      VALUES (?, ?, CURRENT_TIMESTAMP)
    `).run(data.template_id, JSON.stringify(data.data))
    return result.lastInsertRowid
  })
  
  ipcMain.handle('records:getById', (_, id) => {
    return db.prepare('SELECT * FROM records WHERE id = ?').get(id)
  })
  
  ipcMain.handle('records:getByTemplate', (_, templateId) => {
    return db.prepare('SELECT * FROM records WHERE template_id = ? ORDER BY created_at DESC').all(templateId)
  })

  // Print
  ipcMain.handle('print:getPrinters', () => {
    // Get printers from the main window's webContents
    const windows = BrowserWindow.getAllWindows()
    if (windows.length > 0 && windows[0].webContents) {
      try {
        return windows[0].webContents.getPrintersAsync()
      } catch (e) {
        console.error('Failed to get printers:', e)
        return []
      }
    }
    return []
  })
  
  ipcMain.handle('print:record', (_, recordId, printerName, copies = 1) => {
    db.prepare('UPDATE records SET printed_at = CURRENT_TIMESTAMP WHERE id = ?').run(recordId)
    db.prepare(`
      INSERT INTO print_history (record_id, printed_at, printer_name, copies)
      VALUES (?, CURRENT_TIMESTAMP, ?, ?)
    `).run(recordId, printerName, copies)
    return true
  })

  // File operations
  ipcMain.handle('dialog:showSave', async (_, options) => {
    const result = await dialog.showSaveDialog(options)
    return result
  })
  
  ipcMain.handle('dialog:showOpen', async (_, options) => {
    const result = await dialog.showOpenDialog(options)
    return result
  })
  
  ipcMain.handle('file:read', (_, filePath) => {
    return fs.readFileSync(filePath)
  })
  
  ipcMain.handle('file:write', (_, filePath, data) => {
    fs.writeFileSync(filePath, data)
    return true
  })
  
  ipcMain.handle('file:readAsBase64', (_, filePath) => {
    const data = fs.readFileSync(filePath)
    return data.toString('base64')
  })
}
