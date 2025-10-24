'use client'
import { useEffect, useState } from 'react'

export default function Home() {
  const [templates, setTemplates] = useState<any[]>([])
  const [tid, setTid] = useState('')
  const [chat, setChat] = useState<{role:'bot'|'user', text:string}[]>([])
  const [input, setInput] = useState('')
  const [known, setKnown] = useState<Record<string,string>>({})

  useEffect(() => {
    (async () => {
      const r = await fetch('http://127.0.0.1:8000/templates')
      const j = await r.json()
      setTemplates(j)
    })()
  }, [])

  const next = async () => {
    if (!tid) return alert('Pick a template')
    const r = await fetch('http://127.0.0.1:8000/chat/next', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ templateId: tid, knownValues: known })
    })
    const j = await r.json()
    if (j.done) {
      const d = await fetch('http://127.0.0.1:8000/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ templateId: tid, values: known })
      })
      const dj = await d.json()
      setChat(c => [...c, { role: 'bot', text: `Draft ready! Preview: ${dj.preview}` }])
      return
    }
    setChat(c => [...c, { role: 'bot', text: j.question }])
  }

  const send = () => {
    const lastBot = chat.slice().reverse().find(m => m.role === 'bot')
    if (!lastBot) {
      setChat(c => [...c, { role: 'bot', text: 'Click Start to begin.' }])
      return
    }
    const match = /for (\w+)/i.exec(lastBot.text || '')
    if (match) {
      const key = match[1]
      setKnown(k => ({ ...k, [key]: input }))
    }
    setChat(c => [...c, { role: 'user', text: input }])
    setInput('')
    setTimeout(() => next(), 100)
  }

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold">Legal Doc → Template → Draft</h1>

      <select className="border p-2" value={tid} onChange={e => setTid(e.target.value)}>
        <option value="">Select a template</option>
        {templates.map(t => (
          <option key={t.id} value={t.id}>{t.name}</option>
        ))}
      </select>

      <div className="space-x-2">
        <button className="px-3 py-2 bg-black text-white rounded" onClick={next}>Start / Next</button>
      </div>

      <div className="border rounded p-3 space-y-2 min-h-[200px]">
        {chat.map((m, i) => (
          <div key={i} className={m.role === 'bot' ? '' : 'text-right'}>
            <span className="inline-block px-3 py-2 rounded bg-gray-100">{m.text}</span>
          </div>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          className="flex-1 border p-2"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Type your answer"
        />
        <button className="px-3 py-2 bg-emerald-600 text-white rounded" onClick={send}>Send</button>
      </div>
    </div>
  )
}