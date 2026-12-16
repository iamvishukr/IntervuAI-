import { useState } from 'react'

const LIMIT = 3
const SECONDS = 3

// CSS does the animation, so React renders once per bar rather than once per frame.
function Bar({ status, onDone }) {
  return (
    <div className="track" role="progressbar" aria-label="Task" aria-valuetext={status}>
      <div
        className={`fill ${status}`}
        style={{ animationDuration: `${SECONDS}s` }}
        onAnimationEnd={onDone}
      />
      <span>{status}</span>
    </div>
  )
}

export default function App() {
  const [bars, setBars] = useState([]) // [{ id, done }]

  const add = () => setBars((b) => [...b, { id: b.length + 1, done: false }])
  const finish = (id) => setBars((b) => b.map((x) => (x.id === id ? { ...x, done: true } : x)))

  // No separate queue: the first LIMIT unfinished bars are the running ones.
  const running = new Set(bars.filter((b) => !b.done).slice(0, LIMIT).map((b) => b.id))

  return (
    <>
      <button onClick={add}>Add a progress bar</button>
      {bars.map((b) => (
        <Bar
          key={b.id}
          status={b.done ? 'done' : running.has(b.id) ? 'running' : 'waiting'}
          onDone={() => finish(b.id)}
        />
      ))}
    </>
  )
}
