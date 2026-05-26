import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import Toast from '../components/Toast.jsx'

function formatDateTime(dt) {
  if (!dt) return '—'
  return new Date(dt).toLocaleString()
}

export default function Payment() {
  const [payments, setPayments] = useState([])
  const [unpaidRecords, setUnpaidRecords] = useState([])
  const [selectedRecord, setSelectedRecord] = useState(null)
  const [loading, setLoading] = useState(false)
  const [toast, setToast] = useState(null)

  const showToast = (message, type = 'success') => setToast({ message, type })

  const fetchAll = useCallback(async () => {
    try {
      const [payRes, recRes] = await Promise.all([
        axios.get('/payments', { withCredentials: true }),
        axios.get('/records', { withCredentials: true }),
      ])
      const allPayments = payRes.data || []
      const allRecords = recRes.data || []
      const paidIds = new Set(allPayments.map(p => p.RecordID))
      // Only records with ExitTime and Duration set, not yet paid
      const unpaid = allRecords.filter(r => r.ExitTime && r.Duration != null && !paidIds.has(r.RecordID))
      setPayments(allPayments)
      setUnpaidRecords(unpaid)
    } catch {
      showToast('Failed to load data', 'error')
    }
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  const handleSelectRecord = (recordId) => {
    if (!recordId) { setSelectedRecord(null); return }
    const rec = unpaidRecords.find(r => r.RecordID === parseInt(recordId))
    setSelectedRecord(rec || null)
  }

  const calcAmount = (duration) => {
    if (!duration) return 500
    return Math.max(Math.ceil(parseFloat(duration)) * 500, 500)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!selectedRecord) return
    setLoading(true)
    try {
      const res = await axios.post('/payments', { RecordID: selectedRecord.RecordID }, { withCredentials: true })
      showToast(`Payment of ${res.data.AmountPaid?.toLocaleString()} Rwf recorded`)
      setSelectedRecord(null)
      fetchAll()
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to record payment', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Form */}
      <div className="bg-gray-900 rounded-2xl border border-gray-700 p-6">
        <h3 className="text-white font-semibold text-lg mb-5">Record Payment</h3>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-gray-400 text-sm font-medium mb-2">Select Record</label>
            <select
              onChange={e => handleSelectRecord(e.target.value)}
              value={selectedRecord?.RecordID || ''}
              required
              className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
            >
              <option value="">Select a completed record...</option>
              {unpaidRecords.map(r => (
                <option key={r.RecordID} value={r.RecordID}>
                  #{r.RecordID} — {r.PlateNumber} ({formatDateTime(r.EntryTime)})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-gray-400 text-sm font-medium mb-2">Amount to Pay (Rwf)</label>
            <input
              type="text"
              readOnly
              value={selectedRecord ? `${calcAmount(selectedRecord.Duration).toLocaleString()} Rwf` : '—'}
              className="w-full bg-gray-800/50 border border-gray-700 rounded-xl px-4 py-2.5 text-yellow-400 font-semibold cursor-not-allowed"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={loading || !selectedRecord}
              className="w-full bg-green-600 hover:bg-green-500 disabled:bg-gray-700 disabled:cursor-not-allowed text-white font-semibold px-6 py-2.5 rounded-xl transition"
            >
              {loading ? 'Processing...' : 'Record Payment'}
            </button>
          </div>
        </form>

        {selectedRecord && (
          <div className="mt-4 p-4 bg-gray-800/50 rounded-xl border border-gray-700 text-sm">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-gray-300">
              <div><span className="text-gray-500 block text-xs">Plate</span>{selectedRecord.PlateNumber}</div>
              <div><span className="text-gray-500 block text-xs">Driver</span>{selectedRecord.DriverName}</div>
              <div><span className="text-gray-500 block text-xs">Duration</span>{parseFloat(selectedRecord.Duration).toFixed(2)} hrs</div>
              <div><span className="text-gray-500 block text-xs">Amount</span><span className="text-yellow-400 font-semibold">{calcAmount(selectedRecord.Duration).toLocaleString()} Rwf</span></div>
            </div>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-gray-900 rounded-2xl border border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-800">
          <h3 className="text-white font-semibold text-lg">All Payments ({payments.length})</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-800/50">
                <th className="text-left text-gray-400 font-medium px-4 py-3">Pay ID</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Record ID</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Plate</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Driver</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Duration (h)</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Amount Paid</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Payment Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.length === 0 ? (
                <tr><td colSpan={7} className="text-center text-gray-500 py-10">No payments recorded yet</td></tr>
              ) : (
                payments.map((p, i) => (
                  <tr key={p.PaymentID} className={`border-t border-gray-800 hover:bg-gray-800/40 transition ${i % 2 === 0 ? '' : 'bg-gray-800/20'}`}>
                    <td className="px-4 py-3 text-gray-400">#{p.PaymentID}</td>
                    <td className="px-4 py-3 text-gray-400">#{p.RecordID}</td>
                    <td className="px-4 py-3 text-white font-mono font-medium">{p.PlateNumber}</td>
                    <td className="px-4 py-3 text-gray-300">{p.DriverName}</td>
                    <td className="px-4 py-3 text-gray-300">{p.Duration != null ? parseFloat(p.Duration).toFixed(2) : '—'}</td>
                    <td className="px-4 py-3 text-green-400 font-semibold">{parseFloat(p.AmountPaid).toLocaleString()} Rwf</td>
                    <td className="px-4 py-3 text-gray-300">{formatDateTime(p.PaymentDate)}</td>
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
