const USERS = [
  { id: 1, name: 'Asha Rao', city: 'Pune', orders: 12 },
  { id: 2, name: 'Ben Okoro', city: 'Lagos', orders: 3 },
  { id: 3, name: 'Chen Li', city: 'Dalian', orders: 25 },
  { id: 4, name: 'Dina Haddad', city: 'Amman', orders: 100 },
  { id: 5, name: 'Elif Kaya', city: 'Izmir', orders: 9 },
]

export default function App() {
  // Show the users in a table with search and sortable columns.
  return <p>{USERS.length} users</p>
}
