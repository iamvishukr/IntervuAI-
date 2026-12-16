import { useEffect, useRef, useState } from 'react'

const CONTACTS = [
  { id: 'c1', name: 'Riya', messages: [{ id: 1, mine: false, text: 'Is the order on its way?' }] },
  { id: 'c2', name: 'Kabir', messages: [{ id: 1, mine: true, text: 'Invoice sent' }, { id: 2, mine: false, text: 'Thanks!' }] },
  { id: 'c3', name: 'Meera', messages: [] },
]

function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage can be full or blocked. The chat still works for this visit.
    }
  }, [key, value])
  return [value, setValue]
}

function ContactList({ contacts, openId, onOpen }) {
  const [query, setQuery] = useState('')
  const found = contacts.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <nav aria-label="Contacts">
      <input type="search" aria-label="Search contacts" placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
      {found.map((c) => (
        <button key={c.id} aria-current={c.id === openId} onClick={() => onOpen(c.id)}>
          <strong>{c.name}</strong>
          <small>{c.messages.at(-1)?.text ?? 'No messages yet'}</small>
        </button>
      ))}
      {!found.length && <p>No contacts found</p>}
    </nav>
  )
}

function Conversation({ contact, onSend }) {
  const [draft, setDraft] = useState('')
  const endRef = useRef(null)
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' })
  }, [contact.messages.length])

  function submit(e) {
    e.preventDefault()
    const text = draft.trim()
    if (!text) return
    onSend(text)
    setDraft('')
  }

  return (
    <section aria-label={`Chat with ${contact.name}`}>
      <h2>{contact.name}</h2>
      <ol aria-live="polite">
        {contact.messages.map((m) => (
          <li key={m.id} className={m.mine ? 'mine' : ''}>{m.text}</li>
        ))}
        <li ref={endRef} className="end" aria-hidden="true" />
      </ol>
      <form onSubmit={submit}>
        <input aria-label="Message" placeholder="Type a message" value={draft} onChange={(e) => setDraft(e.target.value)} />
        <button>Send</button>
      </form>
    </section>
  )
}

export default function App() {
  const [contacts, setContacts] = useStored('chat-contacts', CONTACTS)
  const [openId, setOpenId] = useState(null)
  const open = contacts.find((c) => c.id === openId)

  function send(text) {
    setContacts((all) =>
      all.map((c) =>
        c.id === openId ? { ...c, messages: [...c.messages, { id: crypto.randomUUID?.() ?? Date.now(), mine: true, text }] } : c
      )
    )
  }

  return (
    <div className="chat">
      <ContactList contacts={contacts} openId={openId} onOpen={setOpenId} />
      {/* key resets the draft when you switch contact */}
      {open ? <Conversation key={open.id} contact={open} onSend={send} /> : <p className="hint">Pick a contact to start</p>}
    </div>
  )
}
