import { useState } from 'react'
import { Thumb } from '../components/Thumb'
import { categories, categoryNames, inCategory } from '../data/exercises'
import { useApp, type Vote } from '../lib/store'

const tabs: { vote: Vote; label: string }[] = [
  { vote: 'like', label: 'Liked' },
  { vote: 'dislike', label: 'Disliked' },
]

export function Likes() {
  const { votes } = useApp()
  const [tab, setTab] = useState<Vote>('like')
  const groups = categories
    .map((c) => ({ category: c, list: inCategory(c).filter((e) => votes[e.id] === tab) }))
    .filter((g) => g.list.length > 0)
  const count = (vote: Vote) => Object.values(votes).filter((v) => v === vote).length
  return (
    <>
      <h1 className="page-title">My likes and dislikes</h1>
      <div className="filters" role="group" aria-label="Show">
        {tabs.map((t) => (
          <button key={t.vote} type="button" aria-pressed={t.vote === tab} onClick={() => setTab(t.vote)}>
            {t.label} {count(t.vote)}
          </button>
        ))}
      </div>
      {groups.length === 0 && (
        <p className="notice">
          {tab === 'like' ? 'Nothing liked yet.' : 'Nothing disliked yet.'} <a href="#/explore">Go to Explore</a>
        </p>
      )}
      {groups.map(({ category, list }) => (
        <section key={category} className="block" aria-labelledby={`l-${category}`}>
          <div className="block-head">
            <h2 id={`l-${category}`}>{categoryNames[category]}</h2>
            <p>{list.length}</p>
          </div>
          <ul className="rows">
            {list.map((e) => (
              <li key={e.id}>
                <a className="row-main" href={`#/exercise/${e.id}`}>
                  <Thumb picture={e.id} />
                  <span className="row-text">
                    <strong>{e.name}</strong>
                    <span>{e.helps}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  )
}
