import React from 'react'
import { ShieldCheck } from 'lucide-react'

export default function Header({ view, setView }) {
  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-[1400px] mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-brand-600 flex items-center justify-center">
            <ShieldCheck size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-base font-bold text-gray-900 leading-tight">AIVOA</h1>
            <p className="text-[11px] text-gray-500 leading-tight">
              AI Customer Complaint Management &mdash; API &amp; FDF QMS
            </p>
          </div>
        </div>
        <nav className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
          <button
            onClick={() => setView('intake')}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition ${
              view === 'intake' ? 'bg-white shadow text-brand-700' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Log Complaint
          </button>
          <button
            onClick={() => setView('dashboard')}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition ${
              view === 'dashboard' ? 'bg-white shadow text-brand-700' : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Complaints Log
          </button>
        </nav>
      </div>
    </header>
  )
}
