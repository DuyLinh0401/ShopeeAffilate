import { useState } from 'react'
import UserPage from './components/user/UserPage.jsx'
import AdminPage from './components/admin/AdminPage.jsx'
import './App.css'

function App() {
  const [isAdminMode, setIsAdminMode] = useState(false)

  return (
    <div className="app-container">
      {/* Nút chuyển đổi ở góc dưới phải */}
      <button
        onClick={() => setIsAdminMode(!isAdminMode)}
        className="mode-toggle-btn"
        style={{
          position: 'fixed',
          bottom: '20px',
          right: '20px',
          padding: '12px 24px',
          background: isAdminMode ? '#f97316' : '#2563eb',
          color: 'white',
          border: 'none',
          borderRadius: '50px',
          cursor: 'pointer',
          fontWeight: '600',
          fontSize: '14px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
          zIndex: 1000,
          transition: 'all 0.3s'
        }}
      >
        {isAdminMode ? '👤 Chế độ User' : '🔐 Chế độ Admin'}
      </button>

      {/* Render trang tương ứng */}
      {isAdminMode ? <AdminPage /> : <UserPage />}
    </div>
  )
}

export default App