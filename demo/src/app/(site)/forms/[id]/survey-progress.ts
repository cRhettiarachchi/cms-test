import type { FormFieldBlock } from '@payloadcms/plugin-form-builder/types'

export function responseFields(fields: FormFieldBlock[]) {
  return fields.filter(field => field.blockType !== 'message')
}

export function countAnswered(fields: FormFieldBlock[], answers: FormData) {
  return responseFields(fields).filter(field => answers.getAll(field.name).some(value =>
    typeof value === 'string' ? value.trim().length > 0 : value.name.length > 0,
  )).length
}
