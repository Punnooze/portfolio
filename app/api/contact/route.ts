/**
 * The contact form's endpoint. Talks to Resend over plain fetch — the SDK is one
 * POST with a bearer token, so there is nothing to install.
 *
 * Needs RESEND_API_KEY in the environment. Optionally CONTACT_FROM, which must
 * be an address on a domain verified with Resend; without one, Resend's shared
 * onboarding sender still delivers to the account owner's own inbox.
 *
 * ponytail: no rate limiting — honeypot plus length caps. If this starts getting
 * hit, put the limiter in front of it (Vercel firewall or an Upstash counter),
 * not inside it.
 */
const TO = 'punnoosepunnen11@gmail.com'
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const LIMITS = { name: 120, email: 200, message: 4000 }

export async function POST(req: Request) {
  let body: Record<string, unknown>
  try {
    body = await req.json()
  } catch {
    return Response.json({ error: 'malformed request' }, { status: 400 })
  }

  const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '')
  const name = str(body.name)
  const email = str(body.email)
  const message = str(body.message)

  // honeypot: a real visitor never sees this field, so anything in it is a bot.
  // Answer 200 so the bot has nothing to learn from the response.
  if (str(body.company)) return Response.json({ ok: true })

  if (!name || !message || !EMAIL.test(email)) {
    return Response.json({ error: 'name, a real email and a message, please' }, { status: 400 })
  }
  if (name.length > LIMITS.name || email.length > LIMITS.email || message.length > LIMITS.message) {
    return Response.json({ error: 'that is longer than this form accepts' }, { status: 400 })
  }

  const key = process.env.RESEND_API_KEY
  if (!key) {
    console.error('contact: RESEND_API_KEY is not set')
    return Response.json({ error: 'the mailbox is not wired up yet — email me directly' }, { status: 503 })
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      /*
       * `||`, not `??` — an env file that declares CONTACT_FROM and leaves it
       * blank gives an empty string, which ?? happily passes through and Resend
       * rejects with 422 "the domain is invalid".
       * No dots in the display name either: Resend reads `punnoose.dev <…>` as
       * a sender domain and rejects that the same way.
       */
      from: process.env.CONTACT_FROM || 'punnoose portfolio <onboarding@resend.dev>',
      to: TO,
      reply_to: email,
      subject: `punnoose.dev — ${name}`,
      text: `${name} <${email}>\n\n${message}`,
    }),
  })

  if (!res.ok) {
    console.error('contact: resend said', res.status, await res.text())
    return Response.json({ error: 'the send failed — try the email chip instead' }, { status: 502 })
  }
  return Response.json({ ok: true })
}
