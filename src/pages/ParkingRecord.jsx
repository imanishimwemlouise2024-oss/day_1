import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import Toast from '../components/Toast.jsx'

function formatDateTime(dt) {
  if (!dt) return '—'
  return new Date(dt).toLocaleString()
}

function toLocalDatetimeValue(dt) {
  if (!dt) return ''
  const d = new Date(dt)
  const pad = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function ParkingRecord() {
  const [records, setRecords] = useState([])
  const [cars, setCars] = useState([])
  const [availableSlots, setAvailableSlots] = useState([])
  const [form, setForm] = useState({ PlateNumber: '', SlotNumber: '', EntryTime: '' })
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)

  // Edit modal
  const [editModal, setEditModal] = useState(false)
  const [editRecord, setEditRecord] = useState(null)
  const [editForm, setEditForm] = useState({ EntryTime: '', ExitTime: '' })

  // Delete modal
  const [deleteModal, setDeleteModal] = useState(false)
  const [deleteId, setDeleteId] = useState(null)

  const showToast = (message, type = 'success') => setToast({ message, type })

  const fetchAll = useCallback(async () => {
    try {
      const [recRes, carRes, slotRes] = await Promise.all([
        axios.get('/records', { withCredentials: true }),
        axios.get('/cars', { withCredentials: true }),
        axios.get('/slots', { withCredentials: true }),
      ])
      setRecords(recRes.data || [])
      setCars(carRes.data || [])
      setAvailableSlots((slotRes.data || []).filter(s => s.SlotStatus === 'Available'))
    } catch {
      showToast('Failed to load data', 'error')
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await axios.post('/records', form, { withCredentials: true })
      showToast('Parking record created')
      setForm({ PlateNumber: '', SlotNumber: '', EntryTime: '' })
      fetchAll()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create record', 'error')
    } finally {
      setLoading(false)
    }
  }

  const openEdit = (record) => {
    setEditRecord(record)
    setEditForm({
      EntryTime: toLocalDatetimeValue(record.EntryTime),
      ExitTime: toLocalDatetimeValue(record.ExitTime),
    })
    setEditModal(true)
  }

  const handleEdit = async (e) => {
    e.preventDefault()
    try {
      await axios.put(`/records/${editRecord.RecordID}`, editForm, { withCredentials: true })
      showToast('Record updated successfully')
      setEditModal(false)
      fetchAll()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update record', 'error')
    }
  }

  const openDelete = (id) => {
    setDeleteId(id)
    setDeleteModal(true)
  }

  const handleDelete = async () => {
    try {
      await axios.delete(`/records/${deleteId}`, { withCredentials: true })
      showToast('Record deleted')
      setDeleteModal(false)
      fetchAll()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete record', 'error')
    }
  }

  return (
    <div className="space-y-6">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Form */}
      <div className="bg-gray-900 rounded-2xl border border-gray-700 p-6">
        <h3 className="text-white font-semibold text-lg mb-5">Add Parking Record</h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-gray-400 text-sm font-medium mb-2">Plate Number</label>
            <select
              value={form.PlateNumber}
              onChange={e => setForm({ ...form, PlateNumber: e.target.value })}
              required
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
            >
              <option value="">Select car...</option>
              {cars.map(c => (
                <option key={c.PlateNumber} value={c.PlateNumber}>{c.PlateNumber} — {c.DriverName}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-gray-400 text-sm font-medium mb-2">Slot Number</label>
            <select
              value={form.SlotNumber}
              onChange={e => setForm({ ...form, SlotNumber: e.target.value })}
              required
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
            >
              <option value="">Select slot...</option>
              {availableSlots.map(s => (
                <option key={s.SlotNumber} value={s.SlotNumber}>Slot #{s.SlotNumber}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-gray-400 text-sm font-medium mb-2">Entry Time</label>
            <input
              type="datetime-local"
              value={form.EntryTime}
              onChange={e => setForm({ ...form, EntryTime: e.target.value })}
              required
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white font-semibold px-6 py-2.5 rounded-xl transition"
            >
              {loading ? 'Adding...' : 'Add Record'}
            </button>
          </div>
        </form>
      </div>

      {/* Table */}
      <div className="bg-gray-900 rounded-2xl border border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-800">
          <h3 className="text-white font-semibold text-lg">All Parking Records ({records.length})</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-800/50">
                <th className="text-left text-gray-400 font-medium px-4 py-3">ID</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Plate</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Driver</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Slot</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Entry Time</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Exit Time</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Duration (h)</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr><td colSpan={8} className="text-center text-gray-500 py-10">No records found</td></tr>
              ) : (
                records.map((r, i) => (
                  <tr key={r.RecordID} className={`border-t border-gray-800 hover:bg-gray-800/40 transition ${i % 2 === 0 ? '' : 'bg-gray-800/20'}`}>
                    <td className="px-4 py-3 text-gray-400">#{r.RecordID}</td>
                    <td className="px-4 py-3 text-white font-mono font-medium">{r.PlateNumber}</td>
                    <td className="px-4 py-3 text-gray-300">{r.DriverName}</td>
                    <td className="px-4 py-3 text-gray-300">#{r.SlotNumber}</td>
                    <td className="px-4 py-3 text-gray-300">{formatDateTime(r.EntryTime)}</td>
                    <td className="px-4 py-3 text-gray-300">{r.ExitTime ? formatDateTime(r.ExitTime) : <span className="text-yellow-500">Active</span>}</td>
                    <td className="px-4 py-3 text-gray-300">{r.Duration != null ? parseFloat(r.Duration).toFixed(2) : '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => openEdit(r)}
                          className="px-3 py-1 bg-blue-600/20 hover:bg-blue-600/40 text-blue-400 rounded-lg text-xs font-medium transition"
                        >Edit</button>
                        <button
                          onClick={() => openDelete(r.RecordID)}
                          className="px-3 py-1 bg-red-600/20 hover:bg-red-600/40 text-red-400 rounded-lg text-xs font-medium transition"
                        >Delete</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl border border-gray-700 p-6 w-full max-w-md shadow-2xl">
            <h3 className="text-white font-semibold text-lg mb-5">Edit Record #{editRecord?.RecordID}</h3>
            <form onSubmit={handleEdit} className="space-y-4">
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Entry Time</label>
                <input
                  type="datetime-local"
                  value={editForm.EntryTime}
                  onChange={e => setEditForm({ ...editForm, EntryTime: e.target.value })}
                  required
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                />
              </div>
              <div>
                <label className="block text-gray-400 text-sm font-medium mb-2">Exit Time <span className="text-gray-500">(sets slot Available & calculates duration)</span></label>
                <input
                  type="datetime-local"
                  value={editForm.ExitTime}
                  onChange={e => setEditForm({ ...editForm, ExitTime: e.target.value })}
                  className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditModal(false)}
                  className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 font-medium py-2.5 rounded-xl transition"
                >Cancel</button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-semibold py-2.5 rounded-xl transition"
                >Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl border border-gray-700 p-6 w-full max-w-sm shadow-2xl">
            <div className="text-center">
              <div className="text-4xl mb-4">🗑️</div>
              <h3 className="text-white font-semibold text-lg mb-2">Delete Record</h3>
              <p className="text-gray-400 text-sm mb-6">Are you sure you want to delete record #{deleteId}? This will also free the parking slot.</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setDeleteModal(false)}
                  className="flex-1 bg-gray-800 hover:bg-gray-700 text-gray-300 font-medium py-2.5 rounded-xl transition"
                >Cancel</button>
                <button
                  onClick={handleDelete}
                  className="flex-1 bg-red-600 hover:bg-red-500 text-white font-semibold py-2.5 rounded-xl transition"
                >Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
