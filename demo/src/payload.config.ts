import { readFileSync } from 'node:fs'
import path from 'node:path'
import { buildConfig, type RequiredDataFromCollectionSlug } from 'payload'
import formTemplates from '../fixtures/use-case-sheet.json'
import { checkSurveyUploads } from './survey-upload-limits'
import { megabyte } from './survey-images'
import { surveyFields } from './survey-fields'
import { formImport, readLocalizedTemplate } from './form-import'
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
  upload: { limits: { files: 10, fileSize: 35 * megabyte + 1 } },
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
      formSubmissionOverrides: { hooks: { beforeValidate: [checkSurveyUploads] } },
      formOverrides: {
        fields: ({ defaultFields }) => [...defaultFields.map(surveyFields),
          { name: 'anotherLabel', type: 'text', localized: true },
        ],
        hooks: { beforeOperation: [readLocalizedTemplate] },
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
      data: { localizedTemplate: formTemplates[0], _status: 'published' } as unknown as RequiredDataFromCollectionSlug<'forms'>,
    })
  },
})
