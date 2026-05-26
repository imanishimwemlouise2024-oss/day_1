import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Cars from './pages/Cars.jsx'
import ParkingSlot from './pages/ParkingSlot.jsx'
import ParkingRecord from './pages/ParkingRecord.jsx'
import Payment from './pages/Payment.jsx'
import Reports from './pages/Reports.jsx'
import Layout from './components/Layout.jsx'

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="text-white text-xl">Loading...</div>
    </div>
  )
  if (!user) return <Navigate to="/login" replace />
  return <Layout>{children}</Layout>
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/cars" element={<ProtectedRoute><Cars /></ProtectedRoute>} />
      <Route path="/slots" element={<ProtectedRoute><ParkingSlot /></ProtectedRoute>} />
      <Route path="/records" element={<ProtectedRoute><ParkingRecord /></ProtectedRoute>} />
      <Route path="/payments" element={<ProtectedRoute><Payment /></ProtectedRoute>} />
      <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
    </Routes>
  )
}
