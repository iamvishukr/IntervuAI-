import { useEffect, useMemo, useState } from 'react'

// 1 = a light, 0 = an empty space
const SHAPE = [
  [1, 1, 1],
  [1, 0, 0],
  [1, 1, 1],
]

function LightBox({ shape, stepMs = 300 }) {
  const cells = useMemo(() => shape.flat(), [shape])
  const total = cells.filter(Boolean).length
  // A stack of cell indexes holds both "what is on" and "in which order".
  const [order, setOrder] = useState([])
  const [clearing, setClearing] = useState(false)

  useEffect(() => {
    if (!clearing) return
    if (order.length === 0) {
      setClearing(false)
      return
    }
    const timer = setTimeout(() => setOrder((o) => o.slice(0, -1)), stepMs)
    return () => clearTimeout(timer)
  }, [clearing, order, stepMs])

  function turnOn(i) {
    if (clearing || order.includes(i)) return
    const next = [...order, i]
    setOrder(next)
    if (next.length === total) setClearing(true)
  }

  return (
    <div className="box" style={{ gridTemplateColumns: `repeat(${shape[0].length}, 64px)` }}>
      {cells.map((isLight, i) =>
        isLight ? (
          <button
            key={i}
            className="light"
            aria-label={`Light ${i + 1}`}
            aria-pressed={order.includes(i)}
            aria-disabled={clearing}
            onClick={() => turnOn(i)}
          />
        ) : (
          <span key={i} />
        )
      )}
    </div>
  )
}

export default function App() {
  return <LightBox shape={SHAPE} />
}
