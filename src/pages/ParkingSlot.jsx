import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import Toast from '../components/Toast.jsx'

export default function ParkingSlot() {
  const [slots, setSlots] = useState([])
  const [form, setForm] = useState({ SlotStatus: 'Available' })
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)

  const showToast = (message, type = 'success') => setToast({ message, type })

  const fetchSlots = useCallback(async () => {
    try {
      const res = await axios.get('/slots', { withCredentials: true })
      setSlots(res.data || [])
    } catch {
      showToast('Failed to load slots', 'error')
    }
  }, [])

  useEffect(() => { fetchSlots() }, [fetchSlots])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await axios.post('/slots', form, { withCredentials: true })
      showToast(`Slot #${res.data.SlotNumber} added successfully`)
      fetchSlots()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add slot', 'error')
    } finally {
      setLoading(false)
    }
  }

  const available = slots.filter(s => s.SlotStatus === 'Available').length
  const occupied = slots.filter(s => s.SlotStatus === 'Occupied').length

  return (
    <div className="space-y-6">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-gray-900 rounded-2xl border border-gray-700 p-4 text-center">
          <div className="text-2xl font-bold text-white">{slots.length}</div>
          <div className="text-gray-400 text-sm mt-1">Total Slots</div>
        </div>
        <div className="bg-gray-900 rounded-2xl border border-green-700/40 p-4 text-center">
          <div className="text-2xl font-bold text-green-400">{available}</div>
          <div className="text-gray-400 text-sm mt-1">Available</div>
        </div>
        <div className="bg-gray-900 rounded-2xl border border-red-700/40 p-4 text-center">
          <div className="text-2xl font-bold text-red-400">{occupied}</div>
          <div className="text-gray-400 text-sm mt-1">Occupied</div>
        </div>
      </div>

      {/* Form */}
      <div className="bg-gray-900 rounded-2xl border border-gray-700 p-6">
        <h3 className="text-white font-semibold text-lg mb-5">Add New Parking Slot</h3>
        <form onSubmit={handleSubmit} className="flex items-end gap-4">
          <div className="flex-1 max-w-xs">
            <label className="block text-gray-400 text-sm font-medium mb-2">Initial Status</label>
            <select
              value={form.SlotStatus}
              onChange={e => setForm({ SlotStatus: e.target.value })}
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
            >
              <option value="Available">Available</option>
              <option value="Occupied">Occupied</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white font-semibold px-6 py-2.5 rounded-xl transition"
          >
            {loading ? 'Adding...' : 'Add Slot'}
          </button>
        </form>
      </div>

      {/* Table */}
      <div className="bg-gray-900 rounded-2xl border border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-800">
          <h3 className="text-white font-semibold text-lg">All Parking Slots ({slots.length})</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-800/50">
                <th className="text-left text-gray-400 font-medium px-6 py-3">Slot Number</th>
                <th className="text-left text-gray-400 font-medium px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {slots.length === 0 ? (
                <tr>
                  <td colSpan={2} className="text-center text-gray-500 py-10">No slots added yet</td>
                </tr>
              ) : (
                slots.map((slot, i) => (
                  <tr key={slot.SlotNumber} className={`border-t border-gray-800 hover:bg-gray-800/40 transition ${i % 2 === 0 ? '' : 'bg-gray-800/20'}`}>
                    <td className="px-6 py-3 text-white font-medium">Slot #{slot.SlotNumber}</td>
                    <td className="px-6 py-3">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                        slot.SlotStatus === 'Available'
                          ? 'bg-green-900/40 text-green-400 border border-green-700/40'
                          : 'bg-red-900/40 text-red-400 border border-red-700/40'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${slot.SlotStatus === 'Available' ? 'bg-green-400' : 'bg-red-400'}`}></span>
                        {slot.SlotStatus}
                      </span>
                    </td>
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
