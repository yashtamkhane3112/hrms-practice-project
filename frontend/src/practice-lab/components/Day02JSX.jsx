import sampleLogo from './sample.svg'
import styles from './Day02JSX.module.css'

export default function Day02JSX() {
  const user = { name: 'Asha', role: 'Frontend Dev' }
  const items = ['React', 'Vite', 'JSX']
  const showExtra = true

  function handleClick(event) {
    event.preventDefault()
    console.log('button clicked:', event.type)
  }

  return (
    <section className="day">
      <h2>Day 2 — JSX, elements &amp; functional components</h2>

      <p className={styles.highlight}>
        Hello, {user.name} — {user.role}
      </p>

      <>
        <h3>Fragment + conditional rendering</h3>
        {showExtra && <p className="muted">This renders only because showExtra is true.</p>}
      </>

      <h3>List rendering with stable keys</h3>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      <h3>Static asset + CSS Module</h3>
      <img src={sampleLogo} alt="sample logo" width={64} height={64} />

      <h3>htmlFor + event naming</h3>
      <label htmlFor="day02-name">Name</label>{' '}
      <input id="day02-name" placeholder="Type here…" />
      <button onClick={handleClick}>Click me</button>
    </section>
  )
}
