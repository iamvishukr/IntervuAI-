import { useState } from 'react'

// Radio inputs give us form submission, arrow keys and screen reader support for free.
function StarRating({ name, label, max = 5, defaultValue = 0, required }) {
  const [value, setValue] = useState(defaultValue)
  const [hover, setHover] = useState(0)
  const shown = hover || value

  return (
    <fieldset className="stars" onMouseLeave={() => setHover(0)}>
      <legend>{label}</legend>
      {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
        <label key={n} className={n <= shown ? 'on' : ''} onMouseEnter={() => setHover(n)}>
          <input type="radio" name={name} value={n} checked={value === n} required={required} onChange={() => setValue(n)} />
          <span aria-hidden="true">★</span>
          <span className="sr-only">{n === 1 ? '1 star' : `${n} stars`}</span>
        </label>
      ))}
    </fieldset>
  )
}

export default function App() {
  const [sent, setSent] = useState(null)
  function onSubmit(e) {
    e.preventDefault()
    setSent(Object.fromEntries(new FormData(e.target)))
  }
  return (
    <form onSubmit={onSubmit}>
      <StarRating name="food" label="Food" required />
      <StarRating name="service" label="Service" defaultValue={3} />
      <button>Submit</button>
      {sent && <output>{JSON.stringify(sent)}</output>}
    </form>
  )
}
