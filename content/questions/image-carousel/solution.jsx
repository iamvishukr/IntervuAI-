import { useEffect, useReducer } from 'react'

const SLIDES = [
  { id: 1, title: 'Beach', color: '#0e7490', seconds: 3 },
  { id: 2, title: 'Forest', color: '#166534', seconds: 5 },
  { id: 3, title: 'Desert', color: '#9a3412', seconds: 2 },
]

// Index and countdown always change together, so they live in one reducer.
function reducer(state, action) {
  const { slides } = action
  switch (action.type) {
    case 'tick': {
      if (state.left > 1) return { ...state, left: state.left - 1 }
      const next = state.index + 1
      if (next === slides.length) return { ...state, left: 0, playing: false }
      return { ...state, index: next, left: slides[next].seconds }
    }
    case 'go':
      return { ...state, index: action.index, left: slides[action.index].seconds }
    case 'toggle':
      // Playing again after the end starts over.
      if (!state.playing && state.left === 0) return { index: 0, left: slides[0].seconds, playing: true }
      return { ...state, playing: !state.playing }
    default:
      return state
  }
}

function Carousel({ slides }) {
  const [{ index, left, playing }, dispatch] = useReducer(reducer, {
    index: 0,
    left: slides[0].seconds,
    playing: true,
  })

  // Depending on index restarts the second when the user jumps to another slide.
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => dispatch({ type: 'tick', slides }), 1000)
    return () => clearInterval(timer)
  }, [playing, index, slides])

  const slide = slides[index]
  const go = (i) => dispatch({ type: 'go', index: i, slides })
  return (
    <section aria-roledescription="carousel" aria-label="Places">
      <div className="slide" style={{ background: slide.color }} role="group" aria-label={`${index + 1} of ${slides.length}`}>
        <strong>{slide.title}</strong>
        <span className="left">{left}s</span>
      </div>
      <div className="controls">
        <button onClick={() => go(index - 1)} disabled={index === 0}>Previous</button>
        <button onClick={() => dispatch({ type: 'toggle', slides })}>{playing ? 'Pause' : 'Play'}</button>
        <button onClick={() => go(index + 1)} disabled={index === slides.length - 1}>Next</button>
      </div>
    </section>
  )
}

export default function App() {
  return <Carousel slides={SLIDES} />
}
