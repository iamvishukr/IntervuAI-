import { useEffect, useId, useState } from 'react'

const CITIES = ['Bengaluru', 'Berlin', 'Bhopal', 'Bogota', 'Boston', 'Chennai', 'Chicago', 'Delhi', 'Dubai', 'Dublin', 'Mumbai', 'Munich', 'Pune', 'Paris']

// Fake endpoint. Slower for short queries, so replies can arrive out of order.
function searchCities(query, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => resolve(CITIES.filter((c) => c.toLowerCase().includes(query.toLowerCase()))),
      800 - Math.min(query.length, 5) * 120
    )
    signal?.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(new DOMException('Aborted', 'AbortError'))
    })
  })
}

function Autocomplete({ label, search, onSelect, delay = 250 }) {
  const id = useId()
  const [text, setText] = useState('')
  const [query, setQuery] = useState('') // what the user typed; picking an option doesn't change it
  const [results, setResults] = useState([])
  const [status, setStatus] = useState('idle') // idle | loading | done | error
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)

  useEffect(() => {
    const q = query.trim()
    if (!q) {
      setStatus('idle')
      setResults([])
      return
    }
    setStatus('loading')
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const found = await search(q, controller.signal)
        if (controller.signal.aborted) return
        setResults(found)
        setActive(-1)
        setStatus('done')
      } catch (e) {
        if (e.name !== 'AbortError') setStatus('error')
      }
    }, delay)
    // Runs on every keystroke: drops the pending timer and the stale request.
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query, search, delay])

  function choose(value) {
    setText(value)
    setOpen(false)
    setActive(-1)
    onSelect?.(value)
  }

  function onKeyDown(e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setOpen(true)
      if (!results.length) return
      const step = e.key === 'ArrowDown' ? 1 : -1
      setActive((i) => (i === -1 && step === -1 ? results.length - 1 : (i + step + results.length) % results.length))
    } else if (e.key === 'Enter' && open && active >= 0) {
      e.preventDefault()
      choose(results[active])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  const showList = open && status !== 'idle'
  return (
    <div className="combo">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        role="combobox"
        autoComplete="off"
        aria-expanded={showList}
        aria-controls={id + '-list'}
        aria-activedescendant={showList && active >= 0 ? `${id}-${active}` : undefined}
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          setQuery(e.target.value)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
      />
      {showList && (
        <div className="menu">
          {status === 'loading' && <p>Searching…</p>}
          {status === 'error' && <p>Search failed. Try again.</p>}
          {status === 'done' && !results.length && <p>No matches</p>}
          {status === 'done' && (
            <ul id={id + '-list'} role="listbox" aria-label={label}>
              {results.map((r, i) => (
                <li
                  key={r}
                  id={`${id}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  // mousedown fires before the input's blur would close the list
                  onMouseDown={(e) => {
                    e.preventDefault()
                    choose(r)
                  }}
                >
                  {r}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}

export default function App() {
  const [city, setCity] = useState('')
  return (
    <>
      <Autocomplete label="City" search={searchCities} onSelect={setCity} />
      <p>Selected: {city || 'nothing yet'}</p>
    </>
  )
}
