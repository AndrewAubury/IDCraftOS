// Built-in templates for IDCraftOS

const corporateEmployeeTemplate = {
  name: 'Corporate Employee',
  description: 'Standard corporate employee ID card with photo, name, department, and barcode',
  category: 'employee',
  tags: ['corporate', 'employee', 'office'],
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
        {
          id: 'logo',
          type: 'text',
          name: 'Company',
          content: 'COMPANY',
          x: 5,
          y: 5,
          width: 30,
          height: 6,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 14,
            fontWeight: 'bold',
            color: '#1e3a8a',
            textAlign: 'left'
          }
        },
        {
          id: 'photo',
          type: 'image',
          name: 'Photo',
          placeholder: '{photo}',
          exampleValue: '',
          x: 58,
          y: 8,
          width: 22,
          height: 28,
          rotation: 0,
          layer: 'content',
          style: {
            borderWidth: 1,
            borderColor: '#cccccc',
            borderRadius: 2,
            objectFit: 'cover'
          }
        },
        {
          id: 'name',
          type: 'text',
          name: 'Full Name',
          placeholder: '{name}',
          exampleValue: 'John Doe',
          x: 5,
          y: 20,
          width: 50,
          height: 8,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 16,
            fontWeight: 'bold',
            color: '#000000',
            textAlign: 'left'
          }
        },
        {
          id: 'role',
          type: 'text',
          name: 'Role',
          placeholder: '{role}',
          exampleValue: 'Software Engineer',
          x: 5,
          y: 29,
          width: 50,
          height: 6,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 11,
            fontWeight: 'normal',
            color: '#4b5563',
            textAlign: 'left'
          }
        },
        {
          id: 'id',
          type: 'text',
          name: 'Employee ID',
          placeholder: '{id}',
          exampleValue: 'EMP-001234',
          x: 5,
          y: 36,
          width: 50,
          height: 5,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 10,
            fontWeight: 'normal',
            color: '#6b7280',
            textAlign: 'left'
          }
        },
        {
          id: 'barcode',
          type: 'barcode',
          name: 'ID Barcode',
          placeholder: '{id}',
          exampleValue: 'EMP-001234',
          x: 5,
          y: 43,
          width: 35,
          height: 8,
          rotation: 0,
          layer: 'content',
          barcodeType: 'code128',
          barcodeOptions: { displayValue: false }
        }
      ]
    },
    back: {
      background: { type: 'color', value: '#FFFFFF' },
      elements: [
        {
          id: 'company_info',
          type: 'text',
          name: 'Company Info',
          content: 'If found, please return to:\nCompany Name\n123 Business St\nCity, State 12345',
          x: 5,
          y: 15,
          width: 76,
          height: 25,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 9,
            fontWeight: 'normal',
            color: '#4b5563',
            textAlign: 'center'
          }
        }
      ],
      visualFeatures: {
        magstripe: {
          enabled: true,
          position: 'top',
          height: 10
        }
      }
    },
    frontFeatures: {
      chip: {
        enabled: false
      }
    }
  }),
  placeholders: JSON.stringify({
    name: { type: 'text', label: 'Full Name', example: 'John Doe', required: true },
    role: { type: 'text', label: 'Role/Title', example: 'Software Engineer', required: false },
    id: { type: 'text', label: 'Employee ID', example: 'EMP-001234', required: true },
    photo: { type: 'image', label: 'Photo', example: '', required: true, validation: { maxSize: '2MB', formats: ['jpg', 'png'] } }
  })
}

const studentIdTemplate = {
  name: 'Student ID',
  description: 'Standard student identification card with photo, name, student ID, and QR code',
  category: 'student',
  tags: ['student', 'school', 'university'],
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
        {
          id: 'school_name',
          type: 'text',
          name: 'School',
          content: 'UNIVERSITY',
          x: 5,
          y: 5,
          width: 50,
          height: 6,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 12,
            fontWeight: 'bold',
            color: '#1e40af',
            textAlign: 'left'
          }
        },
        {
          id: 'photo',
          type: 'image',
          name: 'Photo',
          placeholder: '{photo}',
          exampleValue: '',
          x: 5,
          y: 13,
          width: 20,
          height: 26,
          rotation: 0,
          layer: 'content',
          style: {
            borderWidth: 1,
            borderColor: '#cccccc',
            borderRadius: 2,
            objectFit: 'cover'
          }
        },
        {
          id: 'name',
          type: 'text',
          name: 'Student Name',
          placeholder: '{name}',
          exampleValue: 'Jane Smith',
          x: 28,
          y: 15,
          width: 53,
          height: 7,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 14,
            fontWeight: 'bold',
            color: '#000000',
            textAlign: 'left'
          }
        },
        {
          id: 'student_id',
          type: 'text',
          name: 'Student ID',
          placeholder: '{id}',
          exampleValue: 'STU-2024-001',
          x: 28,
          y: 23,
          width: 53,
          height: 6,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 11,
            fontWeight: 'normal',
            color: '#4b5563',
            textAlign: 'left'
          }
        },
        {
          id: 'program',
          type: 'text',
          name: 'Program',
          placeholder: '{department}',
          exampleValue: 'Computer Science',
          x: 28,
          y: 30,
          width: 53,
          height: 5,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 10,
            fontWeight: 'normal',
            color: '#6b7280',
            textAlign: 'left'
          }
        },
        {
          id: 'valid_until',
          type: 'text',
          name: 'Valid Until',
          placeholder: '{validUntil}',
          exampleValue: '12/31/2027',
          x: 28,
          y: 37,
          width: 53,
          height: 5,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 9,
            fontWeight: 'normal',
            color: '#dc2626',
            textAlign: 'left'
          }
        },
        {
          id: 'qrcode',
          type: 'qrcode',
          name: 'Student QR',
          placeholder: '{id}',
          exampleValue: 'STU-2024-001',
          x: 65,
          y: 38,
          width: 16,
          height: 13,
          rotation: 0,
          layer: 'content'
        }
      ]
    },
    back: {
      background: { type: 'color', value: '#f3f4f6' },
      elements: [
        {
          id: 'emergency',
          type: 'text',
          name: 'Emergency Contact',
          content: 'Emergency: (555) 123-4567',
          x: 5,
          y: 15,
          width: 76,
          height: 5,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 10,
            fontWeight: 'bold',
            color: '#dc2626',
            textAlign: 'center'
          }
        },
        {
          id: 'terms',
          type: 'text',
          name: 'Terms',
          content: 'This card is property of the University.\nIf found, please return to the\nStudent Services Office.',
          x: 5,
          y: 25,
          width: 76,
          height: 20,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 8,
            fontWeight: 'normal',
            color: '#4b5563',
            textAlign: 'center'
          }
        }
      ],
      visualFeatures: {
        magstripe: {
          enabled: false
        }
      }
    },
    frontFeatures: {
      chip: {
        enabled: false
      }
    }
  }),
  placeholders: JSON.stringify({
    name: { type: 'text', label: 'Student Name', example: 'Jane Smith', required: true },
    id: { type: 'text', label: 'Student ID', example: 'STU-2024-001', required: true },
    department: { type: 'text', label: 'Program/Major', example: 'Computer Science', required: false },
    validUntil: { type: 'text', label: 'Valid Until', example: '12/31/2027', required: false },
    photo: { type: 'image', label: 'Photo', example: '', required: true, validation: { maxSize: '2MB', formats: ['jpg', 'png'] } }
  })
}

const visitorBadgeTemplate = {
  name: 'Visitor Badge',
  description: 'Temporary visitor badge with name, host, date, and check-in QR code',
  category: 'visitor',
  tags: ['visitor', 'temporary', 'guest'],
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
        {
          id: 'visitor_label',
          type: 'text',
          name: 'Visitor Label',
          content: 'VISITOR',
          x: 5,
          y: 5,
          width: 76,
          height: 12,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 24,
            fontWeight: 'bold',
            color: '#b45309',
            textAlign: 'center'
          }
        },
        {
          id: 'name',
          type: 'text',
          name: 'Visitor Name',
          placeholder: '{name}',
          exampleValue: 'Robert Johnson',
          x: 5,
          y: 20,
          width: 76,
          height: 8,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 18,
            fontWeight: 'bold',
            color: '#000000',
            textAlign: 'center'
          }
        },
        {
          id: 'host',
          type: 'text',
          name: 'Host',
          placeholder: '{department}',
          exampleValue: 'Visiting: Sarah Williams',
          x: 5,
          y: 30,
          width: 76,
          height: 6,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 11,
            fontWeight: 'normal',
            color: '#4b5563',
            textAlign: 'center'
          }
        },
        {
          id: 'date',
          type: 'text',
          name: 'Date',
          placeholder: '{validFrom}',
          exampleValue: '01/15/2024',
          x: 5,
          y: 38,
          width: 76,
          height: 5,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 10,
            fontWeight: 'normal',
            color: '#6b7280',
            textAlign: 'center'
          }
        },
        {
          id: 'qrcode',
          type: 'qrcode',
          name: 'Check-in QR',
          placeholder: '{id}',
          exampleValue: 'VIS-2024-001',
          x: 35,
          y: 44,
          width: 16,
          height: 8,
          rotation: 0,
          layer: 'content'
        }
      ]
    },
    back: {
      background: { type: 'color', value: '#fef3c7' },
      elements: [
        {
          id: 'guidelines',
          type: 'text',
          name: 'Guidelines',
          content: 'Visitor Guidelines:\n• Wear badge at all times\n• Escort required\n• Return badge on exit',
          x: 5,
          y: 20,
          width: 76,
          height: 25,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 9,
            fontWeight: 'normal',
            color: '#4b5563',
            textAlign: 'center'
          }
        }
      ],
      visualFeatures: {
        magstripe: {
          enabled: false
        }
      }
    },
    frontFeatures: {
      chip: {
        enabled: false
      }
    }
  }),
  placeholders: JSON.stringify({
    name: { type: 'text', label: 'Visitor Name', example: 'Robert Johnson', required: true },
    department: { type: 'text', label: 'Visiting/Host', example: 'Sarah Williams', required: false },
    validFrom: { type: 'text', label: 'Date', example: '01/15/2024', required: false },
    id: { type: 'text', label: 'Visitor ID', example: 'VIS-2024-001', required: false }
  })
}

const eventBadgeTemplate = {
  name: 'Event Badge',
  description: 'Conference or event attendee badge with photo, name, company, and check-in QR',
  category: 'event',
  tags: ['event', 'conference', 'attendee'],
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
        {
          id: 'event_name',
          type: 'text',
          name: 'Event',
          content: 'TECH CONF 2024',
          x: 5,
          y: 5,
          width: 76,
          height: 7,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 16,
            fontWeight: 'bold',
            color: '#15803d',
            textAlign: 'center'
          }
        },
        {
          id: 'photo',
          type: 'image',
          name: 'Photo',
          placeholder: '{photo}',
          exampleValue: '',
          x: 5,
          y: 14,
          width: 18,
          height: 24,
          rotation: 0,
          layer: 'content',
          style: {
            borderWidth: 1,
            borderColor: '#cccccc',
            borderRadius: 2,
            objectFit: 'cover'
          }
        },
        {
          id: 'name',
          type: 'text',
          name: 'Attendee Name',
          placeholder: '{name}',
          exampleValue: 'Michael Chen',
          x: 26,
          y: 16,
          width: 55,
          height: 7,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 14,
            fontWeight: 'bold',
            color: '#000000',
            textAlign: 'left'
          }
        },
        {
          id: 'company',
          type: 'text',
          name: 'Company',
          placeholder: '{company}',
          exampleValue: 'Tech Corp',
          x: 26,
          y: 24,
          width: 55,
          height: 6,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 11,
            fontWeight: 'normal',
            color: '#4b5563',
            textAlign: 'left'
          }
        },
        {
          id: 'role',
          type: 'text',
          name: 'Role',
          placeholder: '{role}',
          exampleValue: 'Speaker',
          x: 26,
          y: 31,
          width: 55,
          height: 5,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 10,
            fontWeight: 'normal',
            color: '#6b7280',
            textAlign: 'left'
          }
        },
        {
          id: 'qrcode',
          type: 'qrcode',
          name: 'Check-in QR',
          placeholder: '{id}',
          exampleValue: 'TICKET-001',
          x: 65,
          y: 38,
          width: 16,
          height: 13,
          rotation: 0,
          layer: 'content'
        }
      ]
    },
    back: {
      background: { type: 'color', value: '#f0fdf4' },
      elements: [
        {
          id: 'schedule',
          type: 'text',
          name: 'Schedule',
          content: 'Conference Schedule:\nDay 1: Registration & Keynote\nDay 2: Workshops\nDay 3: Networking',
          x: 5,
          y: 15,
          width: 76,
          height: 30,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 8,
            fontWeight: 'normal',
            color: '#4b5563',
            textAlign: 'center'
          }
        }
      ],
      visualFeatures: {
        magstripe: {
          enabled: false
        }
      }
    },
    frontFeatures: {
      chip: {
        enabled: false
      }
    }
  }),
  placeholders: JSON.stringify({
    name: { type: 'text', label: 'Attendee Name', example: 'Michael Chen', required: true },
    company: { type: 'text', label: 'Company', example: 'Tech Corp', required: false },
    role: { type: 'text', label: 'Role', example: 'Speaker', required: false },
    id: { type: 'text', label: 'Ticket ID', example: 'TICKET-001', required: false },
    photo: { type: 'image', label: 'Photo', example: '', required: false, validation: { maxSize: '2MB', formats: ['jpg', 'png'] } }
  })
}

const accessControlTemplate = {
  name: 'Access Control',
  description: 'Security-focused access control badge with large photo and clearance level',
  category: 'access',
  tags: ['access', 'security', 'clearance'],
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
        {
          id: 'photo',
          type: 'image',
          name: 'Photo',
          placeholder: '{photo}',
          exampleValue: '',
          x: 5,
          y: 5,
          width: 25,
          height: 32,
          rotation: 0,
          layer: 'content',
          style: {
            borderWidth: 2,
            borderColor: '#dc2626',
            borderRadius: 2,
            objectFit: 'cover'
          }
        },
        {
          id: 'staff_badge',
          type: 'text',
          name: 'Staff Badge',
          content: 'STAFF',
          x: 32,
          y: 5,
          width: 49,
          height: 8,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 14,
            fontWeight: 'bold',
            color: '#dc2626',
            textAlign: 'left'
          }
        },
        {
          id: 'name',
          type: 'text',
          name: 'Name',
          placeholder: '{name}',
          exampleValue: 'David Wilson',
          x: 32,
          y: 14,
          width: 49,
          height: 7,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 13,
            fontWeight: 'bold',
            color: '#000000',
            textAlign: 'left'
          }
        },
        {
          id: 'clearance',
          type: 'text',
          name: 'Clearance',
          placeholder: '{department}',
          exampleValue: 'CLEARANCE: LEVEL 3',
          x: 32,
          y: 22,
          width: 49,
          height: 6,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 11,
            fontWeight: 'bold',
            color: '#dc2626',
            textAlign: 'left'
          }
        },
        {
          id: 'id',
          type: 'text',
          name: 'Access ID',
          placeholder: '{id}',
          exampleValue: 'ACS-8842',
          x: 32,
          y: 29,
          width: 49,
          height: 5,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 10,
            fontWeight: 'normal',
            color: '#4b5563',
            textAlign: 'left'
          }
        },
        {
          id: 'barcode',
          type: 'barcode',
          name: 'Access Barcode',
          placeholder: '{id}',
          exampleValue: 'ACS-8842',
          x: 32,
          y: 37,
          width: 30,
          height: 8,
          rotation: 0,
          layer: 'content',
          barcodeType: 'code128',
          barcodeOptions: { displayValue: false }
        }
      ]
    },
    back: {
      background: { type: 'color', value: '#fef2f2' },
      elements: [
        {
          id: 'warning',
          type: 'text',
          name: 'Warning',
          content: 'AUTHORIZED PERSONNEL ONLY',
          x: 5,
          y: 10,
          width: 76,
          height: 8,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 14,
            fontWeight: 'bold',
            color: '#dc2626',
            textAlign: 'center'
          }
        },
        {
          id: 'emergency',
          type: 'text',
          name: 'Emergency',
          content: 'Emergency: (555) SECURITY',
          x: 5,
          y: 25,
          width: 76,
          height: 5,
          rotation: 0,
          layer: 'content',
          style: {
            fontFamily: 'Inter, sans-serif',
            fontSize: 10,
            fontWeight: 'bold',
            color: '#000000',
            textAlign: 'center'
          }
        }
      ],
      visualFeatures: {
        magstripe: {
          enabled: true,
          position: 'top',
          height: 10
        }
      }
    },
    frontFeatures: {
      chip: {
        enabled: false
      }
    }
  }),
  placeholders: JSON.stringify({
    name: { type: 'text', label: 'Full Name', example: 'David Wilson', required: true },
    department: { type: 'text', label: 'Clearance Level', example: 'CLEARANCE: LEVEL 3', required: false },
    id: { type: 'text', label: 'Access ID', example: 'ACS-8842', required: true },
    photo: { type: 'image', label: 'Photo', example: '', required: true, validation: { maxSize: '2MB', formats: ['jpg', 'png'] } }
  })
}

const seedBuiltinTemplates = (db) => {
  const templates = [
    corporateEmployeeTemplate,
    studentIdTemplate,
    visitorBadgeTemplate,
    eventBadgeTemplate,
    accessControlTemplate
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
        JSON.stringify(template.tags),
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

module.exports = { seedBuiltinTemplates }
