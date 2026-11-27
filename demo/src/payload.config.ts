import path from 'node:path'
import { buildConfig, type RequiredDataFromCollectionSlug } from 'payload'
import formTemplates from '../fixtures/use-case-sheet.json'
import { migrations } from './migrations'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import sharp from 'sharp'

const dataDir = path.resolve(process.env.SURVEY_DATA_DIR || '.')

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET!,
  admin: {
    user: 'users',
    importMap: { baseDir: path.resolve('src'), importMapFile: path.resolve('src/app/admin/importMap.js') },
  },
  db: sqliteAdapter({
    client: { url: 'file:' + path.join(dataDir, 'survey-demo.sqlite') },
    prodMigrations: migrations,
  }),
  editor: lexicalEditor(),
  sharp,
  collections: [
    { slug: 'users', auth: true, fields: [] },
    {
      slug: 'media',
      access: { read: ({ req }) => Boolean(req.user) },
      upload: { staticDir: path.join(dataDir, 'uploads') },
      fields: [],
    },
  ],
  plugins: [
    formBuilderPlugin({
      fields: { upload: true },
      uploadCollections: ['media'],
      formOverrides: {
        versions: { drafts: true },
        access: { read: ({ req }) => req.user ? true : { _status: { equals: 'published' } } },
        admin: { preview: (doc) => doc.id && doc._status === 'published' ? '/forms/' + doc.id : null },
      },
    }),
  ],
  onInit: async (payload) => {
    const forms = await payload.count({ collection: 'forms' })
    if (forms.totalDocs !== 0) return

    await payload.create({
      collection: 'forms',
      data: formTemplates[0] as RequiredDataFromCollectionSlug<'forms'>,
    })
  },
})
