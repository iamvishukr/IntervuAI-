import { useMemo, useState } from 'react'

// Prices are in paise, so there are no decimals to go wrong.
const MENU = [
  { id: 'dosa', name: 'Masala dosa', price: 12050, veg: true },
  { id: 'biryani', name: 'Chicken biryani', price: 28000, veg: false },
  { id: 'paneer', name: 'Paneer tikka', price: 21000, veg: true },
  { id: 'lassi', name: 'Sweet lassi', price: 6025, veg: true },
]

const money = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' })
const rupees = (paise) => money.format(paise / 100)

function Quantity({ name, value, onChange }) {
  if (!value) return <button onClick={() => onChange(1)} aria-label={`Add ${name}`}>Add</button>
  return (
    <span className="qty">
      <button aria-label={`One less ${name}`} onClick={() => onChange(value - 1)}>−</button>
      <span aria-live="polite">{value}</span>
      <button aria-label={`One more ${name}`} onClick={() => onChange(value + 1)}>+</button>
    </span>
  )
}

export default function App() {
  const [vegOnly, setVegOnly] = useState(false)
  const [sort, setSort] = useState('menu')
  const [cart, setCart] = useState({}) // { dishId: quantity } — names and prices stay in MENU

  const dishes = useMemo(() => {
    const list = MENU.filter((d) => !vegOnly || d.veg)
    if (sort === 'low') list.sort((a, b) => a.price - b.price)
    if (sort === 'high') list.sort((a, b) => b.price - a.price)
    return list
  }, [vegOnly, sort])

  const lines = MENU.filter((d) => cart[d.id]).map((d) => ({ ...d, qty: cart[d.id], total: d.price * cart[d.id] }))
  const subtotal = lines.reduce((sum, l) => sum + l.total, 0)

  function setQty(id, qty) {
    setCart(({ [id]: _old, ...rest }) => (qty > 0 ? { ...rest, [id]: qty } : rest))
  }

  return (
    <div className="shop">
      <section>
        <h2>Menu</h2>
        <label><input type="checkbox" checked={vegOnly} onChange={(e) => setVegOnly(e.target.checked)} /> Veg only</label>
        <label>
          Sort{' '}
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="menu">Menu order</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </label>
        <ul>
          {dishes.map((d) => (
            <li key={d.id}>
              <span>{d.name}<br /><small>{rupees(d.price)}</small></span>
              <Quantity name={d.name} value={cart[d.id]} onChange={(q) => setQty(d.id, q)} />
            </li>
          ))}
        </ul>
      </section>
      <section aria-label="Cart">
        <h2>Cart</h2>
        {lines.length ? (
          <ul>
            {lines.map((l) => (
              <li key={l.id}><span>{l.qty} × {l.name}</span><span>{rupees(l.total)}</span></li>
            ))}
            <li className="total"><span>Total</span><span>{rupees(subtotal)}</span></li>
          </ul>
        ) : (
          <p>Your cart is empty</p>
        )}
      </section>
    </div>
  )
}
