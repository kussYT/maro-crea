import { mailSubject, mailText, parseContact, selectionFromParams } from '../src/lib/contact/logic.ts'
import { sendMail } from '../src/lib/contact/mail.ts'
import { beginAttempt, endAttempt, resetAttempts } from '../src/lib/contact/rate.ts'

const failures = []

function check(name, condition) {
  if (!condition) failures.push(name)
}

const mariage = selectionFromParams({ profil: 'particulier', seance: 'mariage' })
check('mariage profile', mariage.profile === 'particulier' && mariage.service === 'mariage')
const grossesse = selectionFromParams({ profil: 'particulier', seance: 'grossesse' })
check('grossesse', grossesse.service === 'grossesse')
const famille = selectionFromParams({ profil: 'particulier', seance: 'famille' })
check('famille', famille.service === 'famille')
const video = selectionFromParams({ profil: 'professionnel', prestation: 'video' })
check('video', video.profile === 'professionnel' && video.service === 'video')
const contenu = selectionFromParams({ profil: 'professionnel', prestation: 'contenu' })
check('contenu', contenu.service === 'contenu')
const broken = selectionFromParams({ profil: 'inconnu', seance: '../mariage', prestation: 'video' })
check('malformed', broken.profile === 'particulier' && broken.service === '')
const switched = selectionFromParams({ profil: 'particulier', prestation: 'video' })
check('wrong list', switched.service === '')

const missing = parseContact({ profile: 'particulier', firstName: ' ', email: 'pas-un-email', message: '' })
check('required', !missing.ok && Boolean(missing.errors.firstName && missing.errors.email && missing.errors.message))
const kept = parseContact({
  profile: 'professionnel',
  firstName: 'Ada',
  lastName: 'Martin',
  email: 'Ada@Example.com',
  phone: '06 12',
  service: 'video',
  message: 'Bonjour',
})
check('normalize', kept.ok && kept.values.email === 'ada@example.com' && kept.values.service === 'video')
const injected = parseContact({
  profile: 'particulier',
  firstName: 'Ada\nBcc: x',
  lastName: 'Martin',
  email: 'ada@example.com',
  message: 'Bonjour',
  service: 'mariage',
})
const letter = mailText(injected.values, new Date('2026-11-03T09:00:00Z'))
check('newline collapsed', injected.ok && !letter.split('\n').some((row) => row.startsWith('Bcc')))

resetAttempts()
check('rate first', beginAttempt('visitor', 1_000))
check('rate locked while pending', beginAttempt('visitor', 1_001) === false)
endAttempt('visitor')
check('rate after', beginAttempt('visitor', 1_002))
endAttempt('visitor')
for (let index = 0; index < 3; index += 1) {
  beginAttempt('visitor', 2_000 + index)
  endAttempt('visitor')
}
check('rate limit', beginAttempt('visitor', 3_000) === false)
resetAttempts()

const mariageForm = parseContact({
  profile: 'particulier',
  firstName: 'Camille',
  lastName: 'Bernard',
  email: 'Camille.Bernard@Example.com',
  phone: '06 00 00 00 00',
  service: 'mariage',
  message: 'Nous aimerions des photos de cérémonie.',
})
const mariageText = mailText(mariageForm.values, new Date('2026-11-03T09:00:00Z'))
const mariageSubject = mailSubject(mariageForm.values.profile, mariageForm.values.service)
const calls = []
const accepted = await sendMail(
  {
    to: 'studio@example.com',
    replyTo: mariageForm.values.email,
    subject: mariageSubject,
    text: mariageText,
  },
  { from: 'no-reply@example.com', fromName: 'Maro Créa', resendKey: 'test-key' },
  async (url, init) => {
    calls.push({ url, body: JSON.parse(init.body), authorization: init.headers.Authorization })
    return { ok: true, status: 200 }
  },
)
check('mariage form valid', mariageForm.ok === true)
check('mail accepted means resend http ok', accepted.ok === true && accepted.reason === undefined)
check('mail endpoint', calls[0]?.url === 'https://api.resend.com/emails')
check('mail from technical', calls[0]?.body.from === 'Maro Créa <no-reply@example.com>')
check('mail reply to visitor', calls[0]?.body.reply_to === 'camille.bernard@example.com')
check('mail not from visitor', !String(calls[0]?.body.from).includes('camille.bernard@example.com'))
check('mail destination', calls[0]?.body.to?.[0] === 'studio@example.com')
check('mail subject', mariageSubject === 'Nouvelle demande Maro Créa — Particulier — Mariage' && calls[0]?.body.subject === mariageSubject)
check('mail body fields', ['Prénom : Camille', 'Nom : Bernard', 'E-mail : camille.bernard@example.com', 'Téléphone : 06 00 00 00 00', 'Profil : Particulier', 'Prestation : Mariage', 'Nous aimerions des photos de cérémonie.'].every((row) => mariageText.includes(row) && calls[0]?.body.text.includes(row)))
check('authorization stays out of body', !JSON.stringify(calls[0]?.body).includes('test-key'))
const unverified = await sendMail(
  {
    to: 'studio@example.com',
    replyTo: 'camille.bernard@example.com',
    subject: 'Nouvelle demande Maro Créa — Particulier — Mariage',
    text: mariageText,
  },
  { from: 'no-reply@unverified.example', fromName: 'Maro Créa', resendKey: 'test-key' },
  async () => ({ ok: false, status: 403 }),
)
check('unverified domain is not a success', unverified.ok === false && unverified.reason === 'rejected')
const validationError = await sendMail(
  { to: 'studio@example.com', replyTo: 'camille.bernard@example.com', subject: 'Demande', text: mariageText },
  { from: 'no-reply@example.com', fromName: 'Maro Créa', resendKey: 'test-key' },
  async () => ({ ok: false, status: 422 }),
)
check('resend 422 is not a success', validationError.ok === false && validationError.reason === 'rejected')
const missingConfig = await sendMail(
  { to: 'studio@example.com', subject: 'Nouvelle demande', text: 'Bonjour' },
  {},
  async () => {
    throw new Error('network')
  },
)
check('mail unconfigured', missingConfig.ok === false && missingConfig.reason === 'unconfigured')

if (failures.length) {
  console.error(failures.join('\n'))
  process.exit(1)
}
console.log('contact checks ok')
