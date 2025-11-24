import React, { useEffect, useMemo, useState } from 'react'

const USERS_API = 'https://jsonplaceholder.typicode.com/users'
const userPostsUrl = (id) => `https://jsonplaceholder.typicode.com/users/${id}/posts`

export default function UserManagement() {
  const [users, setUsers] = useState([])
  const [usersLoading, setUsersLoading] = useState(false)
  const [usersError, setUsersError] = useState(null)

  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')

  const [selectedUserId, setSelectedUserId] = useState(null)

  const [posts, setPosts] = useState([])
  const [postsLoading, setPostsLoading] = useState(false)
  const [postsError, setPostsError] = useState(null)

  // Effect 1: fetch users on mount
  useEffect(() => {
    const ac = new AbortController()
    setUsersLoading(true)
    setUsersError(null)

    fetch(USERS_API, { signal: ac.signal })
      .then((r) => {
        if (!r.ok) throw new Error('Failed to fetch users')
        return r.json()
      })
      .then((data) => setUsers(data))
      .catch((err) => {
        if (err.name === 'AbortError') return
        setUsersError(err.message || 'Unknown error')
      })
      .finally(() => setUsersLoading(false))

    return () => ac.abort()
  }, [])

  // Effect 2: debounce search input
  useEffect(() => {
    const id = setTimeout(() => setDebouncedSearch(search.trim()), 300)
    return () => clearTimeout(id)
  }, [search])

  // Effect 3: fetch posts when selectedUserId changes
  useEffect(() => {
    if (selectedUserId == null) {
      setPosts([])
      setPostsError(null)
      setPostsLoading(false)
      return
    }

    const ac = new AbortController()
    setPostsLoading(true)
    setPostsError(null)

    fetch(userPostsUrl(selectedUserId), { signal: ac.signal })
      .then((r) => {
        if (!r.ok) throw new Error('Failed to fetch posts')
        return r.json()
      })
      .then((data) => setPosts(data))
      .catch((err) => {
        if (err.name === 'AbortError') return
        setPostsError(err.message || 'Unknown error')
      })
      .finally(() => setPostsLoading(false))

    return () => ac.abort()
  }, [selectedUserId])

  // Effect 4: apply dark-mode class to body while this component is mounted
  useEffect(() => {
    const cls = 'user-management-dark'
    document.body.classList.add(cls)
    return () => document.body.classList.remove(cls)
  }, [])

  const filteredUsers = useMemo(() => {
    if (!debouncedSearch) return users
    const q = debouncedSearch.toLowerCase()
    return users.filter((u) => (u.name || '').toLowerCase().includes(q) || (u.email || '').toLowerCase().includes(q))
  }, [users, debouncedSearch])

  const selectedUser = users.find((u) => u.id === selectedUserId) || null

  return (
    <div className="um-root">
      <aside className="um-sidebar">
        <h2>Users</h2>
        <input
          aria-label="Search users"
          className="um-search"
          placeholder="Search by name or email"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {usersLoading && <div className="um-info">Loading users...</div>}
        {usersError && <div className="um-error">Error: {usersError}</div>}

        {!usersLoading && !usersError && (
          <ul className="um-list">
            {filteredUsers.length === 0 && <li className="um-empty">No users match.</li>}
            {filteredUsers.map((u) => (
              <li
                key={u.id}
                className={`um-item ${selectedUserId === u.id ? 'selected' : ''}`}
                onClick={() => setSelectedUserId(u.id)}
              >
                <div className="um-item-name">{u.name}</div>
                <div className="um-item-email">{u.email}</div>
              </li>
            ))}
          </ul>
        )}
      </aside>

      <main className="um-main">
        {!selectedUser && <div className="um-welcome">Select a user to view details</div>}

        {selectedUser && (
          <section className="um-usercard">
            <h3>{selectedUser.name}</h3>
            <div className="um-row"><strong>Email:</strong> {selectedUser.email}</div>
            <div className="um-row"><strong>Phone:</strong> {selectedUser.phone}</div>
            <div className="um-row"><strong>Website:</strong> {selectedUser.website}</div>
            <div className="um-row"><strong>Company:</strong> {selectedUser.company?.name}</div>
            <div className="um-row"><strong>Address:</strong> {selectedUser.address && `${selectedUser.address.suite}, ${selectedUser.address.street}, ${selectedUser.address.city}`}</div>

            <div className="um-posts">
              <h4>Posts</h4>
              {postsLoading && <div className="um-info">Loading posts...</div>}
              {postsError && <div className="um-error">Error: {postsError}</div>}
              {!postsLoading && !postsError && posts.length === 0 && <div className="um-empty">No posts for this user.</div>}
              <ul className="um-post-list">
                {posts.map((p) => (
                  <li key={p.id} className="um-post">
                    <strong>{p.title}</strong>
                    <p>{p.body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
