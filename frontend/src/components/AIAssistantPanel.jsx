import React, { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Sparkles, FileText, Info } from 'lucide-react'
import FileUpload from './FileUpload'
import ChatBox from './ChatBox'
import { extractFromFile, extractFromText } from '../store/complaintSlice'

export default function AIAssistantPanel() {
  const dispatch = useDispatch()
  const { extractionStatus, extractionProgress, error } = useSelector((s) => s.complaint)
  const [pasteMode, setPasteMode] = useState(false)
  const [pastedText, setPastedText] = useState('')

  const handleFile = (file) => dispatch(extractFromFile(file))
  const handlePasteSubmit = () => {
    if (!pastedText.trim()) return
    dispatch(extractFromText(pastedText.trim()))
    setPasteMode(false)
  }

  const loading = extractionStatus === 'loading'

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 sticky top-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Sparkles size={17} className="text-brand-600" />
          <h2 className="text-base font-bold text-gray-900">AI Complaint Intake Assistant</h2>
        </div>
        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-100 text-brand-700">BETA</span>
      </div>

      <FileUpload onFileSelected={handleFile} />

      <div className="flex items-center gap-3 my-4">
        <div className="h-px bg-gray-200 flex-1" />
        <span className="text-xs text-gray-400 font-medium">OR</span>
        <div className="h-px bg-gray-200 flex-1" />
      </div>

      {!pasteMode ? (
        <button
          onClick={() => setPasteMode(true)}
          className="w-full flex items-center gap-2 justify-center border border-gray-300 rounded-md py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <FileText size={15} /> Paste Complaint Text / Email
        </button>
      ) : (
        <div className="space-y-2">
          <textarea
            autoFocus
            rows={5}
            className="w-full text-sm rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
            placeholder="Paste the complaint email or text here..."
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
          />
          <div className="flex gap-2 justify-end">
            <button onClick={() => setPasteMode(false)} className="text-sm text-gray-500 px-3 py-1.5">
              Cancel
            </button>
            <button
              onClick={handlePasteSubmit}
              className="text-sm bg-brand-600 hover:bg-brand-700 text-white rounded-md px-3 py-1.5"
            >
              Extract Details
            </button>
          </div>
        </div>
      )}

      <div className="mt-4 rounded-md bg-emerald-50 border border-emerald-200 px-3 py-2 flex gap-2">
        <Info size={14} className="text-emerald-600 shrink-0 mt-0.5" />
        <p className="text-xs text-emerald-700">
          Supported formats: PDF, DOCX, TXT, EML
          <br />
          Max file size: 10MB
        </p>
      </div>

      {(loading || extractionStatus === 'succeeded') && (
        <div className="mt-5">
          <p className="section-title">Extraction Progress</p>
          <div className="w-full h-2 rounded-full bg-gray-100 overflow-hidden">
            <div
              className="h-full bg-brand-600 transition-all duration-500"
              style={{ width: `${loading ? Math.min(extractionProgress, 90) : 100}%` }}
            />
          </div>
          <p className="text-xs text-gray-500 mt-1.5">
            {loading
              ? 'Analyzing document content and extracting key details... Please wait, this may take a few moments.'
              : 'Extraction complete. Fields have been populated on the form.'}
          </p>
        </div>
      )}

      {error && <p className="text-xs text-red-600 mt-3">Error: {error}</p>}

      <div className="mt-6 pt-4 border-t border-gray-100">
        <p className="section-title">AI Assistant</p>
        <ChatBox />
      </div>
    </div>
  )
}
