import 'dotenv/config'

import { sqliteAdapter } from '@payloadcms/db-sqlite'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { en } from 'payload/i18n/en'
import { fr } from 'payload/i18n/fr'
import { buildConfig } from 'payload'
import sharp from 'sharp'

import { Categories } from './collections/Categories'
import { Media } from './collections/Media'
import { Projects } from './collections/Projects'
import { Redirects } from './collections/Redirects'
import { References } from './collections/References'
import { Services } from './collections/Services'
import { Testimonials } from './collections/Testimonials'
import { Users } from './collections/Users'
import {
  About,
  ContactPage,
  Coordinates,
  Home,
  InternalSettings,
  Legal,
  ParticuliersPage,
  ProfessionnelsPage,
  SiteSettings,
} from './globals'
import { sendMail } from './lib/contact/mail'
import { databaseUrl, ensureStorageDirs } from './lib/paths'
import { seedServices } from './seed/services'

const dirname = path.dirname(fileURLToPath(import.meta.url))

ensureStorageDirs()

const serverURL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'

export default buildConfig({
  serverURL,
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: '· Maro Créa',
    },
  },
  collections: [Users, Media, Categories, Services, Projects, Testimonials, References, Redirects],
  globals: [
    Home,
    ParticuliersPage,
    ProfessionnelsPage,
    About,
    ContactPage,
    Coordinates,
    Legal,
    SiteSettings,
    InternalSettings,
  ],
  onInit: seedServices,
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: sqliteAdapter({
    client: {
      url: databaseUrl(),
    },
    push: false,
    wal: true,
  }),
  sharp,
  i18n: {
    supportedLanguages: { fr, en },
    fallbackLanguage: 'fr',
  },
  graphQL: {
    disable: true,
  },
  email: () => ({
    name: 'maro',
    defaultFromAddress: process.env.MAIL_FROM || 'no-reply@localhost',
    defaultFromName: process.env.MAIL_FROM_NAME || 'Maro Créa',
    sendEmail: async (message) => {
      const to = Array.isArray(message.to) ? message.to.find((item) => typeof item === 'string') : message.to
      const result = await sendMail({
        to: typeof to === 'string' ? to : '',
        subject: message.subject || 'Maro Créa',
        text: typeof message.text === 'string' ? message.text : '',
        html: typeof message.html === 'string' ? message.html : undefined,
        replyTo: typeof message.replyTo === 'string' ? message.replyTo : undefined,
      })
      if (!result.ok) throw new Error('Service d’e-mail non configuré.')
      return result
    },
  }),
  cors: [serverURL],
  csrf: [serverURL],
  plugins: [],
})
