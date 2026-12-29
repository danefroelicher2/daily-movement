import { Still } from '../figure/Figure'
import { illustrations } from '../figure/poses'

export function Thumb({ picture }: { picture: string }) {
  return (
    <span className="thumb" aria-hidden="true">
      {illustrations[picture] && <Still id={picture} tight />}
    </span>
  )
}
