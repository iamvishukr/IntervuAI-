import { useState } from 'react'

const TREE = [
  {
    id: 'fruit', label: 'Fruit', children: [
      { id: 'apple', label: 'Apple' },
      { id: 'citrus', label: 'Citrus', children: [
        { id: 'lemon', label: 'Lemon' },
        { id: 'orange', label: 'Orange' },
      ] },
    ],
  },
  { id: 'bread', label: 'Bread' },
]

const leavesOf = (node) => (node.children ? node.children.flatMap(leavesOf) : [node.id])

// Only leaves are stored. Parents are worked out from them, so the two can't disagree.
function Node({ node, checked, onToggle }) {
  const leaves = leavesOf(node)
  const on = leaves.filter((id) => checked.has(id)).length
  const all = on === leaves.length
  return (
    <li>
      <label>
        <input
          type="checkbox"
          checked={all}
          // "indeterminate" has no HTML attribute; it can only be set on the element
          ref={(el) => {
            if (el) el.indeterminate = on > 0 && !all
          }}
          onChange={() => onToggle(leaves, !all)}
        />
        {node.label}
      </label>
      {node.children && (
        <ul>
          {node.children.map((c) => (
            <Node key={c.id} node={c} checked={checked} onToggle={onToggle} />
          ))}
        </ul>
      )}
    </li>
  )
}

export default function App() {
  const [checked, setChecked] = useState(() => new Set(['lemon']))

  function toggle(ids, value) {
    setChecked((prev) => {
      const next = new Set(prev)
      ids.forEach((id) => (value ? next.add(id) : next.delete(id)))
      return next
    })
  }

  return (
    <>
      <ul className="tree">
        {TREE.map((n) => (
          <Node key={n.id} node={n} checked={checked} onToggle={toggle} />
        ))}
      </ul>
      <p>Selected: {[...checked].join(', ') || 'none'}</p>
    </>
  )
}
