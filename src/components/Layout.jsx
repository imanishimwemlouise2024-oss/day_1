import { useLocation } from 'react-router-dom'
import Sidebar from './Sidebar.jsx'
import { useAuth } from '../context/AuthContext.jsx'

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/cars': 'Cars',
  '/slots': 'Parking Slot',
  '/records': 'Parking Record',
  '/payments': 'Payment',
  '/reports': 'Reports',
}

export default function Layout({ children }) {
  const { user } = useAuth()
  const location = useLocation()
  const title = pageTitles[location.pathname] || 'PSSMS'

  return (
    <div className="flex min-h-screen bg-gray-950">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 bg-gray-900 border-b border-gray-800 flex items-center justify-between px-6 sticky top-0 z-10">
          <h2 className="text-white font-semibold text-lg">{title}</h2>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
              {user?.username?.[0]?.toUpperCase() || 'U'}
            </div>
            <span className="text-gray-300 text-sm">{user?.username}</span>
          </div>
        </header>
        {/* Page content */}
        <main className="flex-1 p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
