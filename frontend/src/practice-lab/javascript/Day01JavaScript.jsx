const fixed = 10
let mutable = 20
mutable = 25 // OK: let can change

function scopeDemo() {
  let blockScoped = 'outer let'
  const results = [blockScoped] // uses the outer variable
  {
    let blockScoped = 'inner let (new block scope)' // shadows the outer one
    results.push(blockScoped)
  }
  return results
}
const scopeResult = scopeDemo() // ['outer let', 'inner let (new block scope)']

function twice(fn, value) {
  return fn(fn(value)) // fn is a callback
}
const addOne = (n) => n + 1
const higherOrderResult = twice(addOne, 5) // addOne(addOne(5)) = 7

const employees = [
  { id: 1, name: 'Asha', active: true, team: 'Frontend', salary: 50000 },
  { id: 2, name: 'Ravi', active: false, team: 'Backend', salary: 60000 },
  { id: 3, name: 'Neha', active: true, team: 'Frontend', salary: 70000 },
  { id: 4, name: 'Kabir', active: true, team: 'Backend', salary: 40000 },
]

const names = employees.map((e) => e.name)
const activeNames = employees.filter((e) => e.active).map((e) => e.name)
const found = employees.find((e) => e.id === 3)
const totalSalary = employees.reduce((sum, e) => sum + e.salary, 0)
const anyInactive = employees.some((e) => !e.active)
const allActive = employees.every((e) => e.active)

const { name: firstName, team } = employees[0] // rename name -> firstName
const [first, , third] = ['a', 'b', 'c'] // skip index 1 with a hole

const copied = [...employees] // shallow copy of the array
const withNew = [...employees, { id: 5, name: 'Zoya', active: true, team: 'HR', salary: 30000 }]
function sumAll(...numbers) {
  return numbers.reduce((a, b) => a + b, 0)
}
const restResult = sumAll(1, 2, 3, 4) // 10

const original = { id: 1, meta: { level: 2 } }
const shallow = { ...original } // new top object, SAME nested meta reference
shallow.meta.level = 99 // this MUTATES the shared nested object
const mutationBug = original.meta.level // 99 — the "original" changed too (classic bug)

function makeCounter() {
  let count = 0 // private, lives in the closure
  return function () {
    count += 1
    return count
  }
}
const counter = makeCounter()
const closureResults = [counter(), counter(), counter()] // [1, 2, 3]

async function loadEmployeesFromJson() {
  const statusEl = document.getElementById('day01-async-status')
  const listEl = document.getElementById('day01-async-list')
  try {
    const response = await fetch('/data/employees.json') // real HTTP request to Vite
    if (!response.ok) throw new Error('Request failed: ' + response.status)
    const data = await response.json()
    listEl.textContent = data.map((e) => e.name).join(', ')
    statusEl.textContent = 'Loaded ' + data.length + ' employees (async/fetch).'
  } catch (error) {
    statusEl.textContent = 'Error: ' + error.message
  }
}

export default function Day01JavaScript() {
  return (
    <section className="day">
      <h2>Day 1 — JavaScript in React</h2>

      <h3>let / const / scope</h3>
      <p>
        fixed (const) = {fixed} · mutable (let) = {mutable} · scope = {scopeResult.join(' → ')}
      </p>

      <h3>Higher-order function</h3>
      <p>twice(addOne, 5) = {higherOrderResult}</p>

      <h3>Array methods</h3>
      <ul>
        <li>names: {names.join(', ')}</li>
        <li>activeNames: {activeNames.join(', ')}</li>
        <li>found: {found ? found.name : 'none'}</li>
        <li>totalSalary: {totalSalary}</li>
        <li>anyInactive: {String(anyInactive)} · allActive: {String(allActive)}</li>
      </ul>

      <h3>Destructuring</h3>
      <p>
        firstName = {firstName} · team = {team} · first = {first} · third = {third}
      </p>

      <h3>Spread / rest</h3>
      <p>
        restResult = {restResult} · withNew count = {withNew.length} · copied count = {copied.length}
      </p>

      <h3>Reference vs value (mutation bug)</h3>
      <p>original.meta.level after a shallow edit = {mutationBug} (nested object was shared)</p>

      <h3>Closures</h3>
      <p>counter() called three times = {closureResults.join(', ')}</p>

      <h3>Promises / async-await / fetch / try-catch</h3>
      <button onClick={loadEmployeesFromJson}>Load employees (fetch)</button>
      <p id="day01-async-status">Click the button to run the async fetch.</p>
      <p id="day01-async-list" />
    </section>
  )
}
