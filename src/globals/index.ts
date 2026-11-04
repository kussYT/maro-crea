import type { Field, GlobalBeforeChangeHook, GlobalConfig } from 'payload'
import { APIError } from 'payload'

import { adminOnly, editorialGlobalAccess } from '../access/content'
import { isAdmin } from '../access/roles'
import { publicationAuthorizedField, seoFields, stepsField } from '../collections/fields'
import { assertMediaReady } from '../lib/guards'
import { syncPublicMedia } from '../lib/media'
import { asLoose, isPublishing, relationId, textOf, type Loose } from '../lib/records'
import { maxLength, optionalEmail, optionalHttps } from '../lib/validation'

function prepareGlobal(mediaKey?: string | string[]): GlobalBeforeChangeHook {
  const mediaKeys = mediaKey ? (Array.isArray(mediaKey) ? mediaKey : [mediaKey]) : []
  return async ({ data, global, originalDoc, req }) => {
    const next = { ...data } as Loose
    const previous = asLoose(originalDoc)
    if (!isPublishing(next, previous)) return next
    if ((next.publicationAuthorized ?? previous.publicationAuthorized) !== true) {
      throw new APIError('La publication exige la confirmation des droits.', 400)
    }
    if (global.slug === 'site-settings') {
      const title = textOf(next, previous, 'title')
      if (title.length < 1 || title.length > 40) {
        throw new APIError('Le titre du site doit contenir 1 à 40 caractères.', 400)
      }
    }
    const mediaIds = mediaKeys.flatMap((key) => {
      const media = relationId(next[key] !== undefined ? next[key] : previous[key])
      return media ? [media] : []
    })
    if (mediaIds.length > 0) await assertMediaReady(req, mediaIds)
    return next
  }
}

const sync = async ({ req }: { req: Parameters<GlobalBeforeChangeHook>[0]['req'] }) => {
  await syncPublicMedia(req)
}

function editorial(slug: string, label: string, fields: Field[], mediaKey?: string | string[]): GlobalConfig {
  return {
    slug,
    label,
    versions: { drafts: true },
    access: editorialGlobalAccess,
    hooks: {
      beforeChange: [prepareGlobal(mediaKey)],
      afterChange: [sync],
    },
    fields,
  }
}

export const Home = editorial(
  'home',
  'Accueil',
  [
    {
      name: 'promise',
      label: 'Promesse',
      type: 'textarea',
      validate: maxLength(140),
    },
    {
      name: 'intro',
      label: 'Introduction',
      type: 'textarea',
      validate: maxLength(500),
    },
    {
      name: 'heroImage',
      label: 'Image d’ouverture',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description:
          'Visuel du parcours particuliers, et repli de l’autre parcours. Absent tant qu’une photo autorisée n’est pas choisie.',
      },
    },
    {
      name: 'heroSecondary',
      label: 'Second visuel d’ouverture',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description:
          'Facultatif. Visuel du parcours professionnels. S’il est vide, le premier visuel est conservé pour les deux univers.',
      },
    },
    { name: 'particuliersTitle', label: 'Titre du parcours particuliers', type: 'text', validate: maxLength(60) },
    { name: 'particuliersText', label: 'Texte du parcours particuliers', type: 'textarea', validate: maxLength(240) },
    { name: 'professionnelsTitle', label: 'Titre du parcours professionnels', type: 'text', validate: maxLength(60) },
    { name: 'professionnelsText', label: 'Texte du parcours professionnels', type: 'textarea', validate: maxLength(240) },
    { name: 'aboutTeaser', label: 'Teaser à propos', type: 'textarea', validate: maxLength(300) },
    { name: 'contactInvitation', label: 'Invitation au contact', type: 'textarea', validate: maxLength(200) },
    {
      name: 'contactImage',
      label: 'Photographie de contact',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'Facultative. Visuel de la section Contact en bas de l’accueil. Absente tant qu’une photo autorisée n’est pas choisie.',
      },
    },
    publicationAuthorizedField(),
    ...seoFields(),
  ],
  ['heroImage', 'heroSecondary', 'contactImage'],
)

export const ParticuliersPage = editorial('particuliers-page', 'Page Particuliers', [
  { name: 'intro', label: 'Introduction', type: 'textarea', validate: maxLength(500) },
  {
    name: 'sessionTypes',
    label: 'Types de séances',
    type: 'array',
    maxRows: 8,
    fields: [
      {
        name: 'title',
        label: 'Titre',
        type: 'text',
        required: true,
        validate: (value: unknown) => {
          if (typeof value !== 'string' || value.trim().length < 1 || value.trim().length > 60) {
            return 'Entre 1 et 60 caractères.'
          }
          return true
        },
      },
      { name: 'text', label: 'Texte', type: 'textarea', validate: maxLength(240) },
      {
        name: 'categorySlug',
        label: 'Slug de catégorie',
        type: 'text',
        admin: { description: 'Lien de filtre, utilisé quand la page Réalisations saura le lire.' },
      },
    ],
  },
  stepsField('steps', 'Déroulement', 6, 400),
  { name: 'options', label: 'Options', type: 'textarea', validate: maxLength(500) },
  publicationAuthorizedField(),
  ...seoFields(),
])

export const ProfessionnelsPage = editorial('professionnels-page', 'Page Professionnels', [
  { name: 'intro', label: 'Introduction', type: 'textarea', validate: maxLength(500) },
  stepsField('method', 'Méthode', 6, 400),
  publicationAuthorizedField(),
  ...seoFields(),
])

export const About = editorial(
  'about',
  'À propos',
  [
    {
      name: 'portrait',
      label: 'Portrait principal',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'Photographie de Romane. Tant qu’elle n’est pas publiée, la page affiche un visuel sans visage.',
      },
    },
    {
      name: 'headline',
      label: 'Titre de présentation',
      type: 'text',
      validate: maxLength(120),
      admin: {
        description: 'Laisser vide pour conserver « Derrière Maro Créa, il y a Romane. »',
      },
    },
    {
      name: 'presentation',
      label: 'Texte de présentation',
      type: 'textarea',
      validate: maxLength(800),
      admin: {
        description: 'Phrase d’introduction du premier écran. Vide : le texte provisoire reste affiché.',
      },
    },
    {
      name: 'visionImage',
      label: 'Photographie secondaire',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'Image de la section « Ma vision » : appareil, matériel ou coulisses. Vide : un visuel du site est affiché.',
      },
    },
    {
      name: 'story',
      label: 'Texte de vision',
      type: 'textarea',
      validate: maxLength(1200),
      admin: {
        description: 'Paragraphe de la section « Ma vision ». À remplacer par vos mots. Vide : le texte provisoire reste affiché.',
      },
    },
    {
      name: 'approach',
      label: 'Texte d’approche',
      type: 'textarea',
      validate: maxLength(800),
      admin: {
        description: 'Court paragraphe à côté de l’accroche. Vide : le texte provisoire reste affiché.',
      },
    },
    {
      name: 'activities',
      label: 'Accroche',
      type: 'textarea',
      validate: maxLength(500),
      admin: {
        description: 'Grande phrase de la section approche. Ce n’est pas une citation, et aucune signature n’est ajoutée. Vide : la phrase provisoire reste affichée.',
      },
    },
    publicationAuthorizedField(),
    ...seoFields(),
  ],
  ['portrait', 'visionImage'],
)

export const ContactPage = editorial('contact-page', 'Page Contact', [
  {
    name: 'headline',
    label: 'Titre',
    type: 'text',
    validate: maxLength(120),
    admin: { description: 'Laisser vide pour conserver « Parlons de votre projet. »' },
  },
  {
    name: 'intro',
    label: 'Texte d’introduction',
    type: 'textarea',
    validate: maxLength(500),
    admin: {
      description: 'Texte du bandeau. Vide : le texte provisoire reste affiché. Ne pas y promettre un délai de réponse.',
    },
  },
  {
    name: 'aside',
    label: 'Texte d’accompagnement',
    type: 'textarea',
    validate: maxLength(500),
    admin: { description: 'Texte à gauche du formulaire. Vide : le texte provisoire reste affiché.' },
  },
  {
    name: 'faqs',
    label: 'Questions fréquentes',
    type: 'array',
    maxRows: 8,
    admin: {
      description:
        'Uniquement des réponses validées. La section reste masquée tant qu’aucune réponse n’est publiée. Ne pas inventer de délais, de prix ou de conditions.',
    },
    fields: [
      { name: 'question', label: 'Question', type: 'text', required: true, validate: maxLength(140) },
      { name: 'answer', label: 'Réponse', type: 'textarea', required: true, validate: maxLength(800) },
    ],
  },
  publicationAuthorizedField(),
  ...seoFields(),
])

export const Coordinates = editorial('coordinates', 'Coordonnées', [
  {
    name: 'publicEmail',
    label: 'E-mail public',
    type: 'text',
    validate: optionalEmail,
    admin: { description: 'Peut différer de la destination technique du formulaire.' },
  },
  { name: 'publicPhone', label: 'Téléphone public', type: 'text', validate: maxLength(30) },
  { name: 'area', label: 'Zone', type: 'text', validate: maxLength(160) },
  { name: 'googleUrl', label: 'Lien Google', type: 'text', validate: optionalHttps },
  {
    name: 'socials',
    label: 'Réseaux',
    type: 'array',
    maxRows: 6,
    fields: [
      {
        name: 'platform',
        label: 'Réseau',
        type: 'select',
        required: true,
        options: [
          { label: 'Instagram', value: 'instagram' },
          { label: 'Facebook', value: 'facebook' },
          { label: 'LinkedIn', value: 'linkedin' },
          { label: 'YouTube', value: 'youtube' },
          { label: 'TikTok', value: 'tiktok' },
          { label: 'Autre', value: 'autre' },
        ],
      },
      {
        name: 'url',
        label: 'URL',
        type: 'text',
        required: true,
        validate: (value: unknown) => {
          const result = optionalHttps(value)
          return result === true && value ? true : 'URL https requise.'
        },
      },
    ],
  },
  publicationAuthorizedField(),
])

export const Legal = editorial('legal', 'Pages légales', [
  {
    name: 'mentions',
    label: 'Mentions légales',
    type: 'textarea',
    validate: maxLength(20000),
    admin: {
      description: 'Texte simple, sans mise en forme. Vide tant que les informations d’éditeur et d’hébergement ne sont pas fournies.',
    },
  },
  {
    name: 'privacy',
    label: 'Confidentialité',
    type: 'textarea',
    validate: maxLength(20000),
    admin: { description: 'Texte simple. Aucun texte juridique de remplacement.' },
  },
  publicationAuthorizedField(),
])

export const SiteSettings = editorial(
  'site-settings',
  'Réglages du site',
  [
    {
      name: 'title',
      label: 'Titre du site',
      type: 'text',
      validate: (value: unknown) => {
        if (value == null || value === '') return true
        if (typeof value !== 'string' || value.trim().length < 1 || value.trim().length > 40) {
          return 'Entre 1 et 40 caractères.'
        }
        return true
      },
    },
    {
      name: 'description',
      label: 'Description de repli',
      type: 'textarea',
      validate: maxLength(160),
    },
    {
      name: 'shareImage',
      label: 'Image de partage',
      type: 'upload',
      relationTo: 'media',
    },
    publicationAuthorizedField(),
  ],
  'shareImage',
)

export const InternalSettings: GlobalConfig = {
  slug: 'internal-settings',
  label: 'Réglages internes',
  admin: {
    hidden: ({ user }) => !isAdmin(user),
    description: 'Réservé au compte VersaTech. La destination du formulaire reste vide tant qu’elle n’est pas confirmée.',
  },
  access: {
    read: adminOnly,
    update: adminOnly,
  },
  fields: [
    {
      name: 'formRecipient',
      label: 'Destination du formulaire',
      type: 'text',
      validate: optionalEmail,
      access: {
        read: ({ req }) => isAdmin(req.user),
        update: ({ req }) => isAdmin(req.user),
      },
    },
  ],
}
