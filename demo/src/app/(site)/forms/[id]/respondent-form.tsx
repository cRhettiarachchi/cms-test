'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { Form, FormFieldBlock } from '@payloadcms/plugin-form-builder/types'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from 'lexical'
import styles from './survey.module.css'
import { countAnswered, responseFields } from './survey-progress'

function Question({ field }: { field: FormFieldBlock }) {
  if (field.blockType === 'message') {
    return <div className={styles.message}><RichText data={field.message as SerializedEditorState} /></div>
  }

  const props = { name: field.name, required: field.required, id: 'q-' + field.name }
  const label = <>{field.label || field.name}{field.required && <span className={styles.required}>Required</span>}</>
  if (field.blockType === 'checkbox') {
    return <label className={styles.choice}><input {...props} type="checkbox" defaultChecked={field.defaultValue} /><span>{label}</span></label>
  }

  let input
  if (field.blockType === 'upload') {
    input = <input {...props} type="file" multiple={field.multiple} accept={field.mimeTypes?.map(type => type.mimeType).join(',')} />
  } else if (field.blockType === 'select') {
    input = <select {...props} defaultValue={field.defaultValue || ''}>
      <option value="">{field.placeholder || 'Select an option'}</option>
      {field.options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}
    </select>
  } else if (field.blockType === 'radio') {
    return <fieldset className={styles.radioGroup}><legend>{label}</legend>
      <div className={styles.choices}>{field.options.map(option => <label key={option.value} className={styles.choice}>
        <input name={field.name} type="radio" value={option.value} required={field.required} defaultChecked={field.defaultValue === option.value} />{option.label}
      </label>)}</div>
    </fieldset>
  } else if (field.blockType === 'textarea') {
    input = <textarea {...props} rows={4} defaultValue={field.defaultValue} />
  } else {
    const type: string = ['number', 'email', 'date'].includes(field.blockType) ? field.blockType : 'text'
    input = <input {...props} type={type} defaultValue={field.defaultValue} step={type === 'number' ? 'any' : undefined} />
  }
  return <div className={styles.question}><label htmlFor={props.id}>{label}</label>{input}</div>
}

export function RespondentForm({ form }: { form: Form }) {
  const [complete, setComplete] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const formElement = useRef<HTMLFormElement>(null)
  const confirmation = useRef<HTMLDivElement>(null)
  const [answered, setAnswered] = useState(0)
  const total = responseFields(form.fields ?? []).length

  useEffect(() => {
    function update() {
      if (formElement.current) setAnswered(countAnswered(form.fields ?? [], new FormData(formElement.current)))
    }
    update()
    window.addEventListener('pageshow', update)
    return () => window.removeEventListener('pageshow', update)
  }, [form.fields])

  useEffect(() => {
    if (complete) confirmation.current?.focus()
  }, [complete])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    const entries = new FormData(event.currentTarget)
    const body = new FormData()
    const submissionData: { field: string; value: string }[] = []
    for (const field of form.fields ?? []) {
      if (field.blockType === 'message') continue
      if (field.blockType === 'upload') {
        for (const entry of entries.getAll(field.name)) {
          if (entry instanceof File && entry.name) body.append(field.name, entry)
        }
      } else {
        const value = field.blockType === 'checkbox' ? String(entries.has(field.name)) : entries.get(field.name)
        if (typeof value === 'string' && value !== '') submissionData.push({ field: field.name, value })
      }
    }
    body.append('_payload', JSON.stringify({ form: form.id, submissionData }))
    try {
      const response = await fetch('/api/form-submissions', { method: 'POST', body, credentials: 'omit' })
      if (!response.ok) {
        const result = await response.json().catch(() => null)
        throw new Error(result?.errors?.[0]?.data?.errors?.[0]?.message || result?.errors?.[0]?.message || 'Could not save your response.')
      }
      setComplete(true)
      if (form.confirmationType === 'redirect' && form.redirect?.url) {
        const target = new URL(form.redirect.url, window.location.href)
        if (['http:', 'https:'].includes(target.protocol)) window.location.assign(target.href)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your response.')
    } finally {
      setBusy(false)
    }
  }
  return <main className={styles.page}>
    <div className={styles.content}>
      <div className={styles.brand}><span className={styles.mark} aria-hidden="true" />test</div>
      <header className={styles.header}>
        <div className={styles.cover}>
          <h1>{form.title}</h1>
          <div className={styles.stationery} aria-hidden="true" />
        </div>
        {!complete && total > 0 && <div className={styles.progress}>
          <div className={styles.progressLabel}>
            <label htmlFor="survey-progress">Form progress</label>
            <span>{answered} of {total} answered</span>
          </div>
          <progress id="survey-progress" max={total} value={answered} aria-valuetext={answered + ' of ' + total + ' questions answered'} />
        </div>}
      </header>
      {complete ? <div className={styles.confirmation} role="status" tabIndex={-1} ref={confirmation}>
        <span className={styles.check} aria-hidden="true">✓</span>
        {form.confirmationMessage ? <RichText data={form.confirmationMessage} /> : 'Your response was submitted.'}
      </div> : <form
        className={styles.card}
        ref={formElement}
        onSubmit={submit}
        onChange={event => setAnswered(countAnswered(form.fields ?? [], new FormData(event.currentTarget)))}
      >
        {(form.fields ?? []).map((field, index) => <Question key={index} field={field} />)}
        <div className={styles.actions}>
          {error && <p role="alert">{error}</p>}
          <button type="submit" disabled={busy}>{busy ? 'Submitting…' : form.submitButtonLabel || 'Submit'}</button>
        </div>
      </form>}
    </div>
  </main>
}
