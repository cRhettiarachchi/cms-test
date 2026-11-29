import { useRef } from 'react'
import { RichText } from '@payloadcms/richtext-lexical/react'
import type { SurveyCopy } from './survey-copy'
import { Dropdown, type Option } from './survey-dropdown'
import { Icon } from './survey-icon'
import { savedHours, type Answers, type SurveyField, type Uploads } from './survey-progress'
import { UploadQuestion } from './survey-upload'
import s from './survey.module.css'

function quarterOptions(year: number): Option[] {
  return [year - 1, year, year + 1].flatMap(y => [1, 2, 3, 4].map(q => {
    const value = 'Q' + q + ' ' + y
    return { value, label: value, group: String(y) }
  }))
}

export function Question({ field, answers, files, copy, year, error, onAnswer, onFiles }: {
  field: SurveyField; answers: Answers; files: Uploads; copy: SurveyCopy; year: number; error?: string
  onAnswer: (key: string, value: string | string[]) => void; onFiles: (key: string, value: File[]) => void
}) {
  const otherInput = useRef<HTMLInputElement>(null)
  if (field.blockType === 'divider') return <hr className={s.divider} />
  if (field.blockType === 'message') return <div className={s.message}>{field.message && <RichText data={field.message} />}</div>
  if (field.blockType === 'timeSaved') {
    const stat = savedHours(field, answers)
    return <div className={s.stat} data-empty={!stat} aria-live="polite">
      <span className={s.statIcon}><Icon name="clock" /></span>
      {stat ? <div><strong>{stat.hours <= 0 ? copy.noSavings : copy.saved(stat.hours)}</strong>
        <span>{stat.hours <= 0 ? copy.feedback : stat.faster !== null && copy.faster(stat.faster)}</span>
      </div> : field.emptyText}
    </div>
  }

  const name = field.name
  const label = field.label || name
  const id = 'q-' + name
  const value = answers[name] ?? ''
  const scalar = Array.isArray(value) ? '' : value
  const change = (answer: string | string[]) => onAnswer(name, answer)
  const help = 'help' in field && field.help
  const props = {
    id, name, 'aria-required': !!field.required, 'aria-invalid': !!error,
    'aria-describedby': [help && id + '-help', error && id + '-error'].filter(Boolean).join(' ') || undefined,
  }
  let control
  if (field.blockType === 'upload') {
    control = <UploadQuestion field={field} files={files[name] ?? []} copy={copy} onChange={value => onFiles(name, value)} />
  } else if (field.blockType === 'select') {
    const options: Option[] = field.appearance === 'quarters' ? quarterOptions(year) : [...(field.options ?? [])]
    if (field.allowOther) options.push({ value: '__other', label: copy.other })
    const chips = field.appearance === 'chips'
    const multi = chips && !!field.multiple
    const selected = Array.isArray(value) ? value : value ? [value] : []
    const pick = (key: string) => {
      const remove = selected.includes(key) && (multi || (chips && !field.required))
      change(multi ? remove ? selected.filter(v => v !== key) : [...selected, key] : remove ? '' : key)
      if (!remove && key === '__other') requestAnimationFrame(() => otherInput.current?.focus())
    }
    control = <>{chips ? <div role={multi ? 'group' : 'radiogroup'} aria-labelledby={id + '-label'} className={s.chips}>
      {options.map(option => <label className={s.chip} key={option.value}>
        <input name={name} type={multi ? 'checkbox' : 'radio'} value={option.value} checked={selected.includes(option.value)}
          onChange={() => pick(option.value)} />
        {option.icon && <Icon name={option.icon} />}{option.label}<span className={s.check}><Icon name="check" /></span>
      </label>)}
    </div> : <Dropdown id={id} label={label} options={options} placeholder={field.placeholder || copy.choose} value={scalar} onChange={pick} />}
      {field.allowOther && selected.includes('__other') && <input ref={otherInput} className={s.other} aria-label={label + ' · ' + copy.other}
        placeholder={field.otherPlaceholder || copy.otherHint} value={answers[name + '__other'] ?? ''} onChange={event => onAnswer(name + '__other', event.target.value)} />}
    </>
  } else if (field.blockType === 'checkbox') {
    control = <label className={s.chip}><input {...props} type="checkbox" checked={scalar === 'true'} onChange={e => change(String(e.target.checked))} />
      {label}<span className={s.check}><Icon name="check" /></span></label>
  } else if (field.blockType === 'number') {
    const max = field.step ? 100000 : Infinity
    const clamp = (n: number) => Math.min(max, Math.max(field.minimum ?? -Infinity, Math.round(n * 100) / 100))
    const bump = (direction: number) => {
      const step = field.step || 1
      const initial = direction > 0 ? field.start ?? step : field.minimum ?? -step
      change(String(clamp(scalar === '' ? initial : Number(scalar) + direction * step)))
    }
    control = <div className={s.stepper}>
      <button type="button" aria-label={'− ' + label} onClick={() => bump(-1)}><Icon name="minus" /></button>
      <div><input {...props} type="number" inputMode={field.step && Number.isInteger(field.step) ? 'numeric' : 'decimal'}
        min={field.minimum ?? undefined} max={Number.isFinite(max) ? max : undefined} step="any" value={scalar} placeholder="0"
        onChange={event => change(event.target.value)} onBlur={() => { if (field.step && scalar) change(String(clamp(Number(scalar)))) }} />
        {field.unit && <span>{field.unit}</span>}</div>
      <button type="button" aria-label={'+ ' + label} onClick={() => bump(1)}><Icon name="plus" /></button>
    </div>
  } else if (field.blockType === 'textarea') {
    control = <textarea {...props} className={s.input} rows={field.rows ?? 4} value={scalar} placeholder={field.placeholder ?? ''}
      onChange={event => { change(event.target.value); event.target.style.height = 'auto'; event.target.style.height = event.target.scrollHeight + 2 + 'px' }} />
  } else {
    control = <input {...props} className={s.input} type={field.blockType === 'email' ? 'email' : 'text'}
      autoComplete={'autocomplete' in field && field.autocomplete || (field.blockType === 'email' ? 'email' : undefined)}
      placeholder={'placeholder' in field ? field.placeholder ?? '' : undefined} value={scalar} onChange={event => change(event.target.value)} />
  }

  return <div className={s.field} data-half={!!field.width && field.width <= 50} data-error={!!error} data-question={name}
    role="group" aria-labelledby={id + '-label'} aria-describedby={props['aria-describedby']}>
    {field.blockType !== 'checkbox' ? <label id={id + '-label'} className={s.label} htmlFor={id}>
      {label}{!field.required && <span>{copy.optional}</span>}
    </label> : <span className={s.srOnly} id={id + '-label'}>{label}</span>}
    {control}
    {help && <p id={id + '-help'} className={s.help}>{help}</p>}
    {error && <p id={id + '-error'} className={s.error} role="alert">{error}</p>}
  </div>
}
