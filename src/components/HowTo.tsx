import type { ReactNode } from 'react'
import { qigongGuidance } from '../data/exercises'
import type { Exercise } from '../data/types'

/** Everything there is to read about a movement, in the order it is needed. */
export function HowTo({ exercise }: { exercise: Exercise }) {
  const demo = `https://www.youtube.com/results?search_query=${encodeURIComponent(`${exercise.name} proper form`)}`
  return (
    <>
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
      <a className="button quiet demo" href={demo} target="_blank" rel="noreferrer">
        Watch a demo
      </a>
    </>
  )
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="part">
      <h2>{title}</h2>
      {children}
    </section>
  )
}
