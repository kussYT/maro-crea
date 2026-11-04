import type { CheckboxField, Field, NumberField, SelectField } from 'payload'

import { maxLength } from '../lib/validation'

export function publicationAuthorizedField(): CheckboxField {
  return {
    name: 'publicationAuthorized',
    label: 'Droits confirmés',
    type: 'checkbox',
    defaultValue: false,
    admin: {
      description: 'Confirmation interne. Elle n’est pas affichée sur le site.',
    },
  }
}

export function sortOrderField(): NumberField {
  return {
    name: 'sortOrder',
    label: 'Ordre',
    type: 'number',
    defaultValue: 0,
    admin: {
      description: 'Tri croissant. À égalité, la publication la plus récente passe devant.',
    },
  }
}

export function visibleField(): CheckboxField {
  return {
    name: 'visible',
    label: 'Visible',
    type: 'checkbox',
    defaultValue: false,
    admin: {
      description: 'Une fiche publiée mais masquée ne sort pas dans les listes publiques.',
    },
  }
}

export function audienceField(withAll = false): SelectField {
  return {
    name: 'audience',
    label: 'Audience',
    type: 'select',
    options: [
      { label: 'Particuliers', value: 'particuliers' },
      { label: 'Professionnels', value: 'professionnels' },
      ...(withAll ? [{ label: 'Toutes', value: 'toutes' }] : []),
    ],
  }
}

export function seoFields(): Field[] {
  return [
    {
      name: 'seoTitle',
      label: 'Titre SEO',
      type: 'text',
      validate: maxLength(70),
    },
    {
      name: 'seoDescription',
      label: 'Description SEO',
      type: 'textarea',
      validate: maxLength(160),
    },
  ]
}

export function textList(name: string, label: string, maxRows: number, itemMax: number): Field {
  return {
    name,
    label,
    type: 'array',
    maxRows,
    fields: [
      {
        name: 'text',
        label: 'Texte',
        type: 'text',
        required: true,
        validate: (value: unknown) => {
          if (typeof value !== 'string' || value.trim().length < 1 || value.trim().length > itemMax) {
            return `Entre 1 et ${itemMax} caractères.`
          }
          return true
        },
      },
    ],
  }
}

export function stepsField(name: string, label: string, maxRows: number, textMax: number): Field {
  return {
    name,
    label,
    type: 'array',
    maxRows,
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
      {
        name: 'text',
        label: 'Texte',
        type: 'textarea',
        validate: maxLength(textMax),
      },
    ],
  }
}
