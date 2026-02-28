import { useState } from "react"
import { useAuth } from "../store/useAuth"

export default function Login() {
  const { login } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")

  const handleLogin = async () => {
    const res = await fetch("http://localhost:3000/users")
    const users = await res.json()

    const user = users.find(
      u => u.email === email && u.password === password
    )

    if (!user) {
      setError("Email yoki parol noto‘g‘ri")
      return
    }

    login(user)
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-base-200">
      <div className="card w-96 bg-base-100 shadow-xl p-6">
        <h2 className="text-2xl font-bold mb-4 text-center">Login</h2>

        {error && <div className="alert alert-error mb-3">{error}</div>}

        <input
          className="input input-bordered mb-3"
          placeholder="Email"
          onChange={e => setEmail(e.target.value)}
        />

        <input
          className="input input-bordered mb-3"
          type="password"
          placeholder="Parol"
          onChange={e => setPassword(e.target.value)}
        />

        <button className="btn btn-primary w-full" onClick={handleLogin}>
          Kirish
        </button>
      </div>
    </div>
  )
}
