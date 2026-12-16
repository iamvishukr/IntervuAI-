const SLIDES = [
  { id: 1, title: 'Beach', color: '#0e7490', seconds: 3 },
  { id: 2, title: 'Forest', color: '#166534', seconds: 5 },
  { id: 3, title: 'Desert', color: '#9a3412', seconds: 2 },
]

export default function App() {
  // Show one slide at a time. Each slide stays for its own number of seconds.
  return <p>{SLIDES.length} slides to show</p>
}
