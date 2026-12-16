const CONTACTS = [
  { id: 'c1', name: 'Riya', messages: [{ id: 1, mine: false, text: 'Is the order on its way?' }] },
  { id: 'c2', name: 'Kabir', messages: [{ id: 1, mine: true, text: 'Invoice sent' }, { id: 2, mine: false, text: 'Thanks!' }] },
  { id: 'c3', name: 'Meera', messages: [] },
]

export default function App() {
  // Contacts and search on the left, the open conversation on the right.
  // Sent messages should still be there after a reload.
  return <p>{CONTACTS.length} contacts</p>
}
