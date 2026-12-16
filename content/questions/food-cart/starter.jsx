// Prices are in paise, so there are no decimals to go wrong.
const MENU = [
  { id: 'dosa', name: 'Masala dosa', price: 12050, veg: true },
  { id: 'biryani', name: 'Chicken biryani', price: 28000, veg: false },
  { id: 'paneer', name: 'Paneer tikka', price: 21000, veg: true },
  { id: 'lassi', name: 'Sweet lassi', price: 6025, veg: true },
]

export default function App() {
  // Menu with a veg filter and price sort, plus a cart with live totals.
  return <p>{MENU.length} dishes</p>
}
