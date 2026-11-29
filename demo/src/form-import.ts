import { importExportPlugin } from '@payloadcms/plugin-import-export'
import path from 'node:path'

export const formImport = importExportPlugin({
  collections: [{
    slug: 'forms',
    export: false,
    import: {
      disableJobsQueue: true,
      hooks: {
        before: ({ data }) => data.map(form => ({ ...form, _status: 'draft' })),
      },
    },
  }],
  overrideImportCollection: ({ collection }) => ({
    ...collection,
    fields: collection.fields.map(field => {
      if (field.type === 'text' && field.name === 'collectionSlug') {
        return { ...field, validate: (value: unknown) => value === 'forms' || 'Choose Forms to import.' }
      }
      if (field.type === 'select' && field.name === 'importMode') {
        return { ...field, defaultValue: 'create', options: [{ label: 'Create', value: 'create' }] }
      }
      return field
    }),
    endpoints: (collection.endpoints || []).map(endpoint => ({
      ...endpoint,
      handler: req => req.user ? endpoint.handler(req) : Response.json({ error: 'Sign in to preview forms.' }, { status: 401 }),
    })),
    upload: {
      ...(typeof collection.upload === 'object' ? collection.upload : {}),
      mimeTypes: ['application/json'],
      staticDir: path.resolve(process.env.SURVEY_DATA_DIR || '.', 'form-imports'),
    },
  }),
  // The plugin registers an export collection even when every export action is disabled.
  overrideExportCollection: ({ collection }) => ({
    ...collection,
    access: { create: () => false, read: () => false, update: () => false, delete: () => false },
    admin: { ...collection.admin, hidden: true },
    endpoints: [],
  }),
})
