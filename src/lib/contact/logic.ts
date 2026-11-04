export type Profile = 'particulier' | 'professionnel'

export type ServiceOption = { value: string; label: string }

export const particulierServices: ServiceOption[] = [
  { value: 'mariage', label: 'Mariage' },
  { value: 'grossesse', label: 'Grossesse & naissance' },
  { value: 'famille', label: 'Couple & famille' },
  { value: 'evenements', label: 'Événements de vie' },
  { value: 'autre', label: 'Autre / Je ne sais pas encore' },
]

export const professionnelServices: ServiceOption[] = [
  { value: 'photographie', label: 'Photographie' },
  { value: 'video', label: 'Vidéo' },
  { value: 'contenu', label: 'Création de contenu' },
  { value: 'evenementiel', label: 'Événementiel' },
  { value: 'autre', label: 'Autre / Je ne sais pas encore' },
]

export type ContactValues = {
  profile: Profile
  firstName: string
  lastName: string
  email: string
  phone: string
  service: string
  message: string
  offre: string
  projet: string
}

export type ContactErrors = Partial<Record<'firstName' | 'lastName' | 'email' | 'phone' | 'service' | 'message', string>>

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function servicesFor(profile: Profile): ServiceOption[] {
  return profile === 'professionnel' ? professionnelServices : particulierServices
}

export function profileLabel(profile: Profile): string {
  return profile === 'professionnel' ? 'Professionnel' : 'Particulier'
}

export function serviceLabel(profile: Profile, service: string): string {
  return servicesFor(profile).find((item) => item.value === service)?.label ?? ''
}

export function selectionFromParams(params: { profil?: string; seance?: string; prestation?: string }): {
  profile: Profile
  service: string
} {
  const profil = params.profil === 'particulier' || params.profil === 'professionnel' ? params.profil : null
  const profile: Profile = profil ?? (params.prestation && !params.seance ? 'professionnel' : 'particulier')
  const raw = profile === 'professionnel' ? params.prestation : params.seance
  const service = raw && servicesFor(profile).some((item) => item.value === raw) ? raw : ''
  return { profile, service }
}

function clip(value: unknown, max: number): string {
  if (typeof value !== 'string') return ''
  return value.replace(/\u0000/g, '').trim().slice(0, max)
}

export function emptyValues(profile: Profile = 'particulier'): ContactValues {
  return {
    profile,
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    service: '',
    message: '',
    offre: '',
    projet: '',
  }
}

export function readValues(input: Omit<Partial<ContactValues>, 'profile'> & { profile?: string }): ContactValues {
  const profile: Profile = input.profile === 'professionnel' ? 'professionnel' : 'particulier'
  const service = clip(input.service, 40)
  return {
    profile,
    firstName: clip(input.firstName, 60),
    lastName: clip(input.lastName, 60),
    email: clip(input.email, 180).toLowerCase(),
    phone: clip(input.phone, 30),
    service: servicesFor(profile).some((item) => item.value === service) ? service : '',
    message: clip(input.message, 4000),
    offre: clip(input.offre, 80),
    projet: clip(input.projet, 80),
  }
}

export function parseContact(input: Omit<Partial<ContactValues>, 'profile'> & { profile?: string }): {
  ok: boolean
  values: ContactValues
  errors: ContactErrors
} {
  const values = readValues(input)
  const errors: ContactErrors = {}
  if (values.firstName.length < 1) errors.firstName = 'Indiquez votre prénom.'
  if (values.lastName.length < 1) errors.lastName = 'Indiquez votre nom.'
  if (!emailPattern.test(values.email) || values.email.length < 5) errors.email = 'Indiquez une adresse e-mail valide.'
  if (input.phone && clip(input.phone, 80).length > 30) errors.phone = 'Le téléphone doit tenir en 30 caractères.'
  if (input.service && !values.service) errors.service = 'Cette prestation n’est pas proposée.'
  if (values.message.length < 1) errors.message = 'Écrivez votre message.'
  return { ok: Object.keys(errors).length === 0, values, errors }
}

function line(label: string, value: string): string {
  return `${label} : ${value.replace(/[\r\n]+/g, ' ').trim()}`
}

export function mailSubject(profile: Profile, service: string): string {
  const label = serviceLabel(profile, service)
  const base = `Nouvelle demande Maro Créa — ${profileLabel(profile)}`
  return label ? `${base} — ${label}` : base
}

export function mailText(
  values: ContactValues,
  receivedAt: Date,
  context: string[] = [],
): string {
  const rows = [
    line('Prénom', values.firstName),
    line('Nom', values.lastName),
    line('E-mail', values.email),
    values.phone ? line('Téléphone', values.phone) : null,
    line('Profil', profileLabel(values.profile)),
    line('Prestation', serviceLabel(values.profile, values.service) || 'Non précisée'),
    ...context.map((item) => item.replace(/[\r\n]+/g, ' ').trim()),
    '',
    'Message :',
    values.message.trim(),
    '',
    `Reçu le : ${new Intl.DateTimeFormat('fr-FR', { dateStyle: 'full', timeStyle: 'short', timeZone: 'Europe/Paris' }).format(receivedAt)}`,
  ]
  return rows.filter((item) => item !== null).join('\n')
}
