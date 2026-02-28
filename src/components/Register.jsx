import { useState, useEffect } from "react"

export default function Register() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [groupId, setGroupId] = useState("")
  const [groups, setGroups] = useState([])

  useEffect(() => {
    fetch("http://localhost:3000/groups")
      .then(res => res.json())
      .then(setGroups)
  }, [])

  const register = async () => {
    await fetch("http://localhost:3000/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        email,
        password,
        groupId: Number(groupId),
        points: 0
      })
    })
    alert("Ro‘yxatdan o‘tding")
  }

  return (
    <div className="card bg-base-200 p-6 w-96">
      <h2 className="font-bold text-xl mb-4">Register</h2>
      <input className="input mb-2" placeholder="Ism" onChange={e=>setName(e.target.value)} />
      <input className="input mb-2" placeholder="Email" onChange={e=>setEmail(e.target.value)} />
      <input className="input mb-2" placeholder="Parol" onChange={e=>setPassword(e.target.value)} />
      <select className="select mb-2" onChange={e=>setGroupId(e.target.value)}>
        <option>Guruh tanla</option>
        {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
      </select>
      <button className="btn btn-success" onClick={register}>Ro‘yxatdan o‘tish</button>
    </div>
  )
}
