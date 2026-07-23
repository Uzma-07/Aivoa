import React, { useState } from 'react'
import Header from './components/Header'
import ComplaintForm from './components/ComplaintForm'
import AIAssistantPanel from './components/AIAssistantPanel'
import ComplaintDashboard from './components/ComplaintDashboard'

export default function App() {
  const [view, setView] = useState('intake')

  return (
    <div className="min-h-screen bg-gray-100">
      <Header view={view} setView={setView} />
      <main className="max-w-[1400px] mx-auto px-6 py-8">
        {view === 'intake' ? (
          <div className="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-6 items-start">
            <ComplaintForm />
            <AIAssistantPanel />
          </div>
        ) : (
          <ComplaintDashboard />
        )}
      </main>
    </div>
  )
}
