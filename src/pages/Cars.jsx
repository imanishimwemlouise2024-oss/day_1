import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import Toast from '../components/Toast.jsx'

export default function Cars() {
  const [cars, setCars] = useState([])
  const [form, setForm] = useState({ PlateNumber: '', DriverName: '', PhoneNumber: '' })
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)

  const showToast = (message, type = 'success') => setToast({ message, type })

  const fetchCars = useCallback(async () => {
    try {
      const res = await axios.get('/cars', { withCredentials: true })
      setCars(res.data || [])
    } catch (err) {
      showToast('Failed to load cars', 'error')
    }
  }, [])

  useEffect(() => { fetchCars() }, [fetchCars])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await axios.post('/cars', form, { withCredentials: true })
      showToast('Car added successfully')
      setForm({ PlateNumber: '', DriverName: '', PhoneNumber: '' })
      fetchCars()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add car', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Form */}
      <div className="bg-gray-900 rounded-2xl border border-gray-700 p-6">
        <h3 className="text-white font-semibold text-lg mb-5">Add New Car</h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-gray-400 text-sm font-medium mb-2">Plate Number</label>
            <input
              type="text"
              value={form.PlateNumber}
              onChange={e => setForm({ ...form, PlateNumber: e.target.value.toUpperCase() })}
              placeholder="e.g. RAB 123A"
              required
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
            />
          </div>
          <div>
            <label className="block text-gray-400 text-sm font-medium mb-2">Driver Name</label>
            <input
              type="text"
              value={form.DriverName}
              onChange={e => setForm({ ...form, DriverName: e.target.value })}
              placeholder="Full name"
              required
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
            />
          </div>
          <div>
            <label className="block text-gray-400 text-sm font-medium mb-2">Phone Number</label>
            <input
              type="text"
              value={form.PhoneNumber}
              onChange={e => setForm({ ...form, PhoneNumber: e.target.value })}
              placeholder="e.g. 0788000000"
              required
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
            />
          </div>
          <div className="md:col-span-3 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white font-semibold px-6 py-2.5 rounded-xl transition"
            >
              {loading ? 'Adding...' : 'Add Car'}
            </button>
          </div>
        </form>
      </div>

      {/* Table */}
      <div className="bg-gray-900 rounded-2xl border border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-800">
          <h3 className="text-white font-semibold text-lg">All Cars ({cars.length})</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-800/50">
                <th className="text-left text-gray-400 font-medium px-6 py-3">#</th>
                <th className="text-left text-gray-400 font-medium px-6 py-3">Plate Number</th>
                <th className="text-left text-gray-400 font-medium px-6 py-3">Driver Name</th>
                <th className="text-left text-gray-400 font-medium px-6 py-3">Phone Number</th>
              </tr>
            </thead>
            <tbody>
              {cars.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center text-gray-500 py-10">No cars registered yet</td>
                </tr>
              ) : (
                cars.map((car, i) => (
                  <tr key={car.PlateNumber} className={`border-t border-gray-800 hover:bg-gray-800/40 transition ${i % 2 === 0 ? '' : 'bg-gray-800/20'}`}>
                    <td className="px-6 py-3 text-gray-400">{i + 1}</td>
                    <td className="px-6 py-3 text-white font-mono font-medium">{car.PlateNumber}</td>
                    <td className="px-6 py-3 text-gray-300">{car.DriverName}</td>
                    <td className="px-6 py-3 text-gray-300">{car.PhoneNumber}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
