import { createContext, useContext, useId, useState } from 'react'

const TabsContext = createContext(null)

function useTabs() {
  const ctx = useContext(TabsContext)
  if (!ctx) throw new Error('Tab components must be used inside <Tabs>')
  return ctx
}

// Uncontrolled by default; pass value + onChange to control it from outside.
function Tabs({ defaultValue, value, onChange, children }) {
  const baseId = useId()
  const [inner, setInner] = useState(defaultValue)
  const selected = value ?? inner
  function select(next) {
    if (value === undefined) setInner(next)
    onChange?.(next)
  }
  return <TabsContext.Provider value={{ baseId, selected, select }}>{children}</TabsContext.Provider>
}

function TabList({ label, children }) {
  function onKeyDown(e) {
    const tabs = [...e.currentTarget.querySelectorAll('[role=tab]:not(:disabled)')]
    const i = tabs.indexOf(document.activeElement)
    const next = {
      ArrowRight: (i + 1) % tabs.length,
      ArrowLeft: (i - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[e.key]
    if (next === undefined) return
    e.preventDefault()
    tabs[next].focus()
    tabs[next].click()
  }
  return (
    <div role="tablist" aria-label={label} className="tablist" onKeyDown={onKeyDown}>
      {children}
    </div>
  )
}

function Tab({ value, disabled, children }) {
  const { baseId, selected, select } = useTabs()
  const on = selected === value
  return (
    <button
      type="button"
      role="tab"
      id={`${baseId}-tab-${value}`}
      aria-controls={`${baseId}-panel-${value}`}
      aria-selected={on}
      tabIndex={on ? 0 : -1} // Tab key enters the list once; arrows move inside it
      disabled={disabled}
      onClick={() => select(value)}
    >
      {children}
    </button>
  )
}

// Panels stay mounted so a half-filled form survives a tab switch.
function TabPanel({ value, children }) {
  const { baseId, selected } = useTabs()
  return (
    <div
      role="tabpanel"
      id={`${baseId}-panel-${value}`}
      aria-labelledby={`${baseId}-tab-${value}`}
      hidden={selected !== value}
      tabIndex={0}
    >
      {children}
    </div>
  )
}

export default function App() {
  return (
    <Tabs defaultValue="overview">
      <TabList label="Product details">
        <Tab value="overview">Overview</Tab>
        <Tab value="reviews">Reviews</Tab>
        <Tab value="archive" disabled>Archive</Tab>
        <Tab value="contact">Contact</Tab>
      </TabList>
      <TabPanel value="overview">A keyboard with quiet switches.</TabPanel>
      <TabPanel value="reviews">4.6 out of 5 from 210 buyers.</TabPanel>
      <TabPanel value="archive">Old versions.</TabPanel>
      <TabPanel value="contact"><input aria-label="Message" placeholder="Type, switch tabs, come back" /></TabPanel>
    </Tabs>
  )
}
