import { useEffect, useMemo, useState } from 'react'
import { CheckButton } from '../components/CheckButton'
import { RunForm } from '../components/RunForm'
import { Thumb } from '../components/Thumb'
import { format, weekOf, type DateKey } from '../lib/dates'
import { guidedItems, keysOf } from '../lib/guided'
import {
  buildDay,
  checkKeys,
  completion,
  isDone,
  visibleItems,
  type DayRecord,
  type PlannedItem,
  type PlannedSection,
} from '../lib/plan'
import { suggestedChoice } from '../lib/progress'
import { go } from '../lib/router'
import { openDay, setChecked, setChoice, setRun, useApp } from '../lib/store'

export function Today({ date, today }: { date: DateKey; today: DateKey }) {
  const { days } = useApp()
  const future = date > today
  const saved = days.get(date)
  const day = useMemo(() => saved ?? buildDay(date), [saved, date])

  useEffect(() => {
    if (!future) openDay(date)
  }, [date, future])

  const suggestion = useMemo(() => suggestedChoice(days, day), [days, day])
  const { done, total } = completion(day, suggestion)

  return (
    <>
      <header className="day-head">
        <p className="day-date">
          {format(date, { month: 'long', day: 'numeric' })}
          {date === today ? ', today' : ''}
        </p>
        <h1>{format(date, { weekday: 'long' })}</h1>
        <p className="day-focus">{day.focus}</p>
        <div className="day-count">
          <p>
            <strong>{done}</strong> of {total} done
          </p>
          <div className="bar" aria-hidden="true">
            <span style={{ width: `${(done / total) * 100}%` }} />
          </div>
        </div>
      </header>
      <DayStrip date={date} today={today} />
      {date !== today && (
        <p className="notice">
          {future ? 'This day is still ahead, so it is view-only.' : 'You are correcting a past day.'}{' '}
          <a href="#/today">Go to today</a>
        </p>
      )}
      {day.sections.map((section) => (
        <Section key={section.id} day={day} section={section} suggestion={suggestion} locked={future} />
      ))}
    </>
  )
}

function DayStrip({ date, today }: { date: DateKey; today: DateKey }) {
  const { days } = useApp()
  return (
    <nav className="strip" aria-label="Days this week">
      {weekOf(date).map((key) => {
        const record = days.get(key)
        const c = record && completion(record, suggestedChoice(days, record))
        const share = c ? c.done / c.total : 0
        return (
          <a
            key={key}
            href={key === today ? '#/today' : `#/day/${key}`}
            aria-current={key === date ? 'date' : undefined}
            data-today={key === today || undefined}
            data-future={key > today || undefined}
          >
            <b className="sr">
              {format(key, { weekday: 'long', month: 'long', day: 'numeric' })}
              {key === today ? ', today' : ''}
            </b>
            <span aria-hidden="true">{format(key, { weekday: 'short' })}</span>
            <strong aria-hidden="true">{format(key, { day: 'numeric' })}</strong>
            <i>
              <b style={{ width: `${share * 100}%` }} />
            </i>
          </a>
        )
      })}
    </nav>
  )
}

interface SectionProps {
  day: DayRecord
  section: PlannedSection
  suggestion?: string
  locked: boolean
}

function Section({ day, section, suggestion, locked }: SectionProps) {
  const { guided } = useApp()
  const items = visibleItems(day, section, suggestion)
  const steps = guidedItems(day, section.id, suggestion)
  const midway = guided[`${day.date}/${section.id}`]?.keys === keysOf(steps)
  const start = `#/session/${day.date}/${section.id}`
  const picked = section.options ? (day.choice ?? suggestion) : undefined
  const check = (item: PlannedItem, value: boolean) => setChecked(day.date, checkKeys(item), value, picked)
  return (
    <section className="block" aria-labelledby={`h-${section.id}`}>
      <div className="block-head">
        <div>
          <h2 id={`h-${section.id}`}>{section.title}</h2>
          {section.subtitle && <p>{section.subtitle}</p>}
        </div>
        {!locked && (
          <a className="button" href={start} aria-label={`${midway ? 'Resume' : 'Start session'}: ${section.title}`}>
            {midway ? 'Resume' : 'Start session'}
          </a>
        )}
      </div>
      {section.options && (
        <div className="choice" role="group" aria-label="Choose a workout">
          {section.options.map((o) => (
            <button
              key={o.sessionId}
              type="button"
              aria-pressed={o.sessionId === picked}
              disabled={locked}
              onClick={() => setChoice(day.date, o.sessionId)}
            >
              {o.title}
              {o.sessionId === suggestion && <small>Suggested</small>}
            </button>
          ))}
        </div>
      )}
      <ul className="rows">
        {items.map((item) => (
          <Row key={item.key} day={day} item={item} locked={locked} start={start} onCheck={check} />
        ))}
      </ul>
    </section>
  )
}

interface RowProps {
  day: DayRecord
  item: PlannedItem
  locked: boolean
  start: string
  onCheck: (item: PlannedItem, value: boolean) => void
}

function Row({ day, item, locked, start, onCheck }: RowProps) {
  const [open, setOpen] = useState(false)
  const doneCount = item.children?.filter((c) => isDone(day, c)).length ?? 0
  const partly = item.children && doneCount > 0 && doneCount < item.children.length
  const body = (
    <>
      <Thumb picture={item.picture} />
      <span className="row-text">
        {item.time && <span className="row-time">{item.time}</span>}
        <strong>{item.title}</strong>
        <span>{partly ? `${doneCount} of ${item.children!.length} movements` : item.detail}</span>
      </span>
    </>
  )
  return (
    <li>
      <div className="row" data-done={isDone(day, item) || undefined}>
        {item.exerciseId ? (
          <button type="button" className="row-main" onClick={() => go(`exercise/${item.exerciseId}/${day.date}`)}>
            {body}
          </button>
        ) : item.children ? (
          <button type="button" className="row-main" aria-expanded={open} onClick={() => setOpen(!open)}>
            {body}
            <svg className="chevron" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        ) : (
          <div className="row-main">{body}</div>
        )}
        <CheckButton
          label={item.title}
          checked={isDone(day, item)}
          disabled={locked}
          onChange={(value) => onCheck(item, value)}
        />
      </div>
      {item.note && <p className="row-note">{item.note}</p>}
      {item.logsRun && !locked && (
        <RunForm key={day.date} log={day.runs[item.key]} onSave={(log) => setRun(day.date, item.key, log)} />
      )}
      {item.children && open && (
        <ul className="rows nested">
          {item.time && !locked && (
            <li>
              <a className="button quiet nested-start" href={start}>
                Open the Qigong session
              </a>
            </li>
          )}
          {item.children.map((c) => (
            <Row key={c.key} day={day} item={c} locked={locked} start={start} onCheck={onCheck} />
          ))}
        </ul>
      )}
    </li>
  )
}
