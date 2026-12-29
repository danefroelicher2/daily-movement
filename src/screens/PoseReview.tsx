import { exercises } from '../data/exercises'
import { Still } from '../figure/Figure'
import { illustrations } from '../figure/poses'

/** Development only: every pose of every movement on one page, for checking by eye. */
export default function PoseReview() {
  const only = new URLSearchParams(window.location.search).get('only')?.split(',')
  const ids = Object.keys(illustrations).filter((id) => !only || only.includes(id))
  return (
    <div className="review">
      {ids.map((id) => (
        <section key={id}>
          <h2>{id}</h2>
          <p>{exercises.find((e) => e.id === id)?.setup}</p>
          <div>
            {illustrations[id].poses.map((p, i) => (
              <figure key={i} data-pose={`${id}/${i}`}>
                <Still id={id} pose={i} arrows />
                <figcaption>
                  {i + 1}. {p.label}
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
