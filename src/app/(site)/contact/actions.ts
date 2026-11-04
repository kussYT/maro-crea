'use server'

import { headers } from 'next/headers'

import { loadProjectBySlug, loadServiceByKey } from '@/lib/content/public'
import { mailSubject, mailText, parseContact, type ContactErrors, type ContactValues, emptyValues } from '@/lib/contact/logic'
import { sendMail } from '@/lib/contact/mail'
import { getPayloadClient } from '@/lib/payload'
import { optionalEmail } from '@/lib/validation'
import { beginAttempt, clientKey, endAttempt } from '@/lib/contact/rate'

export type ContactState = {
  status: 'idle' | 'invalid' | 'sent' | 'failed'
  message: string
  errors: ContactErrors
  values: ContactValues
}

const failure = 'Votre message n’a pas pu être envoyé. Veuillez réessayer ou utiliser un autre moyen de contact.'
const success = 'Merci pour votre message. Votre demande a bien été envoyée.'

function text(value: FormDataEntryValue | null): string {
  return typeof value === 'string' ? value : ''
}

async function recipient(): Promise<string | null> {
  try {
    const payload = await getPayloadClient()
    const doc = (await payload.findGlobal({
      slug: 'internal-settings',
      depth: 0,
      overrideAccess: true,
    })) as { formRecipient?: string | null }
    const address = doc.formRecipient?.trim() ?? ''
    if (!address || optionalEmail(address) !== true) return null
    return address
  } catch {
    return null
  }
}

async function contextLines(offre: string, projet: string): Promise<string[]> {
  const lines: string[] = []
  if (offre) {
    const service = await loadServiceByKey(offre)
    if (service?.name) lines.push(`Offre indiquée : ${service.name.replace(/[\r\n]+/g, ' ')}`)
  }
  if (projet) {
    const project = await loadProjectBySlug(projet)
    if (project?.title) lines.push(`Projet indiqué : ${project.title.replace(/[\r\n]+/g, ' ')}`)
  }
  return lines
}

export async function sendContact(_state: ContactState, formData: FormData): Promise<ContactState> {
  const draft = {
    profile: text(formData.get('profile')),
    firstName: text(formData.get('firstName')),
    lastName: text(formData.get('lastName')),
    email: text(formData.get('email')),
    phone: text(formData.get('phone')),
    service: text(formData.get('service')),
    message: text(formData.get('message')),
    offre: text(formData.get('offre')),
    projet: text(formData.get('projet')),
  }
  if (text(formData.get('companyWebsite')).trim()) {
    return { status: 'sent', message: success, errors: {}, values: emptyValues() }
  }
  const parsed = parseContact(draft)
  if (!parsed.ok) {
    return { status: 'invalid', message: '', errors: parsed.errors, values: parsed.values }
  }
  const headerList = await headers()
  const ip = headerList.get('x-forwarded-for')?.split(',')[0]?.trim() || headerList.get('x-real-ip') || 'local'
  const key = clientKey(ip, process.env.PAYLOAD_SECRET || 'maro')
  if (!beginAttempt(key)) {
    return { status: 'failed', message: failure, errors: {}, values: parsed.values }
  }
  try {
    const to = await recipient()
    if (!to) return { status: 'failed', message: failure, errors: {}, values: parsed.values }
    const result = await sendMail({
      to,
      replyTo: parsed.values.email,
      subject: mailSubject(parsed.values.profile, parsed.values.service),
      text: mailText(parsed.values, new Date(), await contextLines(parsed.values.offre, parsed.values.projet)),
    })
    if (!result.ok) return { status: 'failed', message: failure, errors: {}, values: parsed.values }
    return { status: 'sent', message: success, errors: {}, values: emptyValues(parsed.values.profile) }
  } catch {
    return { status: 'failed', message: failure, errors: {}, values: parsed.values }
  } finally {
    endAttempt(key)
  }
}
