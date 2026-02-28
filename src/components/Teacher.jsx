import { useEffect, useState } from "react"

export default function Teacher() {
  const [subs, setSubs] = useState([])

  useEffect(() => {
    fetch("http://localhost:3000/submissions")
      .then(res => res.json())
      .then(setSubs)
  }, [])

  const grade = async (id) => {
    await fetch(`http://localhost:3000/submissions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "Tekshirildi",
        score: 85,
        comment: "Yaxshi, lekin responsive yo‘q"
      })
    })
    alert("Baholandi")
  }

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Kelgan vazifalar</h2>

      {subs.map(s => (
        <div key={s.id} className="card bg-base-200 p-4 mb-3">
          <p><b>{s.studentName}</b></p>
          <a href={s.link} target="_blank" className="link">Ishni ochish</a>
          <p>Status: {s.status}</p>
          <button className="btn btn-success mt-2" onClick={()=>grade(s.id)}>
            Tekshirdim
          </button>
        </div>
      ))}
    </div>
  )
}
