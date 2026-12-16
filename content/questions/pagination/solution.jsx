import { useState } from 'react'

const range = (from, to) => Array.from({ length: Math.max(0, to - from + 1) }, (_, i) => from + i)

// Always returns the same number of slots, so buttons don't move while you click.
function getSlots(page, total, siblings = 1) {
  const size = siblings * 2 + 5 // first, last, current, siblings and two gaps
  if (total <= size) return range(1, total)
  const left = Math.max(page - siblings, 1)
  const right = Math.min(page + siblings, total)
  const gapLeft = left > 3
  const gapRight = right < total - 2
  if (!gapLeft) return [...range(1, size - 2), 'gap-right', total]
  if (!gapRight) return [1, 'gap-left', ...range(total - size + 3, total)]
  return [1, 'gap-left', ...range(left, right), 'gap-right', total]
}

function Pagination({ page, total, siblings, onChange }) {
  return (
    <nav aria-label="Pages" className="pages">
      <button aria-label="Previous page" disabled={page === 1} onClick={() => onChange(page - 1)}>‹</button>
      {getSlots(page, total, siblings).map((slot) =>
        typeof slot === 'number' ? (
          <button
            key={slot}
            aria-label={`Page ${slot}`}
            aria-current={slot === page ? 'page' : undefined}
            onClick={() => onChange(slot)}
          >
            {slot}
          </button>
        ) : (
          <span key={slot} aria-hidden="true">…</span>
        )
      )}
      <button aria-label="Next page" disabled={page === total} onClick={() => onChange(page + 1)}>›</button>
    </nav>
  )
}

export default function App() {
  const [page, setPage] = useState(1)
  return (
    <>
      <p>Page {page} of 20</p>
      <Pagination page={page} total={20} onChange={setPage} />
    </>
  )
}
