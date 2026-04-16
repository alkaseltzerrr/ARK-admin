import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import DashboardPage from './pages/DashboardPage'
import LoginPage from './pages/LoginPage'
import ManageMaterialsPage from './pages/ManageMaterialsPage'
import ManageThesisPage from './pages/ManageThesisPage'
import NotFoundPage from './pages/NotFoundPage'
import UploadMaterialsPage from './pages/UploadMaterialsPage'
import UploadThesisPage from './pages/UploadThesisPage'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/thesis/upload" element={<UploadThesisPage />} />
        <Route path="/materials/upload" element={<UploadMaterialsPage />} />
        <Route path="/materials/manage" element={<ManageMaterialsPage />} />
        <Route path="/thesis/manage" element={<ManageThesisPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
