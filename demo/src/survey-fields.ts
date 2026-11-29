import type { Block, Field } from 'payload'

const localizedText = (name: string): Field => ({ name, type: 'text', localized: true })
const toggle = (name: string): Field => ({ name, type: 'checkbox' })
const numeric = (name: string, min = 0): Field => ({ name, type: 'number', min })

function extendBlock(block: Block): Block {
  const fields = [...block.fields]
  switch (block.slug) {
    case 'text':
    case 'email':
      fields.push(localizedText('placeholder'), { name: 'autocomplete', type: 'text' }, toggle('keepOnRestart'))
      break
    case 'textarea':
      fields.push(localizedText('placeholder'), numeric('rows', 1))
      break
    case 'number':
      fields.push(localizedText('unit'), numeric('minimum'), numeric('step'), numeric('start'))
      break
    case 'select': {
      const options = fields.find(field => field.type === 'array' && field.name === 'options')
      if (options?.type === 'array') {
        fields[fields.indexOf(options)] = { ...options, fields: [...options.fields,
          { name: 'icon', type: 'select', options: ['globe', 'store', 'flag_jp', 'flag_eu', 'flag_sea', 'flag_global'] },
          { name: 'submissionValue', type: 'text' },
        ] }
      }
      fields.push({ name: 'appearance', type: 'select', options: ['dropdown', 'chips', 'quarters'] },
        toggle('multiple'), toggle('allowOther'), localizedText('otherPlaceholder'), localizedText('help'))
      break
    }
    case 'upload':
      fields.push(toggle('imageGallery'), numeric('maxFiles', 1), numeric('maxTotalMB'), localizedText('help'))
      break
  }
  return { ...block, fields }
}

export function surveyFields(field: Field): Field {
  if (field.type === 'text' && (field.name === 'title' || field.name === 'placeholder')) {
    return { ...field, localized: true }
  }
  if (field.type === 'row') return { ...field, fields: field.fields.map(surveyFields) }
  if (field.type === 'blocks') {
    return { ...field, blocks: [
      ...field.blocks.map(block => extendBlock({ ...block, fields: block.fields.map(surveyFields) })),
      { slug: 'divider', fields: [] },
      { slug: 'timeSaved', fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'withField', label: 'Field name for time with Beachside', type: 'text', required: true },
        { name: 'withoutField', label: 'Field name for time without Beachside', type: 'text', required: true },
        localizedText('emptyText'),
      ] },
    ] }
  }
  return field
}
