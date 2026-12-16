const FILES = [
  { name: 'package.json' },
  { name: 'src', children: [
    { name: 'main.jsx' },
    { name: 'components', children: [{ name: 'Tabs.jsx' }, { name: 'Button.jsx' }] },
  ] },
  { name: 'public', children: [] },
]

export default function App() {
  // Folders first, then files, both A to Z. Folders open and close.
  return <p>{FILES.length} items at the root</p>
}
