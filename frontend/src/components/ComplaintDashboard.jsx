import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchComplaints } from '../store/complaintSlice'

const badgeColor = (val) => {
  const map = {
    Critical: 'bg-red-100 text-red-700 border-red-200',
    High: 'bg-red-100 text-red-700 border-red-200',
    Major: 'bg-amber-100 text-amber-700 border-amber-200',
    Medium: 'bg-amber-100 text-amber-700 border-amber-200',
    Minor: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    Low: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  }
  return map[val] || 'bg-gray-100 text-gray-600 border-gray-200'
}

export default function ComplaintDashboard() {
  const dispatch = useDispatch()
  const { savedComplaints } = useSelector((s) => s.complaint)

  useEffect(() => {
    dispatch(fetchComplaints())
  }, [dispatch])

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
      <h2 className="text-lg font-bold text-gray-900 mb-1">Complaints Log</h2>
      <p className="text-xs text-gray-500 mb-5">All complaints logged in the system, with AI-derived risk &amp; status</p>

      {savedComplaints.length === 0 ? (
        <p className="text-sm text-gray-400 py-10 text-center">No complaints logged yet. Go to "Log Complaint" to add one.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-gray-500 uppercase border-b border-gray-100">
                <th className="py-2 pr-4">Product</th>
                <th className="py-2 pr-4">Batch/Lot</th>
                <th className="py-2 pr-4">Type</th>
                <th className="py-2 pr-4">Severity</th>
                <th className="py-2 pr-4">Priority</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 pr-4">Date</th>
              </tr>
            </thead>
            <tbody>
              {savedComplaints.map((c) => (
                <tr key={c.id} className="border-b border-gray-50 hover:bg-gray-50">
                  <td className="py-2.5 pr-4 font-medium text-gray-800">{c.product_name || '—'}</td>
                  <td className="py-2.5 pr-4 text-gray-600">{c.batch_lot_number || '—'}</td>
                  <td className="py-2.5 pr-4 text-gray-600">{c.complaint_type || '—'}</td>
                  <td className="py-2.5 pr-4">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${badgeColor(c.initial_severity)}`}>
                      {c.initial_severity || '—'}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${badgeColor(c.priority)}`}>
                      {c.priority || '—'}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4 text-gray-600">{c.status || '—'}</td>
                  <td className="py-2.5 pr-4 text-gray-500">{c.complaint_date || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
