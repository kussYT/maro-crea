export type OutboundMail = {
  to: string
  subject: string
  text: string
  html?: string
  replyTo?: string
}

export type MailConfig = {
  from?: string
  fromName?: string
  resendKey?: string
}

type MailFetcher = (url: string, init: { method: string; headers: Record<string, string>; body: string; signal?: AbortSignal }) => Promise<{ ok: boolean; status: number }>

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function readMailConfig(env: NodeJS.ProcessEnv = process.env): MailConfig {
  return {
    from: env.MAIL_FROM?.trim(),
    fromName: env.MAIL_FROM_NAME?.trim() || 'Maro Créa',
    resendKey: env.RESEND_API_KEY?.trim(),
  }
}

export function mailIsConfigured(config: MailConfig = readMailConfig()): boolean {
  return Boolean(config.from && emailPattern.test(config.from) && config.resendKey)
}

export async function sendMail(
  message: OutboundMail,
  config: MailConfig = readMailConfig(),
  fetcher: MailFetcher = async (url, init) => {
    const response = await fetch(url, init)
    return { ok: response.ok, status: response.status }
  },
): Promise<{ ok: true } | { ok: false; reason: 'unconfigured' | 'rejected' }> {
  if (!mailIsConfigured(config) || !config.from || !config.resendKey) return { ok: false, reason: 'unconfigured' }
  if (!emailPattern.test(message.to)) return { ok: false, reason: 'rejected' }
  if (message.replyTo && !emailPattern.test(message.replyTo)) return { ok: false, reason: 'rejected' }
  const from = `${config.fromName || 'Maro Créa'} <${config.from}>`
  try {
    const response = await fetcher('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${config.resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [message.to],
        reply_to: message.replyTo,
        subject: message.subject.replace(/[\r\n]+/g, ' ').slice(0, 180),
        text: message.text,
        html: message.html,
      }),
      signal: AbortSignal.timeout(10000),
    })
    if (!response.ok) return { ok: false, reason: 'rejected' }
    return { ok: true }
  } catch {
    return { ok: false, reason: 'rejected' }
  }
}
