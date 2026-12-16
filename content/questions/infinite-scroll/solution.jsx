import { useCallback, useEffect, useRef, useState } from 'react'

const PAGE_SIZE = 10
const TOTAL = 45
let failedOnce = false

// Fake API. Page 3 fails the first time.
async function fetchOrders(page) {
  await new Promise((r) => setTimeout(r, 400))
  if (page === 3 && !failedOnce) {
    failedOnce = true
    throw new Error('Network error')
  }
  const start = (page - 1) * PAGE_SIZE
  const count = Math.max(0, Math.min(PAGE_SIZE, TOTAL - start))
  return {
    items: Array.from({ length: count }, (_, i) => ({ id: start + i + 1, title: `Order #${1000 + start + i + 1}` })),
    nextPage: start + count < TOTAL ? page + 1 : null,
  }
}

function useInfiniteList(fetchPage) {
  const [items, setItems] = useState([])
  const [nextPage, setNextPage] = useState(1)
  const [status, setStatus] = useState('idle') // idle | loading | error
  const busy = useRef(false) // blocks a second request before React re-renders

  const loadMore = useCallback(async () => {
    if (busy.current || nextPage === null) return
    busy.current = true
    setStatus('loading')
    try {
      const res = await fetchPage(nextPage)
      setItems((prev) => [...prev, ...res.items])
      setNextPage(res.nextPage)
      setStatus('idle')
    } catch {
      setStatus('error')
    } finally {
      busy.current = false
    }
  }, [fetchPage, nextPage])

  return { items, status, hasMore: nextPage !== null, loadMore }
}

export default function App() {
  const { items, status, hasMore, loadMore } = useInfiniteList(fetchOrders)
  const listRef = useRef(null)
  const endRef = useRef(null)

  // Re-observing after each page matters: if the new rows don't fill the list,
  // the end marker never left the screen and wouldn't fire again by itself.
  useEffect(() => {
    if (!hasMore || status !== 'idle') return
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && loadMore(), {
      root: listRef.current,
      rootMargin: '120px',
    })
    observer.observe(endRef.current)
    return () => observer.disconnect()
  }, [hasMore, status, loadMore])

  return (
    <div className="list" ref={listRef} tabIndex={0} aria-label="Orders">
      <ul>
        {items.map((o) => (
          <li key={o.id}>{o.title}</li>
        ))}
      </ul>
      <div ref={endRef} role="status">
        {status === 'loading' && 'Loading…'}
        {!hasMore && `That's all ${items.length} orders.`}
      </div>
      {status === 'error' && <button onClick={loadMore}>Couldn't load more. Retry</button>}
    </div>
  )
}
