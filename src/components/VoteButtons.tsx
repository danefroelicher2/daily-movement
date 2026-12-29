import { setVote, useApp, type Vote } from '../lib/store'

const choices: { vote: Vote; label: string; icon: string }[] = [
  { vote: 'dislike', label: 'Dislike', icon: 'M6 6l12 12M18 6L6 18' },
  { vote: 'like', label: 'Like', icon: 'M12 20C5 15 3 11.5 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.5c0 3-2 6.5-9 11.5z' },
]

export function VoteMark({ vote }: { vote: Vote }) {
  return (
    <svg className="vote-mark" data-vote={vote} viewBox="0 0 24 24" aria-hidden="true">
      <path d={choices.find((c) => c.vote === vote)!.icon} />
    </svg>
  )
}

/** Tapping the choice already made takes it back, unless `onVote` moves on to the next movement. */
export function VoteButtons({ id, onVote }: { id: string; onVote?: () => void }) {
  const { votes } = useApp()
  return (
    <div className="votes" role="group" aria-label="Your call">
      {choices.map(({ vote, label }) => (
        <button
          key={vote}
          type="button"
          data-vote={vote}
          aria-pressed={votes[id] === vote}
          onClick={() => {
            setVote(id, votes[id] === vote && !onVote ? null : vote)
            onVote?.()
          }}
        >
          <VoteMark vote={vote} />
          {label}
        </button>
      ))}
    </div>
  )
}
