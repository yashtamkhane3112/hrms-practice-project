import { useEffect, useImperativeHandle, useRef, useState } from 'react'

function FocusInput() {
  const inputRef = useRef(null)
  useEffect(() => {
    inputRef.current?.focus()
  }, [])
  return <input ref={inputRef} placeholder="Auto-focused on mount" />
}

function MeasureBox() {
  const ref = useRef(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  useEffect(() => {
    if (ref.current) setSize({ w: ref.current.offsetWidth, h: ref.current.offsetHeight })
  }, [])
  return (
    <div>
      <div ref={ref} style={{ width: 120, height: 60, background: '#ddd' }} />
      <p>Measured: {size.w}×{size.h}</p>
    </div>
  )
}

function TimerRef() {
  const timerRef = useRef(null)
  const [count, setCount] = useState(0)
  function start() {
    if (timerRef.current) return
    timerRef.current = setInterval(() => setCount((c) => c + 1), 1000)
  }
  function stop() {
    clearInterval(timerRef.current)
    timerRef.current = null
  }
  useEffect(() => () => clearInterval(timerRef.current), [])
  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={start}>Start</button> <button onClick={stop}>Stop</button>
    </div>
  )
}

function CustomInput({ ref }) {
  const innerRef = useRef(null)
  useImperativeHandle(ref, () => ({ focus: () => innerRef.current?.focus() }))
  return <input ref={innerRef} placeholder="Imperative handle input" />
}

function ImperativeDemo() {
  const apiRef = useRef(null)
  return (
    <div>
      <CustomInput ref={apiRef} />
      <button onClick={() => apiRef.current?.focus()}>Focus via imperative handle</button>
    </div>
  )
}

export default function Day10Refs() {
  return (
    <section className="day">
      <h2>Day 10 — useRef &amp; DOM references</h2>
      <FocusInput />
      <MeasureBox />
      <TimerRef />
      <ImperativeDemo />
    </section>
  )
}
