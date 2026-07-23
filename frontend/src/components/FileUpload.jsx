import React, { useRef, useState } from 'react'
import { UploadCloud } from 'lucide-react'

export default function FileUpload({ onFileSelected }) {
  const inputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) onFileSelected(file)
  }

  const handleBrowse = (e) => {
    const file = e.target.files?.[0]
    if (file) onFileSelected(file)
    e.target.value = ''
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setIsDragging(true)
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className={`rounded-lg border-2 border-dashed p-6 text-center transition ${
        isDragging ? 'border-brand-500 bg-brand-50' : 'border-gray-300 bg-white'
      }`}
    >
      <UploadCloud size={26} className="mx-auto text-gray-400 mb-2" />
      <p className="text-sm text-gray-600">Drag &amp; drop complaint document here</p>
      <button
        onClick={() => inputRef.current?.click()}
        className="text-sm text-brand-600 font-medium hover:underline"
      >
        or click to browse
      </button>
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.docx,.txt,.eml"
        className="hidden"
        onChange={handleBrowse}
      />
    </div>
  )
}
