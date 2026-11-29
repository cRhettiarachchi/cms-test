import { readFileSync } from 'node:fs'
import path from 'node:path'
import { buildConfig, type Field, type RequiredDataFromCollectionSlug } from 'payload'
import formTemplates from '../fixtures/use-case-sheet.json'
import { formImport } from './form-import'
import { surveyHref } from './survey-locale'
import { migrations as sqliteMigrations } from './migrations'
import { upgradeDevSqlite } from './migrations/support/upgrade-dev-sqlite'
import { migrations as postgresMigrations } from './migrations-postgres'
import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { en } from '@payloadcms/translations/languages/en'
import { ja } from '@payloadcms/translations/languages/ja'
import sharp from 'sharp'

const dataDir = path.resolve(process.env.SURVEY_DATA_DIR || '.')
const s3Bucket = process.env.S3_BUCKET
const usePostgres = Boolean(process.env.PGHOST) || process.env.NODE_ENV === 'production'

// The form builder already localizes question labels, choices and messages.
function localizeFormCopy(field: Field): Field {
  if (field.type === 'text' && (field.name === 'title' || field.name === 'placeholder')) {
    return { ...field, localized: true }
  }
  if (field.type === 'row') return { ...field, fields: field.fields.map(localizeFormCopy) }
  if (field.type === 'blocks') {
    return { ...field, blocks: field.blocks.map(block => ({ ...block, fields: block.fields.map(localizeFormCopy) })) }
  }
  return field
}

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET!,
  i18n: { fallbackLanguage: 'en', supportedLanguages: { en, ja } },
  localization: {
    defaultLocale: 'en',
    locales: [{ code: 'en', label: 'English' }, { code: 'ja', label: '日本語' }],
    fallback: true,
  },
  admin: {
    user: 'users',
    importMap: { baseDir: path.resolve('src'), importMapFile: path.resolve('src/app/admin/importMap.js') },
  },
  db: usePostgres
    ? postgresAdapter({
        pool: {
          ssl: {
            ca: readFileSync(process.env.PGSSLROOTCERT || path.resolve('certs/ap-northeast-1-bundle.pem'), 'utf8'),
            rejectUnauthorized: true,
          },
        },
        disableCreateDatabase: true,
        migrationDir: path.resolve('src/migrations-postgres'),
        prodMigrations: postgresMigrations,
        push: false,
      })
    : sqliteAdapter({
        client: { url: 'file:' + path.join(dataDir, 'survey-demo.sqlite') },
        beforeSchemaInit: [async ({ schema }) => {
          if (process.env.NODE_ENV === 'development' && process.env.PAYLOAD_MIGRATING !== 'true') {
            await upgradeDevSqlite(path.join(dataDir, 'survey-demo.sqlite'))
          }
          return schema
        }],
        prodMigrations: sqliteMigrations,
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
        fields: ({ defaultFields }) => defaultFields.map(localizeFormCopy),
        versions: { drafts: true },
        access: { read: ({ req }) => req.user ? true : { _status: { equals: 'published' } } },
        admin: {
          preview: (doc, { locale }) => doc.id && doc._status === 'published'
            ? surveyHref(String(doc.id), locale === 'ja' ? 'ja' : 'en')
            : null,
        },
      },
    }),
    formImport,
    s3Storage({
      enabled: Boolean(s3Bucket),
      alwaysInsertFields: true,
      bucket: s3Bucket ?? '',
      collections: {
        media: { prefix: 'media' },
        imports: { prefix: 'media/form-imports' },
      },
      config: { region: process.env.AWS_REGION },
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
