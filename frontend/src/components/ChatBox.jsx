import React, { useState, useRef, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Send, Bot } from 'lucide-react'
import { sendChatMessage } from '../store/aiSlice'

export default function ChatBox() {
  const dispatch = useDispatch()
  const { messages, status } = useSelector((s) => s.ai)
  const form = useSelector((s) => s.complaint.form)
  const [input, setInput] = useState('')
  const scrollRef = useRef(null)

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  const handleSend = () => {
    if (!input.trim()) return
    dispatch(sendChatMessage({ message: input.trim(), formState: form }))
    setInput('')
  }

  return (
    <div className="flex flex-col">
      <div ref={scrollRef} className="max-h-64 overflow-y-auto space-y-3 mb-3 pr-1">
        {messages.map((m, i) => (
          <div key={i} className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : ''}`}>
            {m.role === 'assistant' && (
              <div className="w-6 h-6 rounded-full bg-brand-100 flex items-center justify-center shrink-0">
                <Bot size={13} className="text-brand-600" />
              </div>
            )}
            <div
              className={`rounded-lg px-3 py-2 text-sm max-w-[85%] ${
                m.role === 'user' ? 'bg-brand-600 text-white' : 'bg-brand-50 text-gray-700'
              }`}
            >
              {m.content}
            </div>
          </div>
        ))}
        {status === 'loading' && (
          <div className="flex gap-2">
            <div className="w-6 h-6 rounded-full bg-brand-100 flex items-center justify-center shrink-0">
              <Bot size={13} className="text-brand-600" />
            </div>
            <div className="rounded-lg px-3 py-2 text-sm bg-brand-50 text-gray-400 italic">Thinking...</div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Ask me anything about this complaint..."
          className="flex-1 text-sm rounded-md border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
        <button
          onClick={handleSend}
          className="w-9 h-9 rounded-md bg-brand-600 hover:bg-brand-700 flex items-center justify-center shrink-0"
        >
          <Send size={15} className="text-white" />
        </button>
      </div>
      <p className="text-[10px] text-gray-400 mt-1.5">AI responses may contain errors. Please verify information.</p>
    </div>
  )
}
