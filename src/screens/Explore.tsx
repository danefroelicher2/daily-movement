import { useEffect, useRef, useState } from 'react'
import { HowTo } from '../components/HowTo'
import { Thumb } from '../components/Thumb'
import { VoteButtons, VoteMark } from '../components/VoteButtons'
import { categories, categoryNames, exerciseById, inCategory } from '../data/exercises'
import type { Category, Exercise } from '../data/types'
import { Motion, shapeOf, Still } from '../figure/Figure'
import { illustrations } from '../figure/poses'
import { nextOpen, tally } from '../lib/explore'
import { go } from '../lib/router'
import { setExploring, useApp } from '../lib/store'

const isCategory = (value: string | undefined): value is Category => categories.includes(value as Category)
const show = (category: Category, id: string) => go(`explore/${category}/${id}`, { replace: true })

/** One type of movement at a time, one movement at a time. The user makes every call. */
export function Explore({ category, id }: { category?: string; id?: string }) {
  const { votes, exploring } = useApp()
  const [menu, setMenu] = useState(false)
  const list = isCategory(category) ? inCategory(category) : []
  const exercise = list.find((e) => e.id === id)

  // Opened without a movement: carry on where this type was left, or at the first one still open.
  const last = exploring === null ? undefined : exerciseById.get(exploring)
  const target = isCategory(category)
    ? id === 'all' || exercise
      ? undefined
      : `${category}/${(nextOpen(list, votes) ?? { id: 'all' }).id}`
    : category === undefined && last
      ? `${last.category}/${last.id}`
      : undefined
  useEffect(() => {
    if (target) go(`explore/${target}`, { replace: true })
  }, [target])
  useEffect(() => {
    if (exercise) setExploring(exercise.id)
  }, [exercise])

  if (target) return null
  if (!isCategory(category)) {
    return (
      <>
        <h1 className="page-title">Explore</h1>
        <p className="explore-intro">Pick a type. Try each movement, then say whether you like it.</p>
        <Menu />
      </>
    )
  }
  const { total, judged, liked } = tally(list, votes)
  return (
    <>
      <header className="explore-head">
        <div>
          <h1>{categoryNames[category]}</h1>
          <p>
            {judged} of {total} decided, {liked} liked
          </p>
        </div>
        <button type="button" className="more" aria-label="Choose a type of movement" onClick={() => setMenu(true)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="5" cy="12" r="2.2" />
            <circle cx="12" cy="12" r="2.2" />
            <circle cx="19" cy="12" r="2.2" />
          </svg>
        </button>
      </header>
      {exercise ? (
        <Card key={exercise.id} category={category} list={list} exercise={exercise} />
      ) : (
        <Everything category={category} list={list} />
      )}
      {menu && <Sheet onClose={() => setMenu(false)} />}
    </>
  )
}

function Card({ category, list, exercise }: { category: Category; list: Exercise[]; exercise: Exercise }) {
  const { votes } = useApp()
  const { id, name, helps } = exercise
  const at = list.indexOf(exercise)
  const onward = () => show(category, nextOpen(list, votes, id)?.id ?? 'all')
  return (
    <article className="guide explore-card">
      <div className="bar" aria-hidden="true">
        <span style={{ width: `${((at + 1) / list.length) * 100}%` }} />
      </div>
      <div className="explore-name">
        <h2>{name}</h2>
        <p>
          {at + 1} of {list.length}
        </p>
      </div>
      <p className="explore-helps">{helps}</p>
      {illustrations[id] && (
        <div className="guide-pictures">
          <Motion id={id} name={name} ratio={Math.max(1.12, shapeOf(id))} />
          <ol className="stills">
            {illustrations[id].poses.map((p, i) => (
              <li key={i}>
                <Still id={id} pose={i} ratio={shapeOf(id)} arrows label={p.label} />
                <p>
                  {i + 1}. {p.label}
                </p>
              </li>
            ))}
          </ol>
        </div>
      )}
      <HowTo exercise={exercise} />
      <a className="text-button list-link" href={`#/explore/${category}/all`}>
        See all {list.length} in a list
      </a>
      <div className="explore-bar">
        <button type="button" aria-label="Previous movement" disabled={at === 0} onClick={() => show(category, list[at - 1].id)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" />
          </svg>
        </button>
        <VoteButtons id={id} onVote={onward} />
        <button
          type="button"
          aria-label="Next movement, decide later"
          onClick={() => show(category, list[at + 1]?.id ?? 'all')}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </article>
  )
}

function Everything({ category, list }: { category: Category; list: Exercise[] }) {
  const { votes } = useApp()
  const open = nextOpen(list, votes)
  const left = list.length - tally(list, votes).judged
  return (
    <>
      <p className="explore-intro">
        {left === 0
          ? 'You have made a call on every one. Tap any to look again or change your mind.'
          : `${left} still to decide.`}
      </p>
      {open && (
        <button type="button" className="button" onClick={() => show(category, open.id)}>
          Carry on
        </button>
      )}
      <ul className="rows explore-list">
        {list.map((e) => (
          <li key={e.id}>
            <a className="row-main" href={`#/explore/${category}/${e.id}`}>
              <Thumb picture={e.id} />
              <span className="row-text">
                <strong>{e.name}</strong>
                <span>{e.helps}</span>
              </span>
              {votes[e.id] && (
                <>
                  <VoteMark vote={votes[e.id]} />
                  <span className="sr">{votes[e.id] === 'like' ? 'Liked' : 'Disliked'}</span>
                </>
              )}
            </a>
          </li>
        ))}
      </ul>
    </>
  )
}

function Menu({ onPick }: { onPick?: () => void }) {
  const { votes } = useApp()
  const all = Object.values(votes)
  const liked = all.filter((v) => v === 'like').length
  return (
    <ul className="rows">
      {categories.map((c) => {
        const list = inCategory(c)
        const t = tally(list, votes)
        return (
          <li key={c}>
            <a className="row-main" href={`#/explore/${c}`} onClick={onPick}>
              <Thumb picture={list[0].id} />
              <span className="row-text">
                <strong>{categoryNames[c]}</strong>
                <span>
                  {t.judged === 0 ? `${t.total} movements` : `${t.judged} of ${t.total} decided, ${t.liked} liked`}
                </span>
              </span>
            </a>
          </li>
        )
      })}
      <li>
        <a className="row-main menu-link" href="#/likes" onClick={onPick}>
          <strong>My likes and dislikes</strong>
          <span>
            {liked} liked, {all.length - liked} disliked
          </span>
        </a>
      </li>
      <li>
        <a className="row-main menu-link" href="#/library" onClick={onPick}>
          <strong>Search every movement</strong>
        </a>
      </li>
    </ul>
  )
}

function Sheet({ onClose }: { onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    return () => dialog?.close()
  }, [])
  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby="sheet-title"
      onCancel={onClose}
      // A tap on the dimmed page lands on the dialog itself, never on something inside it.
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="sheet-body">
        <div className="sheet-head">
          <h2 id="sheet-title">Types of movement</h2>
          <button type="button" className="text-button" onClick={onClose}>
            Close
          </button>
        </div>
        <Menu onPick={onClose} />
      </div>
    </dialog>
  )
}
