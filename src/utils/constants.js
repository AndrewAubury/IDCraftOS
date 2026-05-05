// Card size presets (mm)
export const CARD_SIZES = {
  cr80: { name: 'CR80 (Standard)', width: 86, height: 54 },
  cr79: { name: 'CR79 (Adhesive)', width: 84, height: 52 },
  cr100: { name: 'CR100 (Military)', width: 98.5, height: 67 }
}

// DPI presets
export const DPI_PRESETS = [150, 200, 300, 600]

// Orientation options
export const ORIENTATIONS = {
  portrait: { name: 'Portrait', value: 'portrait' },
  landscape: { name: 'Landscape', value: 'landscape' }
}

// Bleed presets (mm)
export const BLEED_PRESETS = [0, 1.5, 3, 5]

// Grid sizes (mm)
export const GRID_SIZES = [0.5, 1, 2, 5, 10]

// Zoom presets
export const ZOOM_PRESETS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4]

// Default placeholder examples
export const DEFAULT_PLACEHOLDERS = {
  name: {
    type: 'text',
    label: 'Full Name',
    example: 'John Doe',
    required: true,
    validation: { maxLength: 50 }
  },
  firstName: {
    type: 'text',
    label: 'First Name',
    example: 'John',
    required: true,
    validation: { maxLength: 30 }
  },
  lastName: {
    type: 'text',
    label: 'Last Name',
    example: 'Doe',
    required: true,
    validation: { maxLength: 30 }
  },
  id: {
    type: 'text',
    label: 'ID Number',
    example: 'EMP-001234',
    required: true,
    validation: { maxLength: 20 }
  },
  department: {
    type: 'text',
    label: 'Department',
    example: 'Engineering',
    required: false,
    validation: { maxLength: 40 }
  },
  role: {
    type: 'text',
    label: 'Role/Title',
    example: 'Software Engineer',
    required: false,
    validation: { maxLength: 50 }
  },
  email: {
    type: 'text',
    label: 'Email',
    example: 'john.doe@company.com',
    required: false,
    validation: { maxLength: 100, pattern: 'email' }
  },
  phone: {
    type: 'text',
    label: 'Phone',
    example: '+1 (555) 123-4567',
    required: false,
    validation: { maxLength: 20 }
  },
  photo: {
    type: 'image',
    label: 'Photo',
    example: 'default-avatar',
    required: true,
    validation: { maxSize: '2MB', formats: ['jpg', 'jpeg', 'png'] }
  },
  signature: {
    type: 'image',
    label: 'Signature',
    example: 'default-signature',
    required: false,
    validation: { maxSize: '1MB', formats: ['png'] }
  },
  logo: {
    type: 'image',
    label: 'Logo',
    example: 'default-logo',
    required: false,
    validation: { maxSize: '2MB', formats: ['png', 'svg'] }
  },
  barcode: {
    type: 'barcode',
    label: 'Barcode',
    example: '123456789',
    required: false,
    validation: { maxLength: 50 },
    barcodeType: 'code128'
  },
  qrcode: {
    type: 'qrcode',
    label: 'QR Code',
    example: 'https://example.com/card/123',
    required: false,
    validation: { maxLength: 500 }
  },
  validFrom: {
    type: 'text',
    label: 'Valid From',
    example: '01/01/2024',
    required: false,
    validation: { maxLength: 20 }
  },
  validUntil: {
    type: 'text',
    label: 'Valid Until',
    example: '12/31/2024',
    required: false,
    validation: { maxLength: 20 }
  },
  issueDate: {
    type: 'text',
    label: 'Issue Date',
    example: '01/01/2024',
    required: false,
    validation: { maxLength: 20 }
  },
  company: {
    type: 'text',
    label: 'Company',
    example: 'Acme Corporation',
    required: false,
    validation: { maxLength: 50 }
  }
}

// Chip positions
export const CHIP_POSITIONS = {
  'top-left': { name: 'Top Left', x: 5, y: 5 },
  'top-right': { name: 'Top Right', x: 69, y: 5 },
  'bottom-left': { name: 'Bottom Left', x: 5, y: 39 },
  'bottom-right': { name: 'Bottom Right', x: 69, y: 39 }
}

// Barcode types
export const BARCODE_TYPES = {
  code128: { name: 'Code 128', format: 'CODE128' },
  code39: { name: 'Code 39', format: 'CODE39' },
  ean13: { name: 'EAN-13', format: 'EAN13' },
  ean8: { name: 'EAN-8', format: 'EAN8' },
  upc: { name: 'UPC', format: 'UPC' },
  itf14: { name: 'ITF-14', format: 'ITF14' }
}

// Font families
export const FONT_FAMILIES = [
  { name: 'Arial', value: 'Arial, sans-serif' },
  { name: 'Helvetica', value: 'Helvetica, Arial, sans-serif' },
  { name: 'Times New Roman', value: 'Times New Roman, serif' },
  { name: 'Georgia', value: 'Georgia, serif' },
  { name: 'Verdana', value: 'Verdana, sans-serif' },
  { name: 'Courier New', value: 'Courier New, monospace' },
  { name: 'Inter', value: 'Inter, system-ui, sans-serif' }
]

// Font weights
export const FONT_WEIGHTS = [
  { name: 'Normal', value: 'normal' },
  { name: 'Bold', value: 'bold' },
  { name: 'Light', value: '300' },
  { name: 'Medium', value: '500' },
  { name: 'Semi Bold', value: '600' },
  { name: 'Extra Bold', value: '800' }
]

// Text alignments
export const TEXT_ALIGNMENTS = [
  { name: 'Left', value: 'left', icon: 'AlignLeft' },
  { name: 'Center', value: 'center', icon: 'AlignCenter' },
  { name: 'Right', value: 'right', icon: 'AlignRight' },
  { name: 'Justify', value: 'justify', icon: 'AlignJustify' }
]

// Template categories
export const TEMPLATE_CATEGORIES = [
  { id: 'all', name: 'All Templates' },
  { id: 'builtin', name: 'Built-in' },
  { id: 'employee', name: 'Employee' },
  { id: 'student', name: 'Student' },
  { id: 'visitor', name: 'Visitor' },
  { id: 'event', name: 'Event' },
  { id: 'access', name: 'Access Control' },
  { id: 'custom', name: 'Custom' }
]

// Keyboard shortcuts
export const KEYBOARD_SHORTCUTS = {
  'undo': { key: 'z', ctrl: true, name: 'Undo' },
  'redo': { key: 'y', ctrl: true, name: 'Redo' },
  'redoMac': { key: 'z', ctrl: true, shift: true, name: 'Redo' },
  'copy': { key: 'c', ctrl: true, name: 'Copy' },
  'paste': { key: 'v', ctrl: true, name: 'Paste' },
  'duplicate': { key: 'd', ctrl: true, name: 'Duplicate' },
  'delete': { key: 'Delete', name: 'Delete' },
  'save': { key: 's', ctrl: true, name: 'Save' },
  'print': { key: 'p', ctrl: true, name: 'Print' },
  'new': { key: 'n', ctrl: true, name: 'New' },
  'selectAll': { key: 'a', ctrl: true, name: 'Select All' },
  'deselect': { key: 'Escape', name: 'Deselect' },
  'nudgeUp': { key: 'ArrowUp', name: 'Nudge Up' },
  'nudgeDown': { key: 'ArrowDown', name: 'Nudge Down' },
  'nudgeLeft': { key: 'ArrowLeft', name: 'Nudge Left' },
  'nudgeRight': { key: 'ArrowRight', name: 'Nudge Right' },
  'nudgeFastUp': { key: 'ArrowUp', shift: true, name: 'Nudge Fast Up' },
  'bringForward': { key: ']', ctrl: true, name: 'Bring Forward' },
  'sendBackward': { key: '[', ctrl: true, name: 'Send Backward' },
  'bringToFront': { key: ']', ctrl: true, shift: true, name: 'Bring to Front' },
  'sendToBack': { key: '[', ctrl: true, shift: true, name: 'Send to Back' },
  'group': { key: 'g', ctrl: true, name: 'Group' },
  'ungroup': { key: 'g', ctrl: true, shift: true, name: 'Ungroup' },
  'toggleSide': { key: 'Tab', name: 'Toggle Side' },
  'zoomIn': { key: '=', ctrl: true, name: 'Zoom In' },
  'zoomOut': { key: '-', ctrl: true, name: 'Zoom Out' },
  'fitToScreen': { key: '1', ctrl: true, name: 'Fit to Screen' },
  'resetZoom': { key: '0', ctrl: true, name: 'Reset Zoom' },
  'toggleGrid': { key: "'", ctrl: true, name: 'Toggle Grid' },
  'toggleGuides': { key: ';', ctrl: true, name: 'Toggle Guides' }
}
