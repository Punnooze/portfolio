import { HOST, USER } from '@/lib/site.config'

/**
 * Every route's eyebrow, as a line of the same session.
 *
 * The pages used to open on a bare `/about` in mono, which said where you were
 * and nothing else. The tracker already locks "landing → boot → console is one
 * continuous session"; this is that idea finally reaching the four routes that
 * never got it. Same `.ps` colouring as the console transcript, so the two can
 * never disagree about what the prompt looks like.
 *
 * Server component — it is static text, and there is nothing here to hydrate.
 */
export function Prompt({ cmd }: { cmd: string }) {
  return (
    <span className="peyebrow">
      <span className="ps">
        {USER}@<b>{HOST}</b>:~$
      </span>{' '}
      <i>{cmd}</i>
    </span>
  )
}
