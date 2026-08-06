import { GH } from './site.config'

/**
 * The last commit, for the status strip — server side, so the visitor's browser
 * never spends a request on it.
 *
 * `revalidate` is the whole hosting story: Next's data cache means GitHub is
 * asked twice an hour no matter how much traffic arrives, which is why this
 * needs no server of its own, no token and no rate-limit handling. The shell's
 * `git log` deliberately does the opposite — it asks from the browser, live,
 * because a command you typed should return what is true now.
 */
/**
 * Commits per day on this repo, for the sparkline on `/`.
 *
 * The series it replaces was invented, on a page whose whole argument is that
 * its numbers are measured — the boot log survives someone opening devtools and
 * the bento cell beside it did not.
 *
 * Daily rather than the weekly `stats/commit_activity` endpoint, which was tried
 * first: this repo is younger than that window, so 23 of its 24 weeks were zero
 * and the honest curve was a flat line with one spike at the end. Days have a
 * shape today and only get denser. One page of commits is the whole history for
 * now and the cap is the ceiling on that — see the note below.
 *
 * ponytail: no pagination. 100 commits back is roughly a season of work and the
 * window is 21 days; page through `Link: rel="next"` if the window ever grows
 * past what one page covers.
 */
export async function commitDays(days = 21): Promise<number[] | null> {
  try {
    const r = await fetch(
      `https://api.github.com/repos/${GH.user}/${GH.repo}/commits?per_page=100`,
      { next: { revalidate: 21600 } },
    )
    if (!r.ok) return null
    const commits = (await r.json()) as { commit: { author: { date: string } } }[]
    if (!Array.isArray(commits) || !commits.length) return null

    const byDay = new Map<string, number>()
    for (const c of commits) {
      const d = c.commit.author.date.slice(0, 10)
      byDay.set(d, (byDay.get(d) ?? 0) + 1)
    }

    /*
     * The window ends today and starts at the first commit, or `days` back,
     * whichever is later. A fixed window was tried and drew the repo's own
     * youth: fifteen flat days of nothing followed by a spike, which is true and
     * unreadable. This way the curve has a shape from the first week and the
     * window widens on its own as the history catches up to it.
     */
    const today = new Date()
    const first = new Date([...byDay.keys()].sort()[0])
    const span = Math.min(days, Math.round((+today - +first) / 86_400_000) + 1)

    // zero-filled inside the window, so a quiet day reads as a quiet day rather
    // than closing the gap and pretending the work was continuous
    const out: number[] = []
    for (let i = span - 1; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      out.push(byDay.get(d.toISOString().slice(0, 10)) ?? 0)
    }
    // a flat zero line is not worth drawing
    return out.some((v) => v > 0) ? out : null
  } catch {
    return null
  }
}

export async function lastCommit(): Promise<{ sha: string; msg: string } | null> {
  try {
    const r = await fetch(
      `https://api.github.com/repos/${GH.user}/${GH.repo}/commits?per_page=1`,
      { next: { revalidate: 1800 } },
    )
    if (!r.ok) return null
    const [c] = (await r.json()) as { sha: string; commit: { message: string } }[]
    return c ? { sha: c.sha.slice(0, 7), msg: c.commit.message.split('\n')[0] } : null
  } catch {
    // the strip has four other things to say — a portfolio does not fail to
    // render because github had a minute
    return null
  }
}
