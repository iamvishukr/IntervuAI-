import { useId, useState } from 'react'

const SECTIONS = [
  { id: 'ship', title: 'When will it ship?', body: 'Within two working days.' },
  { id: 'return', title: 'Can I return it?', body: 'Yes, for 30 days.' },
  { id: 'gift', title: 'Do you gift wrap?', body: 'Choose it at checkout.' },
]

function Accordion({ sections, multiple }) {
  const baseId = useId()
  const [open, setOpen] = useState([sections[0].id])
  // Turning "multiple" off keeps only the most recently opened section.
  const visible = multiple ? open : open.slice(-1)

  function toggle(id) {
    if (visible.includes(id)) setOpen(visible.filter((x) => x !== id))
    else setOpen(multiple ? [...visible, id] : [id])
  }

  return sections.map((s) => {
    const isOpen = visible.includes(s.id)
    return (
      <div key={s.id} className="section">
        <h3>
          <button
            id={`${baseId}-${s.id}-header`}
            aria-expanded={isOpen}
            aria-controls={`${baseId}-${s.id}-body`}
            onClick={() => toggle(s.id)}
          >
            {s.title}
            <span aria-hidden="true">{isOpen ? '−' : '+'}</span>
          </button>
        </h3>
        <div id={`${baseId}-${s.id}-body`} role="region" aria-labelledby={`${baseId}-${s.id}-header`} hidden={!isOpen}>
          {s.body}
        </div>
      </div>
    )
  })
}

export default function App() {
  const [multiple, setMultiple] = useState(false)
  return (
    <>
      <label>
        <input type="checkbox" checked={multiple} onChange={(e) => setMultiple(e.target.checked)} /> Allow several open
      </label>
      <Accordion sections={SECTIONS} multiple={multiple} />
    </>
  )
}
