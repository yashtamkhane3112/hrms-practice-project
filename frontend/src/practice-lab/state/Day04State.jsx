import { useState } from 'react'

function KeyReset() {
  const [key, setKey] = useState(0)
  return (
    <div>
      <button onClick={() => setKey((k) => k + 1)}>Remount child (reset its state)</button>{' '}
      <Counter key={key} />
    </div>
  )
}

function Counter() {
  const [n, setN] = useState(0)
  return <button onClick={() => setN((v) => v + 1)}>Child count: {n}</button>
}

export default function Day04State() {
  const [count, setCount] = useState(0)
  const [user, setUser] = useState({ name: '', age: 0 })
  const [items, setItems] = useState(['one'])
  const [lazy] = useState(() => ({ computed: 2 + 2 }))

  const doubled = count * 2

  return (
    <section className="day">
      <h2>Day 4 — useState &amp; immutable updates</h2>

      <h3>Functional update + batching</h3>
      <p>
        count = {count} · doubled (derived) = {doubled}
      </p>
      <button
        onClick={() => {
          setCount((c) => c + 1)
          setCount((c) => c + 1) // batched: React applies both queued updates
        }}
      >
        Add two (batched)
      </button>{' '}
      <button onClick={() => setCount(0)}>Reset</button>

      <h3>Immutable object update</h3>
      <input
        value={user.name}
        onChange={(e) => setUser((prev) => ({ ...prev, name: e.target.value }))}
        placeholder="Name"
      />
      <p>{user.name || '—'}</p>

      <h3>Immutable array update</h3>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <button onClick={() => setItems((prev) => [...prev, `item ${prev.length + 1}`])}>Add item</button>

      <p>Lazy init computed = {lazy.computed} (runs once)</p>

      <h3>Reset state with key</h3>
      <KeyReset />
    </section>
  )
}
