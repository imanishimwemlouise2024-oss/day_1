import { useState, useEffect, useCallback } from 'react'
import axios from 'axios'
import Toast from '../components/Toast.jsx'

function formatDateTime(dt) {
  if (!dt) return '—'
  return new Date(dt).toLocaleString()
}

export default function Reports() {
  const [recordId, setRecordId] = useState('')
  const [bill, setBill] = useState(null)
  const [billLoading, setBillLoading] = useState(false)
  const [dailyReport, setDailyReport] = useState([])
  const [dailyLoading, setDailyLoading] = useState(false)
  const [toast, setToast] = useState(null)

  const showToast = (message, type = 'success') => setToast({ message, type })

  const fetchDailyReport = useCallback(async () => {
    setDailyLoading(true)
    try {
      const res = await axios.get('/reports/daily', { withCredentials: true })
      setDailyReport(res.data || [])
    } catch {
      showToast('Failed to load daily report', 'error')
    } finally {
      setDailyLoading(false)
    }
  }, [])

  useEffect(() => { fetchDailyReport() }, [fetchDailyReport])

  const handleBillSearch = async (e) => {
    e.preventDefault()
    if (!recordId) return
    setBillLoading(true)
    setBill(null)
    try {
      const res = await axios.get(`/reports/bill/${recordId}`, { withCredentials: true })
      setBill(res.data)
    } catch (err) {
      showToast(err.response?.data?.message || 'Record not found', 'error')
    } finally {
      setBillLoading(false)
    }
  }

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="space-y-8">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      {/* Bill Generator */}
      <div className="bg-gray-900 rounded-2xl border border-gray-700 p-6">
        <h3 className="text-white font-semibold text-lg mb-5">🧾 Bill Generator</h3>
        <form onSubmit={handleBillSearch} className="flex gap-3 mb-6">
          <input
            type="number"
            value={recordId}
            onChange={e => setRecordId(e.target.value)}
            placeholder="Enter Record ID..."
            min="1"
            required
            className="flex-1 max-w-xs bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition"
          />
          <button
            type="submit"
            disabled={billLoading}
            className="bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white font-semibold px-6 py-2.5 rounded-xl transition"
          >
            {billLoading ? 'Searching...' : 'Generate Bill'}
          </button>
        </form>

        {bill && (
          <div id="bill-print" className="bg-gray-800 rounded-2xl border border-gray-700 p-6 max-w-lg">
            <div className="text-center mb-6 pb-4 border-b border-gray-700">
              <div className="text-2xl font-bold text-white">PSSMS</div>
              <div className="text-gray-400 text-sm">Parking Space Sales Management System</div>
              <div className="text-gray-500 text-xs mt-1">Parking Receipt</div>
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Plate Number</span>
                <span className="text-white font-mono font-semibold">{bill.PlateNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Driver Name</span>
                <span className="text-white">{bill.DriverName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Phone</span>
                <span className="text-white">{bill.PhoneNumber}</span>
              </div>
              <div className="border-t border-gray-700 pt-3 mt-3">
                <div className="flex justify-between mb-2">
                  <span className="text-gray-400">Entry Time</span>
                  <span className="text-white">{formatDateTime(bill.EntryTime)}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-400">Exit Time</span>
                  <span className="text-white">{formatDateTime(bill.ExitTime)}</span>
                </div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-400">Duration</span>
                  <span className="text-white">{bill.Duration != null ? `${parseFloat(bill.Duration).toFixed(2)} hrs` : '—'}</span>
                </div>
              </div>
              <div className="border-t border-gray-700 pt-3 mt-3">
                <div className="flex justify-between mb-2">
                  <span className="text-gray-400">Payment Date</span>
                  <span className="text-white">{formatDateTime(bill.PaymentDate)}</span>
                </div>
                <div className="flex justify-between text-lg font-bold">
                  <span className="text-gray-300">Amount Paid</span>
                  <span className="text-green-400">{bill.AmountPaid != null ? `${parseFloat(bill.AmountPaid).toLocaleString()} Rwf` : 'Not paid'}</span>
                </div>
              </div>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                onClick={handlePrint}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold px-5 py-2.5 rounded-xl transition"
              >
                🖨️ Print Bill
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Daily Report */}
      <div className="bg-gray-900 rounded-2xl border border-gray-700 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between">
          <div>
            <h3 className="text-white font-semibold text-lg">📅 Daily Report</h3>
            <p className="text-gray-400 text-xs mt-0.5">Today's parking activity — {new Date().toLocaleDateString()}</p>
          </div>
          <button
            onClick={fetchDailyReport}
            className="text-blue-400 hover:text-blue-300 text-sm font-medium transition"
          >
            ↻ Refresh
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-800/50">
                <th className="text-left text-gray-400 font-medium px-4 py-3">Record ID</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Plate</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Driver</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Entry Time</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Exit Time</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Duration (h)</th>
                <th className="text-left text-gray-400 font-medium px-4 py-3">Amount Paid</th>
              </tr>
            </thead>
            <tbody>
              {dailyLoading ? (
                <tr><td colSpan={7} className="text-center text-gray-500 py-10">Loading...</td></tr>
              ) : dailyReport.length === 0 ? (
                <tr><td colSpan={7} className="text-center text-gray-500 py-10">No records for today</td></tr>
              ) : (
                dailyReport.map((r, i) => (
                  <tr key={r.RecordID} className={`border-t border-gray-800 hover:bg-gray-800/40 transition ${i % 2 === 0 ? '' : 'bg-gray-800/20'}`}>
                    <td className="px-4 py-3 text-gray-400">#{r.RecordID}</td>
                    <td className="px-4 py-3 text-white font-mono font-medium">{r.PlateNumber}</td>
                    <td className="px-4 py-3 text-gray-300">{r.DriverName}</td>
                    <td className="px-4 py-3 text-gray-300">{formatDateTime(r.EntryTime)}</td>
                    <td className="px-4 py-3 text-gray-300">{r.ExitTime ? formatDateTime(r.ExitTime) : <span className="text-yellow-500">Active</span>}</td>
                    <td className="px-4 py-3 text-gray-300">{r.Duration != null ? parseFloat(r.Duration).toFixed(2) : '—'}</td>
                    <td className="px-4 py-3">
                      {r.AmountPaid != null
                        ? <span className="text-green-400 font-semibold">{parseFloat(r.AmountPaid).toLocaleString()} Rwf</span>
                        : <span className="text-gray-500">Unpaid</span>
                      }
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {dailyReport.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-800 flex justify-between text-sm">
            <span className="text-gray-400">Total records today: <span className="text-white font-medium">{dailyReport.length}</span></span>
            <span className="text-gray-400">Total revenue: <span className="text-green-400 font-semibold">
              {dailyReport.reduce((sum, r) => sum + parseFloat(r.AmountPaid || 0), 0).toLocaleString()} Rwf
            </span></span>
          </div>
        )}
      </div>
    </div>
  )
}
