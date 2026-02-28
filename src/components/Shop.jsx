import { useEffect, useState } from "react"

export default function Shop() {
  const [items, setItems] = useState([])

  useEffect(() => {
    fetch("http://localhost:3000/shop")
      .then(res => res.json())
      .then(setItems)
  }, [])

  return (
    <div>
      <h2 className="text-xl font-bold mt-6">🎁 Shop</h2>
      {items.map(i => (
        <div key={i.id} className="card bg-base-200 p-3 my-2">
          <p>{i.title} — {i.price} ball</p>
          <button className="btn btn-sm btn-warning">Sotib olish</button>
        </div>
      ))}
    </div>
  )
}
