import type { Form } from '../../../../../payload-types'

export type SurveyField = NonNullable<Form['fields']>[number]
export type AnswerField = Exclude<SurveyField, { blockType: 'message' | 'divider' | 'timeSaved' }>
export type Answers = Record<string, string | string[]>
export type Uploads = Record<string, File[]>

export function responseFields(fields: SurveyField[]): AnswerField[] {
  return fields.filter((field): field is AnswerField =>
    field.blockType !== 'message' && field.blockType !== 'divider' && field.blockType !== 'timeSaved')
}

export function isAnswered(field: AnswerField, answers: Answers, files: Uploads) {
  if (field.blockType === 'upload') return !!files[field.name]?.length
  if (field.blockType === 'checkbox') return answers[field.name] === 'true'
  const value = answers[field.name]
  return Array.isArray(value) ? value.length > 0 : !!value?.trim()
}

export function savedHours(field: Extract<SurveyField, { blockType: 'timeSaved' }>, answers: Answers) {
  const withValue = answers[field.withField]
  const withoutValue = answers[field.withoutField]
  if (!withValue || !withoutValue) return null
  const withHours = Number(withValue)
  const withoutHours = Number(withoutValue)
  if (!Number.isFinite(withHours) || !Number.isFinite(withoutHours) || withoutHours <= 0) return null
  return {
    hours: Math.round((withoutHours - withHours) * 10) / 10,
    faster: withHours > 0 ? Math.round((withoutHours - withHours) / withHours * 100) : null,
  }
}

export function submissionValue(field: AnswerField, answers: Answers) {
  const value = answers[field.name]
  if (field.blockType === 'checkbox') return String(value === 'true')
  if (field.blockType !== 'select' || !value) return String(value ?? '')
  return (Array.isArray(value) ? value : [value]).map(key => {
    if (field.allowOther && key === '__other') return 'Other: ' + String(answers[field.name + '__other'] ?? '').trim()
    return field.options?.find(option => option.value === key)?.submissionValue || key
  }).join(', ')
}
