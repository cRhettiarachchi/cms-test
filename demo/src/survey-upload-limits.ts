import { ValidationError, type CollectionBeforeValidateHook } from 'payload'
import type { FormSubmission } from '../payload-types'
import { isSurveyImage, megabyte } from './survey-images'

// Check the complete multipart selection before the form builder creates media records.
export const checkSurveyUploads: CollectionBeforeValidateHook<FormSubmission> = async ({ data, operation, req }) => {
  if (operation !== 'create' || !data?.form) return
  const form = await req.payload.findByID({
    collection: 'forms', id: typeof data.form === 'object' ? data.form.id : data.form,
    depth: 0, req, overrideAccess: false, select: { fields: true },
  })
  for (const field of form.fields ?? []) {
    if (field.blockType !== 'upload' || !field.imageGallery) continue
    const entry = req.files?.[field.name]
    const files = Array.isArray(entry) ? entry : entry ? [entry] : []
    let message = ''
    if (!files.length && data.submissionData?.some(row => row.field === field.name && row.value)) {
      message = 'Choose the images to attach to this response.'
    } else if (field.maxFiles && files.length > field.maxFiles) {
      message = 'Choose up to ' + field.maxFiles + ' images.'
    } else if (files.some(file => !isSurveyImage(file.name, file.mimetype))) {
      message = 'Choose an image file.'
    } else if (field.maxTotalMB && files.reduce((size, file) => size + file.size, 0) > field.maxTotalMB * megabyte) {
      message = 'Images must total ' + field.maxTotalMB + ' MB or less.'
    }
    if (message) throw new ValidationError({ errors: [{ path: field.name, message }] })
  }
}
