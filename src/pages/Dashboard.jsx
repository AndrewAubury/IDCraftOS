import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Plus, Search, Filter, Download, Upload, Settings,
  FileText, MoreVertical, Trash2, Copy, Edit, Eye,
  Users, GraduationCap, UserCircle, Calendar, Shield
} from 'lucide-react'
import useTemplateStore from '../stores/templateStore'
import { TEMPLATE_CATEGORIES } from '../utils/constants'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import Modal from '../components/common/Modal'
import Dropdown from '../components/common/Dropdown'

const Dashboard = () => {
  const navigate = useNavigate()
  const {
    templates,
    loading,
    loadTemplates,
    deleteTemplate,
    exportTemplate,
    importTemplate
  } = useTemplateStore()
  
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [templateToDelete, setTemplateToDelete] = useState(null)
  const [isImporting, setIsImporting] = useState(false)
  
  useEffect(() => {
    loadTemplates()
  }, [])
  
  // Filter templates
  const filteredTemplates = templates.filter((template) => {
    const matchesSearch = template.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         template.description?.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || 
                           template.category === selectedCategory ||
                           (selectedCategory === 'builtin' && template.is_builtin)
    return matchesSearch && matchesCategory
  })
  
  const handleCreateTemplate = (size = 'cr80') => {
    navigate('/designer', { state: { cardSize: size } })
    setIsCreateModalOpen(false)
  }
  
  const handleDelete = async () => {
    if (templateToDelete) {
      await deleteTemplate(templateToDelete.id)
      setTemplateToDelete(null)
    }
  }
  
  const handleImport = async () => {
    setIsImporting(true)
    try {
      await importTemplate()
    } finally {
      setIsImporting(false)
    }
  }
  
  const getCategoryIcon = (category) => {
    const icons = {
      employee: Users,
      student: GraduationCap,
      visitor: UserCircle,
      event: Calendar,
      access: Shield,
      custom: FileText,
      builtin: FileText
    }
    return icons[category] || FileText
  }
  
  return (
    <div className="h-full flex flex-col bg-dark-400">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-gray-800 bg-dark-300">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center">
            <FileText className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">IDCraftOS</h1>
            <p className="text-sm text-gray-400">ID Badge Design Suite</p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            icon={Upload}
            onClick={handleImport}
            loading={isImporting}
          >
            Import
          </Button>
          <Button
            variant="primary"
            icon={Plus}
            onClick={() => setIsCreateModalOpen(true)}
          >
            New Template
          </Button>
          <Button
            variant="ghost"
            icon={Settings}
            onClick={() => navigate('/settings')}
          >
            Settings
          </Button>
        </div>
      </header>
      
      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 bg-dark-300 border-r border-gray-800 p-4 overflow-y-auto">
          <h2 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
            Categories
          </h2>
          <nav className="space-y-1">
            {TEMPLATE_CATEGORIES.map((category) => {
              const Icon = getCategoryIcon(category.id)
              const count = category.id === 'all' 
                ? templates.length 
                : templates.filter(t => 
                    category.id === 'builtin' 
                      ? t.is_builtin 
                      : t.category === category.id
                  ).length
              
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-sm transition-colors ${
                    selectedCategory === category.id
                      ? 'bg-primary-600 text-white'
                      : 'text-gray-400 hover:bg-dark-200 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    {category.name}
                  </div>
                  <span className={`text-xs ${
                    selectedCategory === category.id ? 'text-primary-200' : 'text-gray-600'
                  }`}>
                    {count}
                  </span>
                </button>
              )
            })}
          </nav>
        </aside>
        
        {/* Template Grid */}
        <main className="flex-1 p-6 overflow-y-auto">
          {/* Search Bar */}
          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500" />
              <input
                type="text"
                placeholder="Search templates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-dark-100 border border-gray-700 rounded-md text-white placeholder-gray-500 focus:outline-none focus:border-primary-500"
              />
            </div>
          </div>
          
          {/* Templates Grid */}
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin h-8 w-8 border-2 border-primary-500 border-t-transparent rounded-full" />
            </div>
          ) : filteredTemplates.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-gray-500">
              <FileText className="h-16 w-16 mb-4 opacity-50" />
              <p className="text-lg">No templates found</p>
              <p className="text-sm">Create a new template to get started</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {filteredTemplates.map((template) => (
                <div
                  key={template.id}
                  className="group bg-dark-100 rounded-lg border border-gray-800 overflow-hidden hover:border-primary-500 transition-colors"
                >
                  {/* Thumbnail */}
                  <div 
                    className="aspect-[86/54] bg-dark-200 relative cursor-pointer"
                    onClick={() => navigate(`/designer/${template.id}`)}
                  >
                    {template.thumbnail ? (
                      <img
                        src={`data:image/png;base64,${template.thumbnail}`}
                        alt={template.name}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <FileText className="h-12 w-12 text-gray-600" />
                      </div>
                    )}
                    
                    {/* Overlay on hover */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          navigate(`/designer/${template.id}`)
                        }}
                        className="p-2 bg-primary-600 rounded-md text-white hover:bg-primary-500"
                        title="Edit"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          navigate(`/data-entry/${template.id}`)
                        }}
                        className="p-2 bg-dark-100 rounded-md text-white hover:bg-dark-200"
                        title="Create Card"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </div>
                    
                    {/* Built-in badge */}
                    {template.is_builtin && (
                      <div className="absolute top-2 left-2 px-2 py-0.5 bg-primary-600 text-white text-xs rounded">
                        Built-in
                      </div>
                    )}
                  </div>
                  
                  {/* Info */}
                  <div className="p-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-medium text-white truncate">
                          {template.name}
                        </h3>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {template.width_mm}×{template.height_mm}mm • {template.orientation}
                        </p>
                      </div>
                      
                      <Dropdown
                        trigger={
                          <button className="p-1 text-gray-500 hover:text-white">
                            <MoreVertical className="h-4 w-4" />
                          </button>
                        }
                        align="right"
                      >
                        <Dropdown.Item
                          icon={Edit}
                          onClick={() => navigate(`/designer/${template.id}`)}
                        >
                          Edit
                        </Dropdown.Item>
                        <Dropdown.Item
                          icon={Eye}
                          onClick={() => navigate(`/data-entry/${template.id}`)}
                        >
                          Create Card
                        </Dropdown.Item>
                        <Dropdown.Item
                          icon={Download}
                          onClick={() => exportTemplate(template.id)}
                        >
                          Export
                        </Dropdown.Item>
                        {!template.is_locked && (
                          <>
                            <Dropdown.Divider />
                            <Dropdown.Item
                              icon={Trash2}
                              danger
                              onClick={() => setTemplateToDelete(template)}
                            >
                              Delete
                            </Dropdown.Item>
                          </>
                        )}
                      </Dropdown>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
      
      {/* Create Template Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Template"
        footer={
          <>
            <Button variant="secondary" onClick={() => setIsCreateModalOpen(false)}>
              Cancel
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-gray-400">Choose a card size to start with:</p>
          
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => handleCreateTemplate('cr80')}
              className="p-4 bg-dark-200 border border-gray-700 rounded-lg hover:border-primary-500 transition-colors text-left"
            >
              <h3 className="font-medium text-white">CR80 Standard</h3>
              <p className="text-sm text-gray-500 mt-1">86 × 54 mm</p>
              <p className="text-xs text-gray-600 mt-2">Most common credit card size</p>
            </button>
            
            <button
              onClick={() => handleCreateTemplate('cr79')}
              className="p-4 bg-dark-200 border border-gray-700 rounded-lg hover:border-primary-500 transition-colors text-left"
            >
              <h3 className="font-medium text-white">CR79 Adhesive</h3>
              <p className="text-sm text-gray-500 mt-1">84 × 52 mm</p>
              <p className="text-xs text-gray-600 mt-2">For adhesive-back cards</p>
            </button>
            
            <button
              onClick={() => handleCreateTemplate('cr100')}
              className="p-4 bg-dark-200 border border-gray-700 rounded-lg hover:border-primary-500 transition-colors text-left"
            >
              <h3 className="font-medium text-white">CR100 Military</h3>
              <p className="text-sm text-gray-500 mt-1">98.5 × 67 mm</p>
              <p className="text-xs text-gray-600 mt-2">Large format military/government</p>
            </button>
            
            <button
              onClick={() => handleCreateTemplate('custom')}
              className="p-4 bg-dark-200 border border-gray-700 rounded-lg hover:border-primary-500 transition-colors text-left"
            >
              <h3 className="font-medium text-white">Custom Size</h3>
              <p className="text-sm text-gray-500 mt-1">User defined</p>
              <p className="text-xs text-gray-600 mt-2">Define your own dimensions</p>
            </button>
          </div>
        </div>
      </Modal>
      
      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!templateToDelete}
        onClose={() => setTemplateToDelete(null)}
        title="Delete Template"
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setTemplateToDelete(null)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Delete
            </Button>
          </>
        }
      >
        <p className="text-gray-300">
          Are you sure you want to delete <strong>{templateToDelete?.name}</strong>?
          This action cannot be undone.
        </p>
      </Modal>
    </div>
  )
}

export default Dashboard
