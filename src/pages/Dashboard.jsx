import { useState, useEffect } from 'react'
import axios from 'axios'

function StatCard({ label, value, icon, color }) {
  const colors = {
    blue: 'bg-blue-600/20 border-blue-600/30 text-blue-400',
    green: 'bg-green-600/20 border-green-600/30 text-green-400',
    red: 'bg-red-600/20 border-red-600/30 text-red-400',
    yellow: 'bg-yellow-600/20 border-yellow-600/30 text-yellow-400',
    purple: 'bg-purple-600/20 border-purple-600/30 text-purple-400',
  }
  return (
    <div className={`rounded-2xl border p-6 ${colors[color]}`}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-2xl">{icon}</span>
      </div>
      <div className="text-3xl font-bold text-white mb-1">{value}</div>
      <div className="text-sm opacity-80">{label}</div>
    </div>
  )
}

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalCars: 0,
    totalSlots: 0,
    availableSlots: 0,
    occupiedSlots: 0,
    totalPayments: 0,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [carsRes, slotsRes, paymentsRes] = await Promise.all([
          axios.get('/cars', { withCredentials: true }),
          axios.get('/slots', { withCredentials: true }),
          axios.get('/payments', { withCredentials: true }),
        ])
        const slots = slotsRes.data || []
        const payments = paymentsRes.data || []
        const totalPaymentsAmount = payments.reduce((sum, p) => sum + parseFloat(p.AmountPaid || 0), 0)
        setStats({
          totalCars: carsRes.data?.length || 0,
          totalSlots: slots.length,
          availableSlots: slots.filter(s => s.SlotStatus === 'Available').length,
          occupiedSlots: slots.filter(s => s.SlotStatus === 'Occupied').length,
          totalPayments: totalPaymentsAmount,
        })
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchStats()
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="text-gray-400 text-lg">Loading stats...</div>
    </div>
  )

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-white text-2xl font-bold">Overview</h2>
        <p className="text-gray-400 text-sm mt-1">Welcome to the Parking Space Sales Management System</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatCard label="Total Cars" value={stats.totalCars} icon="🚗" color="blue" />
        <StatCard label="Total Slots" value={stats.totalSlots} icon="🅿️" color="purple" />
        <StatCard label="Available Slots" value={stats.availableSlots} icon="✅" color="green" />
        <StatCard label="Occupied Slots" value={stats.occupiedSlots} icon="🔴" color="red" />
        <StatCard label="Total Revenue" value={`${stats.totalPayments.toLocaleString()} Rwf`} icon="💰" color="yellow" />
      </div>

      <div className="mt-8 bg-gray-900 rounded-2xl border border-gray-800 p-6">
        <h3 className="text-white font-semibold text-lg mb-4">Quick Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="flex justify-between py-3 border-b border-gray-800">
            <span className="text-gray-400">Slot Occupancy Rate</span>
            <span className="text-white font-medium">
              {stats.totalSlots > 0 ? Math.round((stats.occupiedSlots / stats.totalSlots) * 100) : 0}%
            </span>
          </div>
          <div className="flex justify-between py-3 border-b border-gray-800">
            <span className="text-gray-400">Available Slots</span>
            <span className="text-green-400 font-medium">{stats.availableSlots} free</span>
          </div>
          <div className="flex justify-between py-3 border-b border-gray-800">
            <span className="text-gray-400">Registered Cars</span>
            <span className="text-white font-medium">{stats.totalCars}</span>
          </div>
          <div className="flex justify-between py-3 border-b border-gray-800">
            <span className="text-gray-400">Total Revenue</span>
            <span className="text-yellow-400 font-medium">{stats.totalPayments.toLocaleString()} Rwf</span>
          </div>
        </div>
      </div>
    </div>
  )
}
