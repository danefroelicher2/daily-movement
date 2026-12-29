import { useState } from 'react'
import { BackLink } from '../components/BackLink'
import { LiftLog } from '../components/LiftLog'
import { categoryNames, exerciseById, qigongGuidance } from '../data/exercises'
import { Motion, shapeOf, Still } from '../figure/Figure'
import { illustrations } from '../figure/poses'
import { useApp } from '../lib/store'

/** Opened from a day, the guide also logs that day's sets. From the Library it only teaches. */
export function Guide({ id, date }: { id: string; date?: string }) {
  const { days } = useApp()
  const day = date === undefined ? undefined : days.get(date)
  const planned = day?.sections
    .flatMap((s) => [...s.items, ...(s.options ?? []).flatMap((o) => o.items)])
    .find((i) => i.exerciseId === id && i.track === 'lifting')
  const exercise = exerciseById.get(id)
  const [photo, setPhoto] = useState<'loading' | 'shown' | 'none'>('loading')
  if (!exercise) {
    return (
      <>
        <BackLink fallback="library" />
        <p>This exercise is no longer in the plan.</p>
      </>
    )
  }
  const drawing = illustrations[id]
  const demo = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${exercise.name} proper form`)}`
  return (
    <article className="guide">
      <BackLink fallback="library" />
      <header>
        <p>{categoryNames[exercise.category]}</p>
        <h1>{exercise.name}</h1>
      </header>
      {drawing && (
        <div className="guide-pictures">
          <Motion id={id} name={exercise.name} ratio={Math.max(1.05, shapeOf(id))} />
          <ol className="stills">
            {drawing.poses.map((p, i) => (
              <li key={i}>
                <Still id={id} pose={i} ratio={shapeOf(id)} arrows label={p.label} />
                <p>
                  {i + 1}. {p.label}
                </p>
              </li>
            ))}
          </ol>
          <p className="legend">
            <i aria-hidden="true" /> Area being worked
          </p>
        </div>
      )}
      {photo !== 'none' && (
        <img
          className="guide-photo"
          hidden={photo === 'loading'}
          src={`./exercise-photos/${id}.jpg`}
          alt={`Your photo of ${exercise.name}`}
          onLoad={() => setPhoto('shown')}
          onError={() => setPhoto('none')}
        />
      )}
      <p className="cue">
        <span>Main cue</span>
        {exercise.cue}
      </p>
      {exercise.caution && <p className="alert">{exercise.caution}</p>}
      <Part title="What it helps">
        <p>{exercise.helps}</p>
      </Part>
      <Part title="Setup">
        <p>{exercise.setup}</p>
      </Part>
      <Part title="Steps">
        <ol className="steps">
          {exercise.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
      </Part>
      <Part title="Common mistake">
        <p>{exercise.mistake}</p>
      </Part>
      <Part title="Easier version">
        <p>{exercise.easier}</p>
      </Part>
      {exercise.harder && (
        <Part title="Harder version">
          <p>{exercise.harder}</p>
        </Part>
      )}
      {exercise.category === 'qigong' && (
        <Part title="For every Qigong movement">
          <p>{qigongGuidance}</p>
        </Part>
      )}
      {date && planned?.prescription && (
        <LiftLog
          date={date}
          exerciseId={id}
          sets={planned.prescription.sets}
          timed={planned.prescription.seconds !== undefined}
        />
      )}
      <a className="button quiet demo" href={demo} target="_blank" rel="noreferrer">
        Watch a demo
      </a>
    </article>
  )
}

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="part">
      <h2>{title}</h2>
      {children}
    </section>
  )
}
