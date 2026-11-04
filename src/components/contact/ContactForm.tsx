'use client'

import { useActionState, useEffect, useState } from 'react'

import { sendContact, type ContactState } from '@/app/(site)/contact/actions'
import { servicesFor, type ContactValues, type Profile } from '@/lib/contact/logic'

function PersonIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="8" r="3" />
      <path d="M6.5 18.5c.8-2.6 2.8-3.8 5.5-3.8s4.7 1.2 5.5 3.8" />
    </svg>
  )
}

function WorkIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="4" y="8" width="16" height="10" rx="1.5" />
      <path d="M9 8V6.5A1.5 1.5 0 0 1 10.5 5h3A1.5 1.5 0 0 1 15 6.5V8" />
    </svg>
  )
}

export function ContactForm({
  initial,
  offre,
  projet,
}: {
  initial: ContactValues
  offre: string
  projet: string
}) {
  const [state, action, pending] = useActionState(sendContact, {
    status: 'idle',
    message: '',
    errors: {},
    values: initial,
  } satisfies ContactState)
  const [values, setValues] = useState<ContactValues>({ ...initial, offre, projet })

  useEffect(() => {
    if (state.status === 'invalid' || state.status === 'failed') {
      setValues({ ...state.values, offre, projet })
    }
    if (state.status === 'sent') {
      setValues({ ...state.values, offre: '', projet: '' })
    }
    if (state.status !== 'invalid') return
    const field = (Object.keys(state.errors) as Array<keyof typeof state.errors>)[0]
    if (field) document.getElementById(`contact-${field}`)?.focus()
  }, [state, offre, projet])

  function setProfile(profile: Profile) {
    setValues((current) => ({
      ...current,
      profile,
      service: servicesFor(profile).some((item) => item.value === current.service) ? current.service : '',
    }))
  }

  const options = servicesFor(values.profile)

  return (
    <form id="formulaire" className="contact-form" action={action} noValidate>
      <p className="contact-trap" aria-hidden="true">
        <label htmlFor="companyWebsite">Site web</label>
        <input id="companyWebsite" name="companyWebsite" type="text" tabIndex={-1} autoComplete="off" />
      </p>
      <input type="hidden" name="offre" value={values.offre} />
      <input type="hidden" name="projet" value={values.projet} />
      {state.message ? (
        <p className={state.status === 'sent' ? 'contact-result is-success' : 'contact-result is-error'} role={state.status === 'sent' ? 'status' : 'alert'}>
          {state.message}
        </p>
      ) : null}
      <input type="hidden" name="profile" value={values.profile} />
      <div className="contact-switch" role="radiogroup" aria-label="Profil">
        <button type="button" role="radio" aria-checked={values.profile === 'particulier'} className={values.profile === 'particulier' ? 'is-active' : undefined} onClick={() => setProfile('particulier')}>
          <PersonIcon />
          Particulier
        </button>
        <button type="button" role="radio" aria-checked={values.profile === 'professionnel'} className={values.profile === 'professionnel' ? 'is-active' : undefined} onClick={() => setProfile('professionnel')}>
          <WorkIcon />
          Professionnel
        </button>
      </div>
      <div className="contact-grid">
        <Field id="contact-firstName" name="firstName" label="Prénom" required autoComplete="given-name" value={values.firstName} error={state.errors.firstName} onChange={(firstName) => setValues((current) => ({ ...current, firstName }))} />
        <Field id="contact-lastName" name="lastName" label="Nom" required autoComplete="family-name" value={values.lastName} error={state.errors.lastName} onChange={(lastName) => setValues((current) => ({ ...current, lastName }))} />
        <Field id="contact-email" name="email" label="E-mail" required type="email" autoComplete="email" inputMode="email" value={values.email} error={state.errors.email} onChange={(email) => setValues((current) => ({ ...current, email }))} wide />
        <Field id="contact-phone" name="phone" label="Téléphone" type="tel" autoComplete="tel" inputMode="tel" hint="facultatif" value={values.phone} error={state.errors.phone} onChange={(phone) => setValues((current) => ({ ...current, phone }))} />
        <label className="contact-field" htmlFor="contact-service">
          <span>
            Prestation souhaitée <small>facultatif</small>
          </span>
          <select
            id="contact-service"
            name="service"
            value={values.service}
            aria-invalid={state.errors.service ? true : undefined}
            aria-describedby={state.errors.service ? 'contact-service-error' : undefined}
            onChange={(event) => setValues((current) => ({ ...current, service: event.target.value }))}
          >
            <option value="">Sélectionner une prestation</option>
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {state.errors.service ? <strong id="contact-service-error">{state.errors.service}</strong> : null}
        </label>
        <label className="contact-field is-wide" htmlFor="contact-message">
          <span>
            Votre message <i>*</i>
          </span>
          <textarea
            id="contact-message"
            name="message"
            required
            rows={7}
            value={values.message}
            aria-invalid={state.errors.message ? true : undefined}
            aria-describedby={state.errors.message ? 'contact-message-error' : undefined}
            onChange={(event) => setValues((current) => ({ ...current, message: event.target.value }))}
          />
          {state.errors.message ? <strong id="contact-message-error">{state.errors.message}</strong> : null}
        </label>
      </div>
      <div className="contact-submit">
        <button type="submit" disabled={pending} aria-busy={pending}>
          {pending ? 'Envoi en cours…' : 'Envoyer ma demande'}
          {pending ? null : <span aria-hidden="true">→</span>}
        </button>
      </div>
      <p className="contact-privacy">
        Vos informations sont transmises par e-mail uniquement pour répondre à votre demande. Elles ne sont pas enregistrées sur le site.{' '}
        <a href="/confidentialite">Lire la confidentialité</a>
      </p>
    </form>
  )
}

function Field({
  id,
  name,
  label,
  value,
  error,
  onChange,
  type = 'text',
  required = false,
  wide = false,
  hint,
  autoComplete,
  inputMode,
}: {
  id: string
  name: string
  label: string
  value: string
  error?: string
  onChange: (value: string) => void
  type?: string
  required?: boolean
  wide?: boolean
  hint?: string
  autoComplete?: string
  inputMode?: 'email' | 'tel'
}) {
  return (
    <label className={wide ? 'contact-field is-wide' : 'contact-field'} htmlFor={id}>
      <span>
        {label} {required ? <i>*</i> : null}
        {hint ? <small>{hint}</small> : null}
      </span>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        inputMode={inputMode}
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      {error ? <strong id={`${id}-error`}>{error}</strong> : null}
    </label>
  )
}
