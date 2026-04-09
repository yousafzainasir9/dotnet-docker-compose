import { useEffect, useState } from 'react'
import { getUsers, createUser, deleteUser, User } from './userApi'

export default function UserList() {
  const [users, setUsers] = useState<User[]>([])
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getUsers()
      setUsers(data)
    } catch (err) {
      setError('Failed to load users. Is the API running?')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const handleCreate = async () => {
    if (!name.trim() || !email.trim()) return
    try {
      await createUser({ name, email })
      setName('')
      setEmail('')
      await load()
    } catch (err) {
      setError('Failed to create user.')
      console.error(err)
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteUser(id)
      await load()
    } catch (err) {
      setError('Failed to delete user.')
      console.error(err)
    }
  }

  return (
    <div>
      <h2>Users</h2>

      <div style={{ marginBottom: '1rem' }}>
        <input
          placeholder="Name"
          value={name}
          onChange={e => setName(e.target.value)}
        />
        <input
          placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)}
        />
        <button onClick={handleCreate}>Add User</button>
      </div>

      {error && <p style={{ color: 'red' }}>{error}</p>}
      {loading && <p>Loading...</p>}

      <ul>
        {users.map(u => (
          <li key={u.id}>
            <span>
              <strong>{u.name}</strong> — {u.email}
            </span>
            <button onClick={() => handleDelete(u.id)}>Delete</button>
          </li>
        ))}
      </ul>

      {!loading && users.length === 0 && <p>No users yet. Add one above!</p>}
    </div>
  )
}
