export default function App() {
  function onSubmit(e) {
    e.preventDefault()
    // Both ratings should show up here without extra state in the form.
    alert(JSON.stringify(Object.fromEntries(new FormData(e.target))))
  }
  return (
    <form onSubmit={onSubmit}>
      {/* <StarRating name="food" label="Food" /> */}
      {/* <StarRating name="service" label="Service" /> */}
      <button>Submit</button>
    </form>
  )
}
