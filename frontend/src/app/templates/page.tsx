'use client'
import { useState } from 'react'

export default function TemplatesPage() {
  const [raw, setRaw] = useState('')
  const [place, setPlace] = useState('')
  const [vars, setVars] = useState<any[]>([])
  const [name, setName] = useState('My Template')

  const doExtract = async () => {
    const r = await fetch('http://127.0.0.1:8000/extract', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rawText: raw })
    })
    const j = await r.json()
    setPlace(j.placeholderText)
    setVars(j.variables)
  }

  const saveTemplate = async () => {
    await fetch('http://127.0.0.1:8000/templates', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, placeholderText: place, variables: vars })
    })
    alert('Template saved!')
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-4">
      <h1 className="text-2xl font-bold">Templates</h1>

      <textarea
        className="w-full h-40 border p-2"
        placeholder="Paste legal doc text here"
        value={raw}
        onChange={e => setRaw(e.target.value)}
      />

      <button className="px-4 py-2 rounded bg-black text-white" onClick={doExtract}>
        Extract Variables
      </button>

      {place && (
        <>
          <h2 className="text-xl font-semibold">Placeholders</h2>
          <textarea
            className="w-full h-40 border p-2"
            value={place}
            onChange={e => setPlace(e.target.value)}
          />
          <div className="text-sm opacity-70">Vars: {vars.map(v => v.key).join(', ')}</div>
          <input
            className="border p-2"
            value={name}
            onChange={e => setName(e.target.value)}
          />
          <button
            className="px-4 py-2 rounded bg-emerald-600 text-white"
            onClick={saveTemplate}
          >
            Save Template
          </button>
        </>
      )}
    </div>
  )
}   