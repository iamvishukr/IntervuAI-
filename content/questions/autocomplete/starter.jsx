const CITIES = ['Bengaluru', 'Berlin', 'Bhopal', 'Bogota', 'Boston', 'Chennai', 'Chicago', 'Delhi', 'Dubai', 'Dublin', 'Mumbai', 'Munich', 'Pune', 'Paris']

// Fake endpoint. Slower for short queries, so replies can arrive out of order.
function searchCities(query, signal) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => resolve(CITIES.filter((c) => c.toLowerCase().includes(query.toLowerCase()))),
      800 - Math.min(query.length, 5) * 120
    )
    signal?.addEventListener('abort', () => {
      clearTimeout(timer)
      reject(new DOMException('Aborted', 'AbortError'))
    })
  })
}

export default function App() {
  // Show matching cities under the input as the user types.
  return <input placeholder="Search a city" />
}
