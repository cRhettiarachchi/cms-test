import config from '@payload-config'
import { getPayload } from 'payload'
import { notFound } from 'next/navigation'
import { headers } from 'next/headers'
import type { Form } from '@payloadcms/plugin-form-builder/types'
import { surveyLocaleHeader } from '../../../../survey-locale'
import { RespondentForm } from './respondent-form'

export const dynamic = 'force-dynamic'
export const metadata = { title: 'test' }

export default async function FormPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  if (!/^[1-9]\d*$/.test(id)) notFound()

  const locale = (await headers()).get(surveyLocaleHeader) === 'ja' ? 'ja' : 'en'
  const payload = await getPayload({ config })
  const result = await payload.find({
    collection: 'forms',
    locale,
    fallbackLocale: locale === 'ja' ? 'en' : 'ja',
    where: { and: [{ id: { equals: Number(id) } }, { _status: { equals: 'published' } }] },
    overrideAccess: false,
    draft: false,
    depth: 0,
    limit: 1,
    select: { title: true, fields: true, submitButtonLabel: true, confirmationMessage: true, confirmationType: true, redirect: true },
  })
  if (!result.docs.length) notFound()

  return <RespondentForm key={id} locale={locale} form={result.docs[0] as unknown as Form} />
}
