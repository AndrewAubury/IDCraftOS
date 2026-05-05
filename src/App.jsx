import { Routes, Route, Navigate } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import Designer from './pages/Designer'
import DataEntry from './pages/DataEntry'
import PrintPreview from './pages/PrintPreview'
import Settings from './pages/Settings'

function App() {
  return (
    <div className="h-screen w-screen bg-dark-400 flex flex-col overflow-hidden">
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/designer/:templateId?" element={<Designer />} />
        <Route path="/data-entry/:templateId" element={<DataEntry />} />
        <Route path="/print-preview/:recordId" element={<PrintPreview />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  )
}

export default App
