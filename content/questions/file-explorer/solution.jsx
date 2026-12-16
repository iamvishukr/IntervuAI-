import { useState } from 'react'

const FILES = [
  { name: 'package.json' },
  { name: 'src', children: [
    { name: 'main.jsx' },
    { name: 'components', children: [{ name: 'Tabs.jsx' }, { name: 'Button.jsx' }] },
  ] },
  { name: 'public', children: [] },
]

const sorted = (nodes) =>
  [...nodes].sort((a, b) => Number(!a.children) - Number(!b.children) || a.name.localeCompare(b.name))

function Folder({ node }) {
  const [open, setOpen] = useState(false)
  return (
    <li>
      <button aria-expanded={open} onClick={() => setOpen(!open)}>
        <span aria-hidden="true">{open ? '▾' : '▸'}</span> {node.name}
      </button>
      {/* Closed folders render nothing, so a huge tree costs only what you open */}
      {open && (node.children.length ? <FileList nodes={node.children} /> : <p className="empty">Empty folder</p>)}
    </li>
  )
}

function FileList({ nodes }) {
  return (
    <ul>
      {sorted(nodes).map((n) =>
        n.children ? <Folder key={n.name} node={n} /> : <li key={n.name} className="file">{n.name}</li>
      )}
    </ul>
  )
}

export default function App() {
  return (
    <nav aria-label="Files" className="files">
      <FileList nodes={FILES} />
    </nav>
  )
}
