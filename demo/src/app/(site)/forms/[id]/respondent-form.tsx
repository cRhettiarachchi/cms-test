'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import Link from 'next/link'
import type { Form, FormFieldBlock } from '@payloadcms/plugin-form-builder/types'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from 'lexical'
import styles from './survey.module.css'
import { countAnswered, responseFields } from './survey-progress'
import { surveyHref, type SurveyLocale } from '../../../../survey-locale'

const labels = {
  en: {
    language: 'Form language', required: 'Required', choose: 'Select an option', progress: 'Form progress',
    answered: (count: number, total: number) => count + ' of ' + total + ' answered',
    submit: 'Submit', submitting: 'Submitting…', success: 'Your response was submitted.', error: 'Could not save your response.',
  },
  ja: {
    language: 'フォームの言語', required: '必須', choose: '選択してください', progress: '回答の進捗',
    answered: (count: number, total: number) => total + '問中' + count + '問回答済み',
    submit: '送信', submitting: '送信中…', success: '回答を送信しました。', error: '回答を送信できませんでした。',
  },
}

function Question({ field, locale }: { field: FormFieldBlock; locale: SurveyLocale }) {
  if (field.blockType === 'message') {
    return <div className={styles.message}><RichText data={field.message as SerializedEditorState} /></div>
  }

  const props = { name: field.name, required: field.required, id: 'q-' + field.name }
  const label = <>{field.label || field.name}{field.required && <span className={styles.required}>{labels[locale].required}</span>}</>
  if (field.blockType === 'checkbox') {
    return <label className={styles.choice}><input {...props} type="checkbox" defaultChecked={field.defaultValue} /><span>{label}</span></label>
  }

  let input
  if (field.blockType === 'upload') {
    input = <input {...props} type="file" multiple={field.multiple} accept={field.mimeTypes?.map(type => type.mimeType).join(',')} />
  } else if (field.blockType === 'select') {
    input = <select {...props} defaultValue={field.defaultValue || ''}>
      <option value="">{field.placeholder || labels[locale].choose}</option>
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

export function RespondentForm({ form, locale }: { form: Form; locale: SurveyLocale }) {
  const copy = labels[locale]
  // Older forms store the stock English caption even when no custom label was set.
  const submitLabel = form.submitButtonLabel && form.submitButtonLabel !== labels.en.submit ? form.submitButtonLabel : copy.submit
  const [complete, setComplete] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const formElement = useRef<HTMLFormElement>(null)
  const confirmation = useRef<HTMLDivElement>(null)
  const [answered, setAnswered] = useState(0)
  const total = responseFields(form.fields ?? []).length

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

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
      const response = await fetch('/api/form-submissions?locale=' + locale, {
        method: 'POST', body, credentials: 'omit', headers: { 'Accept-Language': locale },
      })
      if (!response.ok) {
        const result = await response.json().catch(() => null)
        throw new Error(result?.errors?.[0]?.data?.errors?.[0]?.message || result?.errors?.[0]?.message || copy.error)
      }
      setComplete(true)
      if (form.confirmationType === 'redirect' && form.redirect?.url) {
        const target = new URL(form.redirect.url, window.location.href)
        if (['http:', 'https:'].includes(target.protocol)) window.location.assign(target.href)
      }
    } catch (err) {
      setError(err instanceof Error && !(err instanceof TypeError) ? err.message : copy.error)
    } finally {
      setBusy(false)
    }
  }
  return <main className={styles.page} lang={locale}>
    <div className={styles.content}>
      <div className={styles.topBar}>
        <div className={styles.brand}><span className={styles.mark} aria-hidden="true" />test</div>
        <nav className={styles.languages} aria-label={copy.language}>
          <Link href={surveyHref(form.id, 'en')} hrefLang="en" lang="en" aria-current={locale === 'en' ? 'page' : undefined} scroll={false}>English</Link>
          <Link href={surveyHref(form.id, 'ja')} hrefLang="ja" lang="ja" aria-current={locale === 'ja' ? 'page' : undefined} scroll={false}>日本語</Link>
        </nav>
      </div>
      <header className={styles.header}>
        <div className={styles.cover}>
          <h1>{form.title}</h1>
          <div className={styles.stationery} aria-hidden="true" />
        </div>
        {!complete && total > 0 && <div className={styles.progress}>
          <div className={styles.progressLabel}>
            <label htmlFor="survey-progress">{copy.progress}</label>
            <span>{copy.answered(answered, total)}</span>
          </div>
          <progress id="survey-progress" max={total} value={answered} aria-valuetext={copy.answered(answered, total)} />
        </div>}
      </header>
      {complete ? <div className={styles.confirmation} role="status" tabIndex={-1} ref={confirmation}>
        <span className={styles.check} aria-hidden="true">✓</span>
        {form.confirmationMessage ? <RichText data={form.confirmationMessage} /> : copy.success}
      </div> : <form
        className={styles.card}
        ref={formElement}
        onSubmit={submit}
        onChange={event => setAnswered(countAnswered(form.fields ?? [], new FormData(event.currentTarget)))}
      >
        {(form.fields ?? []).map((field, index) => <Question key={field.blockType === 'message' ? index : field.name} field={field} locale={locale} />)}
        <div className={styles.actions}>
          {error && <p role="alert">{error}</p>}
          <button type="submit" disabled={busy}>{busy ? copy.submitting : submitLabel}</button>
        </div>
      </form>}
    </div>
  </main>
}
