import { useState } from 'react'
import { Thumb } from '../components/Thumb'
import { categoryNames, exercises } from '../data/exercises'
import type { Category } from '../data/types'
import { go } from '../lib/router'

// Kept while the app is open, so coming back from a guide finds the same list.
const last: { query: string; category: Category | 'all' } = { query: '', category: 'all' }

export function Library() {
  const [query, setQuery] = useState(last.query)
  const [category, setCategory] = useState(last.category)
  last.query = query
  last.category = category

  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const found = exercises.filter((e) => {
    const text = `${e.name} ${e.helps} ${categoryNames[e.category]}`.toLowerCase()
    return (category === 'all' || e.category === category) && words.every((w) => text.includes(w))
  })

  return (
    <>
      <h1 className="page-title">Library</h1>
      <input
        type="search"
        aria-label="Search exercises"
        placeholder="Search by name or body area"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div className="filters" role="group" aria-label="Filter by type">
        {(['all', ...Object.keys(categoryNames)] as (Category | 'all')[]).map((c) => (
          <button key={c} type="button" aria-pressed={c === category} onClick={() => setCategory(c)}>
            {c === 'all' ? 'All' : categoryNames[c]}
          </button>
        ))}
      </div>
      <p className="count" aria-live="polite">
        {found.length === 1 ? '1 exercise' : `${found.length} exercises`}
      </p>
      <ul className="rows">
        {found.map((e) => (
          <li key={e.id}>
            <button type="button" className="row-main" onClick={() => go(`exercise/${e.id}`)}>
              <Thumb picture={e.id} />
              <span className="row-text">
                <strong>{e.name}</strong>
                <span>{e.helps}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
      {found.length === 0 && <p className="notice">Nothing matches. Try a body area, such as calf or back.</p>}
    </>
  )
}
