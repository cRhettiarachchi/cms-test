'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { Form } from '../../../../../payload-types'
import { surveyHref, type SurveyLocale } from '../../../../survey-locale'
import { megabyte } from '../../../../survey-images'
import logo from './beachside-logo.svg'
import { surveyCopy, type SurveyCopy } from './survey-copy'
import { Dropdown } from './survey-dropdown'
import { Icon } from './survey-icon'
import { Question } from './survey-question'
import { responseFields, isAnswered, savedHours, submissionValue, type AnswerField, type Answers, type Uploads } from './survey-progress'
import { estimatedBytes, prepareImage } from './survey-upload'
import s from './survey.module.css'

function validate(field: AnswerField, answers: Answers, uploads: Uploads, copy: SurveyCopy) {
  const value = answers[field.name]
  if (field.required && !isAnswered(field, answers, uploads)) {
    if (field.blockType === 'select') return copy.pick
    if (field.blockType === 'upload' && field.imageGallery) return copy.needImage
    return copy.required
  }
  if (field.blockType === 'email' && typeof value === 'string' && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return copy.invalidEmail
  if (field.blockType === 'select' && field.allowOther && (Array.isArray(value) ? value.includes('__other') : value === '__other')
    && !String(answers[field.name + '__other'] ?? '').trim()) return copy.otherError
  if (field.blockType === 'upload' && field.maxTotalMB && estimatedBytes(uploads[field.name] ?? []) > field.maxTotalMB * megabyte) return copy.tooLarge(field.maxTotalMB)
  return ''
}

function defaults(fields: AnswerField[]): Answers {
  return Object.fromEntries(fields.flatMap(field =>
    'defaultValue' in field && field.defaultValue != null ? [[field.name, String(field.defaultValue)]] : []))
}

export function RespondentForm({ form, locale, year }: { form: Omit<Form, 'createdAt'>; locale: SurveyLocale; year: number }) {
  const router = useRouter()
  const fields = form.fields ?? []
  const questions = responseFields(fields)
  const copy = surveyCopy[locale]
  const [answers, setAnswers] = useState<Answers>(() => defaults(questions))
  const [uploads, setUploads] = useState<Uploads>({})
  const [showErrors, setShowErrors] = useState(false)
  const [complete, setComplete] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [restored, setRestored] = useState(false)
  const formElement = useRef<HTMLFormElement>(null)
  const confirmation = useRef<HTMLHeadingElement>(null)
  const draftKey = 'beachside-forms:' + form.id + ':' + form.updatedAt
  const count = questions.filter(field => isAnswered(field, answers, uploads)).length
  const ready = count === questions.length
  const progressText = ready ? copy.ready : copy.answered(count, questions.length)
  const submitLabel = form.submitButtonLabel && form.submitButtonLabel !== 'Submit' ? form.submitButtonLabel : copy.submit

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])
  useEffect(() => {
    try {
      const draft = JSON.parse(localStorage.getItem(draftKey) || 'null')
      if (draft && typeof draft === 'object' && !Array.isArray(draft)) {
        const values = Object.entries(draft).filter((entry): entry is [string, string | string[]] =>
          typeof entry[1] === 'string' || Array.isArray(entry[1]) && entry[1].every(i => typeof i === 'string'))
        setAnswers(previous => ({ ...previous, ...Object.fromEntries(values) }))
      }
    } catch { /* Storage may be unavailable in a private window. */ }
    setRestored(true)
  }, [draftKey])
  useEffect(() => {
    if (!restored) return
    try {
      if (complete) localStorage.removeItem(draftKey)
      else localStorage.setItem(draftKey, JSON.stringify(answers))
    } catch { /* The form still works without a saved draft. */ }
  }, [draftKey, answers, complete, restored])
  useEffect(() => {
    if (complete) confirmation.current?.focus()
  }, [complete])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const firstInvalid = questions.find(field => validate(field, answers, uploads, copy))
    setShowErrors(true)
    if (firstInvalid) {
      const group = formElement.current?.querySelector<HTMLElement>('[data-question="' + CSS.escape(firstInvalid.name) + '"]')
      group?.scrollIntoView({ block: 'center' })
      group?.querySelector<HTMLElement>('input, button, textarea')?.focus({ preventScroll: true })
      return
    }
    setBusy(true)
    setError('')
    try {
      const body = new FormData()
      const submissionData: { field: string; value: string }[] = []
      for (const field of fields) {
        if (field.blockType === 'divider' || field.blockType === 'message') continue
        if (field.blockType === 'timeSaved') {
          const stat = savedHours(field, answers)
          if (stat) submissionData.push({ field: field.name, value: String(stat.hours) })
        } else if (field.blockType === 'upload') {
          let size = 0
          for (const original of uploads[field.name] ?? []) {
            const file = field.imageGallery ? await prepareImage(original) : original
            size += file.size
            if (field.maxTotalMB && size > field.maxTotalMB * megabyte) throw new Error(copy.tooLarge(field.maxTotalMB))
            body.append(field.name, file)
          }
        } else {
          const value = submissionValue(field, answers)
          if (value !== '') submissionData.push({ field: field.name, value })
        }
      }
      body.append('_payload', JSON.stringify({ form: form.id, submissionData }))
      const response = await fetch('/api/form-submissions?locale=' + locale, {
        method: 'POST', body, credentials: 'omit', headers: { 'Accept-Language': locale },
      })
      if (!response.ok) {
        const result = await response.json().catch(() => null)
        throw new Error(result?.errors?.[0]?.data?.errors?.[0]?.message || result?.errors?.[0]?.message || copy.error)
      }
      setComplete(true)
      window.scrollTo(0, 0)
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

  function restart() {
    const next = defaults(questions)
    for (const field of questions) {
      if ('keepOnRestart' in field && field.keepOnRestart && answers[field.name]) next[field.name] = answers[field.name]
    }
    setAnswers(next)
    setUploads({})
    setError('')
    setShowErrors(false)
    setComplete(false)
  }

  return <main className={s.survey} lang={locale}>
    <header className={s.topbar}>
      <img className={s.logo} src={logo.src} alt="Beachside" />
      <Dropdown id="form-language" label={copy.language} language value={locale}
        options={[{ value: 'ja', label: '日本語' }, { value: 'en', label: 'English' }]}
        onChange={value => router.replace(surveyHref(form.id, value === 'ja' ? 'ja' : 'en'), { scroll: false })} />
      {!complete && questions.length > 0 && <div className={s.progress} data-ready={ready} role="progressbar" aria-label={copy.progress}
        aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={count} aria-valuetext={progressText}>
        {progressText}<div className={s.track}><div style={{ width: count / questions.length * 100 + '%' }} /></div>
      </div>}
    </header>
    <div className={s.stage}>{complete ? <section className={s.done}>
      <span className={s.badge}><Icon name="check" /></span><h1 ref={confirmation} tabIndex={-1}>{copy.thanks}</h1>
      {form.confirmationMessage ? <RichText data={form.confirmationMessage} /> : <p>{copy.success}</p>}
      <button className={s.primary} type="button" onClick={restart}><Icon name="plus" />{form.anotherLabel || copy.again}</button>
    </section> : <>
      <h1 className={s.title}>{form.title}</h1>
      <form ref={formElement} className={s.card} onSubmit={submit} onKeyDown={event => {
        if (event.key !== 'Enter' || event.nativeEvent.isComposing || !(event.target instanceof HTMLInputElement) ||
          !['text', 'number', 'email'].includes(event.target.type)) return
        event.preventDefault()
        const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('input[type=text], input[type=number], input[type=email], textarea'))
        controls[controls.indexOf(event.target) + 1]?.focus()
      }}>
        <div className={s.fields}>{fields.map((field, i) => <Question key={field.id ?? i} field={field} copy={copy} year={year}
          answers={answers} files={uploads} error={showErrors && 'required' in field ? validate(field, answers, uploads, copy) : ''}
          onAnswer={(key, value) => setAnswers(previous => ({ ...previous, [key]: value }))}
          onFiles={(key, files) => setUploads(previous => ({ ...previous, [key]: files }))} />)}</div>
        <footer className={s.actions}>
          {error && <p role="alert" className={s.error}>{error}</p>}
          <button className={s.primary} type="submit" disabled={busy}>{busy ? copy.sending : submitLabel}{!busy && <Icon name="send" />}</button>
        </footer>
      </form>
    </>}</div>
  </main>
}
