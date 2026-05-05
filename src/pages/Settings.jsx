import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ChevronLeft, Monitor, Palette, Grid3X3, Save, FileText,
  Printer, Database, Info
} from 'lucide-react'
import useSettingsStore from '../stores/settingsStore'
import Button from '../components/common/Button'

const Settings = () => {
  const navigate = useNavigate()
  const settings = useSettingsStore()
  
  const [activeTab, setActiveTab] = useState('general')
  const [localSettings, setLocalSettings] = useState({})
  const [isSaving, setIsSaving] = useState(false)
  
  useEffect(() => {
    setLocalSettings({
      theme: settings.theme,
      defaultCardSize: settings.defaultCardSize,
      defaultOrientation: settings.defaultOrientation,
      defaultDpi: settings.defaultDpi,
      defaultBleed: settings.defaultBleed,
      defaultShowGrid: settings.defaultShowGrid,
      defaultSnapToGrid: settings.defaultSnapToGrid,
      defaultGridSize: settings.defaultGridSize,
      autosaveEnabled: settings.autosaveEnabled,
      autosaveInterval: settings.autosaveInterval
    })
  }, [settings])
  
  const handleSave = async () => {
    setIsSaving(true)
    
    // Save each setting
    for (const [key, value] of Object.entries(localSettings)) {
      await settings.saveSetting(key, value)
    }
    
    setIsSaving(false)
  }
  
  const updateLocalSetting = (key, value) => {
    setLocalSettings((prev) => ({ ...prev, [key]: value }))
  }
  
  const renderGeneralSettings = () => (
    <div className="space-y-6">
      <div className="panel">
        <div className="panel-header">
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4" />
            Appearance
          </div>
        </div>
        <div className="panel-content space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Theme
            </label>
            <select
              value={localSettings.theme}
              onChange={(e) => updateLocalSetting('theme', e.target.value)}
              className="w-full px-3 py-2 bg-dark-100 border border-gray-700 rounded-md text-white"
            >
              <option value="dark">Dark</option>
              <option value="light">Light</option>
              <option value="system">System</option>
            </select>
          </div>
        </div>
      </div>
      
      <div className="panel">
        <div className="panel-header">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4" />
            Autosave
          </div>
        </div>
        <div className="panel-content space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm text-gray-300">Enable Autosave</label>
            <input
              type="checkbox"
              checked={localSettings.autosaveEnabled}
              onChange={(e) => updateLocalSetting('autosaveEnabled', e.target.checked)}
              className="w-4 h-4 rounded border-gray-600 text-primary-600"
            />
          </div>
          
          {localSettings.autosaveEnabled && (
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Autosave Interval (seconds)
              </label>
              <input
                type="number"
                value={(localSettings.autosaveInterval || 30000) / 1000}
                onChange={(e) => updateLocalSetting('autosaveInterval', parseInt(e.target.value) * 1000)}
                className="w-full px-3 py-2 bg-dark-100 border border-gray-700 rounded-md text-white"
                min="10"
                max="300"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
  
  const renderDefaultSettings = () => (
    <div className="space-y-6">
      <div className="panel">
        <div className="panel-header">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Default Card Settings
          </div>
        </div>
        <div className="panel-content space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Default Card Size
            </label>
            <select
              value={localSettings.defaultCardSize}
              onChange={(e) => updateLocalSetting('defaultCardSize', e.target.value)}
              className="w-full px-3 py-2 bg-dark-100 border border-gray-700 rounded-md text-white"
            >
              <option value="cr80">CR80 (Standard) - 86×54mm</option>
              <option value="cr79">CR79 (Adhesive) - 84×52mm</option>
              <option value="cr100">CR100 (Military) - 98.5×67mm</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Default Orientation
            </label>
            <select
              value={localSettings.defaultOrientation}
              onChange={(e) => updateLocalSetting('defaultOrientation', e.target.value)}
              className="w-full px-3 py-2 bg-dark-100 border border-gray-700 rounded-md text-white"
            >
              <option value="portrait">Portrait</option>
              <option value="landscape">Landscape</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Default DPI
            </label>
            <select
              value={localSettings.defaultDpi}
              onChange={(e) => updateLocalSetting('defaultDpi', parseInt(e.target.value))}
              className="w-full px-3 py-2 bg-dark-100 border border-gray-700 rounded-md text-white"
            >
              <option value={150}>150 DPI</option>
              <option value={200}>200 DPI</option>
              <option value={300}>300 DPI</option>
              <option value={600}>600 DPI</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Default Bleed (mm)
            </label>
            <input
              type="number"
              value={localSettings.defaultBleed}
              onChange={(e) => updateLocalSetting('defaultBleed', parseFloat(e.target.value))}
              className="w-full px-3 py-2 bg-dark-100 border border-gray-700 rounded-md text-white"
              step="0.5"
              min="0"
              max="10"
            />
          </div>
        </div>
      </div>
      
      <div className="panel">
        <div className="panel-header">
          <div className="flex items-center gap-2">
            <Grid3X3 className="h-4 w-4" />
            Default Canvas Settings
          </div>
        </div>
        <div className="panel-content space-y-4">
          <div className="flex items-center justify-between">
            <label className="text-sm text-gray-300">Show Grid by Default</label>
            <input
              type="checkbox"
              checked={localSettings.defaultShowGrid}
              onChange={(e) => updateLocalSetting('defaultShowGrid', e.target.checked)}
              className="w-4 h-4 rounded border-gray-600 text-primary-600"
            />
          </div>
          
          <div className="flex items-center justify-between">
            <label className="text-sm text-gray-300">Snap to Grid by Default</label>
            <input
              type="checkbox"
              checked={localSettings.defaultSnapToGrid}
              onChange={(e) => updateLocalSetting('defaultSnapToGrid', e.target.checked)}
              className="w-4 h-4 rounded border-gray-600 text-primary-600"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Default Grid Size (mm)
            </label>
            <select
              value={localSettings.defaultGridSize}
              onChange={(e) => updateLocalSetting('defaultGridSize', parseFloat(e.target.value))}
              className="w-full px-3 py-2 bg-dark-100 border border-gray-700 rounded-md text-white"
            >
              <option value={0.5}>0.5 mm</option>
              <option value={1}>1 mm</option>
              <option value={2}>2 mm</option>
              <option value={5}>5 mm</option>
              <option value={10}>10 mm</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  )
  
  const renderAboutSettings = () => (
    <div className="space-y-6">
      <div className="panel">
        <div className="panel-header">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4" />
            About IDCraftOS
          </div>
        </div>
        <div className="panel-content space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-primary-600 rounded-lg flex items-center justify-center">
              <FileText className="h-8 w-8 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white">IDCraftOS</h3>
              <p className="text-sm text-gray-400">Version 1.0.0</p>
              <p className="text-sm text-gray-500 mt-1">
                OpenSource ID Badge Design and Print Suite
              </p>
            </div>
          </div>
          
          <div className="border-t border-gray-800 pt-4">
            <h4 className="text-sm font-medium text-gray-300 mb-2">Features</h4>
            <ul className="text-sm text-gray-400 space-y-1 list-disc list-inside">
              <li>CR80, CR79, CR100 card sizes</li>
              <li>Front and back card design</li>
              <li>Placeholder-based templates</li>
              <li>Barcode and QR code support</li>
              <li>Print preview with bleed area</li>
              <li>Visual chip and magstripe indicators</li>
              <li>Template import/export</li>
            </ul>
          </div>
          
          <div className="border-t border-gray-800 pt-4">
            <h4 className="text-sm font-medium text-gray-300 mb-2">Database Location</h4>
            <p className="text-xs text-gray-500 font-mono bg-dark-200 p-2 rounded">
              User Data Folder/idcraft.db
            </p>
            <p className="text-xs text-gray-500 mt-2">
              The database file contains all your templates and records. 
              You can back it up or move it to another computer.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
  
  const tabs = [
    { id: 'general', name: 'General', icon: Monitor },
    { id: 'defaults', name: 'Defaults', icon: FileText },
    { id: 'about', name: 'About', icon: Info }
  ]
  
  return (
    <div className="h-full flex flex-col bg-dark-400">
      {/* Header */}
      <header className="h-14 bg-dark-300 border-b border-gray-800 flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="p-2 text-gray-400 hover:text-white hover:bg-dark-200 rounded-md transition-colors"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          
          <h1 className="text-lg font-semibold text-white">Settings</h1>
        </div>
        
        <Button
          variant="primary"
          size="sm"
          icon={Save}
          onClick={handleSave}
          loading={isSaving}
        >
          Save Changes
        </Button>
      </header>
      
      {/* Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 bg-dark-300 border-r border-gray-800 p-4">
          <nav className="space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-400 hover:bg-dark-200 hover:text-white'
                }`}
              >
                <tab.icon className="h-4 w-4" />
                {tab.name}
              </button>
            ))}
          </nav>
        </aside>
        
        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-2xl">
            {activeTab === 'general' && renderGeneralSettings()}
            {activeTab === 'defaults' && renderDefaultSettings()}
            {activeTab === 'about' && renderAboutSettings()}
          </div>
        </main>
      </div>
    </div>
  )
}

export default Settings
