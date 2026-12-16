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

export default function App() {
  // Load more orders as the user nears the end of the list.
  return <p>Build the list</p>
}
