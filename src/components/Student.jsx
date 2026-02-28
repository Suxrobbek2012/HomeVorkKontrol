import { useEffect, useState } from "react"
import Shop from "./Shop"

export default function Student({ user }) {
  const [tasks, setTasks] = useState([])
  const [link, setLink] = useState("")

  useEffect(() => {
    fetch("http://localhost:3000/tasks")
      .then(res => res.json())
      .then(setTasks)
  }, [])

  const sendTask = async (taskId) => {
    await fetch("http://localhost:3000/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        taskId,
        studentName: user.name,
        link,
        status: "Yuborildi",
        score: 0,
        comment: ""
      })
    })
    alert("Vazifa yuborildi")
  }

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Vazifalar</h2>

      {tasks.map(t => (
        <div key={t.id} className="card bg-base-200 p-4 mb-3">
          <p>{t.title}</p>
          <input className="input my-2" placeholder="Link" onChange={e=>setLink(e.target.value)} />
          <button className="btn btn-primary" onClick={()=>sendTask(t.id)}>Yuborish</button>
        </div>
      ))}

      <Shop />
    </div>
  )
}
