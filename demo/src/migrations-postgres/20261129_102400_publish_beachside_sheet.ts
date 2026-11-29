import type { MigrateUpArgs } from '@payloadcms/db-postgres'
import type { RequiredDataFromCollectionSlug } from 'payload'
import templates from '../../fixtures/use-case-sheet.json'

export async function up({ payload, req }: MigrateUpArgs) {
  const { totalDocs } = await payload.count({ collection: 'forms', req })
  if (!totalDocs) return // New installations use the normal first-run seed.

  const template = templates[0]
  const published = await payload.find({
    collection: 'forms', req, locale: 'en', depth: 0, pagination: false,
    where: { and: [{ title: { equals: template.title.en } }, { _status: { equals: 'published' } }] },
    select: { fields: true },
  })
  // If this release is reapplied after rollback, keep its published form and responses.
  if (published.docs.some(form => form.fields?.length === template.fields.length &&
    form.fields.every((field, i) => field.blockType === template.fields[i].blockType &&
      (!('name' in field) || field.name === template.fields[i].name)))) return

  await payload.create({
    collection: 'forms', req, draft: false,
    data: { localizedTemplate: template, _status: 'published' } as unknown as RequiredDataFromCollectionSlug<'forms'>,
  })
}

export async function down() {
  // Published surveys can have submissions. Keep both when rolling back this release.
}
