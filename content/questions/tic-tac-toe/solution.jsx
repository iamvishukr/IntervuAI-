import { useMemo, useState } from 'react'

const range = (n) => Array.from({ length: n }, (_, i) => i)

// Every winning line for an n × n board, as lists of cell indexes.
function getLines(n) {
  const i = range(n)
  return [
    ...i.map((r) => i.map((c) => r * n + c)),
    ...i.map((c) => i.map((r) => r * n + c)),
    i.map((k) => k * n + k),
    i.map((k) => k * n + (n - 1 - k)),
  ]
}

function Game({ size = 3 }) {
  const lines = useMemo(() => getLines(size), [size])
  const [cells, setCells] = useState(() => Array(size * size).fill(null))

  // Turn, winner and draw all follow from the cells.
  const moves = cells.filter(Boolean).length
  const turn = moves % 2 === 0 ? 'X' : 'O'
  const line = lines.find((l) => cells[l[0]] && l.every((i) => cells[i] === cells[l[0]]))
  const draw = !line && moves === cells.length
  const message = line ? `${cells[line[0]]} wins` : draw ? 'Draw' : `${turn} to play`

  function play(i) {
    if (cells[i] || line) return
    setCells(cells.with ? cells.with(i, turn) : cells.map((c, k) => (k === i ? turn : c)))
  }

  return (
    <>
      <p role="status">{message}</p>
      <div className="board" style={{ gridTemplateColumns: `repeat(${size}, 72px)` }}>
        {cells.map((c, i) => (
          <button
            key={i}
            className={line?.includes(i) ? 'win' : ''}
            aria-label={`Row ${Math.floor(i / size) + 1}, column ${(i % size) + 1}: ${c || 'empty'}`}
            onClick={() => play(i)}
          >
            {c}
          </button>
        ))}
      </div>
      <button onClick={() => setCells(Array(size * size).fill(null))}>Restart</button>
    </>
  )
}

export default function App() {
  return <Game size={3} />
}
