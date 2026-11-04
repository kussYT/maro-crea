import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import { APIError } from 'payload'

import { staffOnly, visiblePublishedRead } from '../access/content'
import { audienceField, publicationAuthorizedField, seoFields, sortOrderField, textList, visibleField } from './fields'
import { assertMediaReady } from '../lib/guards'
import { syncPublicMedia } from '../lib/media'
import { asLoose, isPublishing, relationId, textOf, type Loose } from '../lib/records'
import { isStableServiceKey } from '../seed/service-keys'
import { maxLength, validateSlug } from '../lib/validation'

const prepareService: CollectionBeforeChangeHook = async ({ data, originalDoc, req }) => {
  const next = { ...data } as Loose
  const previous = asLoose(originalDoc)
  if (previous.key && next.key && next.key !== previous.key) {
    throw new APIError('L’identifiant d’une prestation ne peut pas changer.', 400)
  }
  if (!isPublishing(next, previous)) return next
  const name = textOf(next, previous, 'name')
  const key = textOf(next, previous, 'key')
  const promise = textOf(next, previous, 'promise')
  const description = textOf(next, previous, 'shortDescription')
  const audience = next.audience ?? previous.audience
  const mode = next.pricingMode ?? previous.pricingMode
  const price = textOf(next, previous, 'pricingValue')
  if (name.length < 1 || name.length > 80) throw new APIError('Le nom de la prestation doit contenir 1 à 80 caractères.', 400)
  if (validateSlug(key) !== true) throw new APIError('L’identifiant de la prestation est invalide.', 400)
  if (audience !== 'particuliers' && audience !== 'professionnels') {
    throw new APIError('L’audience de la prestation est requise.', 400)
  }
  if (promise.length < 1 || promise.length > 180) throw new APIError('La promesse doit contenir 1 à 180 caractères.', 400)
  if (description.length < 1 || description.length > 400) {
    throw new APIError('La description courte doit contenir 1 à 400 caractères.', 400)
  }
  if (!['masque', 'sur-devis', 'fixe', 'a-partir-de'].includes(String(mode))) {
    throw new APIError('Le mode tarifaire est requis.', 400)
  }
  if ((mode === 'fixe' || mode === 'a-partir-de') && (price.length < 1 || price.length > 40)) {
    throw new APIError('Le montant affiché est requis pour ce mode tarifaire.', 400)
  }
  if ((next.publicationAuthorized ?? previous.publicationAuthorized) !== true) {
    throw new APIError('La publication exige la confirmation des droits.', 400)
  }
  const image = relationId(next.image !== undefined ? next.image : previous.image)
  if (image) await assertMediaReady(req, [image])
  return next
}

export const Services: CollectionConfig = {
  slug: 'services',
  labels: { singular: 'Prestation', plural: 'Prestations' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'key', 'audience', 'visible', '_status', 'sortOrder'],
    description:
      'Les quatre fiches de lancement ont des textes vides et un tarif masqué. Elles se masquent ; elles ne se suppriment pas.',
  },
  versions: { drafts: true },
  access: {
    create: staffOnly,
    update: staffOnly,
    delete: staffOnly,
    readVersions: staffOnly,
    read: visiblePublishedRead,
  },
  hooks: {
    beforeChange: [prepareService],
    beforeDelete: [
      async ({ id, req }) => {
        const doc = await req.payload.findByID({
          collection: 'services',
          id,
          depth: 0,
          draft: true,
          overrideAccess: true,
        })
        if (isStableServiceKey(doc.key)) {
          throw new APIError(
            `La prestation « ${doc.key} » fait partie du socle. Elle peut être masquée, pas supprimée.`,
            400,
          )
        }
      },
    ],
    afterChange: [async ({ req }) => syncPublicMedia(req)],
    afterDelete: [async ({ req }) => syncPublicMedia(req)],
  },
  fields: [
    {
      name: 'name',
      label: 'Nom',
      type: 'text',
      required: true,
      validate: (value: unknown) => {
        if (typeof value !== 'string' || value.trim().length < 1 || value.trim().length > 80) {
          return 'Entre 1 et 80 caractères.'
        }
        return true
      },
    },
    {
      name: 'key',
      label: 'Identifiant',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      validate: validateSlug,
      admin: {
        description: 'photo-moment, gestion-mensuelle, one-shot, branding-strategy, ou un nouvel identifiant. Il ne change plus ensuite.',
      },
    },
    audienceField(),
    {
      name: 'promise',
      label: 'Promesse',
      type: 'textarea',
      validate: maxLength(180),
    },
    {
      name: 'shortDescription',
      label: 'Description courte',
      type: 'textarea',
      validate: maxLength(400),
    },
    textList('benefits', 'Bénéfices', 8, 160),
    textList('included', 'Inclus', 12, 160),
    textList('options', 'Options', 8, 160),
    {
      name: 'image',
      label: 'Image',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'pricingMode',
      label: 'Mode tarifaire',
      type: 'select',
      defaultValue: 'masque',
      options: [
        { label: 'Masqué', value: 'masque' },
        { label: 'Sur devis', value: 'sur-devis' },
        { label: 'Fixe', value: 'fixe' },
        { label: 'À partir de', value: 'a-partir-de' },
      ],
      admin: {
        description: 'Masqué par défaut. Aucun montant n’est inventé. Sur devis n’est pas une décision de la cliente.',
      },
    },
    {
      name: 'pricingValue',
      label: 'Montant affiché',
      type: 'text',
      validate: maxLength(40),
      admin: {
        description: 'Utilisé seulement pour les modes fixe et à partir de. Laisser vide sinon.',
      },
    },
    {
      name: 'terms',
      label: 'Conditions',
      type: 'textarea',
      validate: maxLength(600),
    },
    sortOrderField(),
    visibleField(),
    publicationAuthorizedField(),
    ...seoFields(),
  ],
}
