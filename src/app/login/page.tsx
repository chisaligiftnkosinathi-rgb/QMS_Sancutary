"use client"

import { useState } from "react"

export default function LoginPage() {
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    alert(`🙏 Welcome, ${username}. May you enter reverently.`)
  }

  return (
    <div className="max-w-md mx-auto bg-white shadow-lg p-6 rounded-2xl">
      <h1 className="text-2xl font-bold text-center mb-4">🔑 Login Gate</h1>
      <p className="text-center italic mb-6">“Enter His gates with thanksgiving, and His courts with praise.”</p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="text"
          placeholder="Enter your name"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="w-full border p-2 rounded-lg"
        />

        <input
          type="password"
          placeholder="Enter your secret key"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full border p-2 rounded-lg"
        />

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
        >
          🙏 Enter Sanctuary
        </button>
      </form>
    </div>
  )
}
