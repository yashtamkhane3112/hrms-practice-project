import { useState } from 'react'

function Greeting({ name, role = 'Guest' }) {
  return (
    <p>
      Hi {name} — {role}
    </p>
  )
}

function Card({ title, children }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      {children}
    </div>
  )
}

function SiblingDemo() {
  const [count, setCount] = useState(0)
  return (
    <div>
      <p>Sibling A shows count: {count}</p>
      <button onClick={() => setCount((c) => c + 1)}>Sibling B: increment (child → parent)</button>
    </div>
  )
}

export default function Day03Props() {
  const [text, setText] = useState('')

  return (
    <section className="day">
      <h2>Day 3 — Props, events &amp; component communication</h2>

      <Greeting name="Asha" />
      <Greeting name="Ravi" role="Backend Dev" />

      <h3>Controlled input (one-way data flow)</h3>
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Controlled…" />
      <p>You typed: {text || 'nothing yet'}</p>

      <h3>Child → parent callback + siblings</h3>
      <SiblingDemo />

      <h3>children prop</h3>
      <Card title="A reusable card">
        <p>Passed as children.</p>
      </Card>
    </section>
  )
}
