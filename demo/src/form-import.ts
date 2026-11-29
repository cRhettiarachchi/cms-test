import { importExportPlugin } from '@payloadcms/plugin-import-export'
import { isolateObjectProperty, type CollectionBeforeOperationHook } from 'payload'
import path from 'node:path'

// The import plugin splits top-level locale maps into separate writes. A form
// also has translations nested in blocks and options. Write those in the same
// transaction and draft version using Payload's all-locales operation.
export const readLocalizedTemplate: CollectionBeforeOperationHook<'forms'> = ({ args, operation }) => {
  if (operation !== 'create' || !('data' in args) || !('localizedTemplate' in args.data)) return
  const template = args.data.localizedTemplate
  if (!template || typeof template !== 'object') return
  const req = isolateObjectProperty(args.req, 'locale')
  req.locale = 'all'
  return { ...args, req, data: { ...template, _status: args.data._status } }
}

export const formImport = importExportPlugin({
  collections: [{
    slug: 'forms',
    export: false,
    import: {
      disableJobsQueue: true,
      hooks: {
        before: ({ data }) => data.map(form => ({
          ...('title' in form && typeof form.title === 'object' && form.title !== null ? { localizedTemplate: form } : form),
          _status: 'draft',
        })),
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
