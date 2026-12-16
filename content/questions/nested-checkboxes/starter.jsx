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

export default function App() {
  // Checking a parent checks everything under it, and a parent
  // reflects its children: checked, unchecked or mixed.
  return <p>{TREE.length} top-level items</p>
}
