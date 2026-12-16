const SECTIONS = [
  { id: 'ship', title: 'When will it ship?', body: 'Within two working days.' },
  { id: 'return', title: 'Can I return it?', body: 'Yes, for 30 days.' },
  { id: 'gift', title: 'Do you gift wrap?', body: 'Choose it at checkout.' },
]

export default function App() {
  // One section open at a time, plus a checkbox that allows several.
  return <p>{SECTIONS.length} sections</p>
}
