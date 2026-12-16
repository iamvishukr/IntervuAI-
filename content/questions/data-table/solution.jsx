import { useMemo, useState } from 'react'

const USERS = [
  { id: 1, name: 'Asha Rao', city: 'Pune', orders: 12 },
  { id: 2, name: 'Ben Okoro', city: 'Lagos', orders: 3 },
  { id: 3, name: 'Chen Li', city: 'Dalian', orders: 25 },
  { id: 4, name: 'Dina Haddad', city: 'Amman', orders: 100 },
  { id: 5, name: 'Elif Kaya', city: 'Izmir', orders: 9 },
]

const COLUMNS = [
  { key: 'name', label: 'Name' },
  { key: 'city', label: 'City' },
  { key: 'orders', label: 'Orders' },
]

const compare = (a, b) => (typeof a === 'number' ? a - b : String(a).localeCompare(String(b)))

function DataTable({ rows, columns, caption }) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState({ key: null, dir: 1 })

  // Filter first, so there is less to sort. Copy before sorting: rows belongs to the parent.
  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const found = rows.filter((r) => columns.some((c) => String(r[c.key]).toLowerCase().includes(q)))
    return sort.key ? [...found].sort((a, b) => compare(a[sort.key], b[sort.key]) * sort.dir) : found
  }, [rows, columns, query, sort])

  const toggle = (key) => setSort((s) => ({ key, dir: s.key === key ? -s.dir : 1 }))

  return (
    <>
      <input type="search" aria-label={`Search ${caption}`} placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {columns.map((c) => {
              const on = sort.key === c.key
              return (
                <th key={c.key} aria-sort={on ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}>
                  <button onClick={() => toggle(c.key)}>
                    {c.label} <span aria-hidden="true">{on ? (sort.dir === 1 ? '↑' : '↓') : '↕'}</span>
                  </button>
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {visible.map((r) => (
            <tr key={r.id}>
              {columns.map((c) => (
                <td key={c.key}>{r[c.key]}</td>
              ))}
            </tr>
          ))}
          {!visible.length && (
            <tr>
              <td colSpan={columns.length}>Nothing matches “{query}”</td>
            </tr>
          )}
        </tbody>
      </table>
    </>
  )
}

export default function App() {
  return <DataTable rows={USERS} columns={COLUMNS} caption="Users" />
}
